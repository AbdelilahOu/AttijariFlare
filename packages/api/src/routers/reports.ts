import { getNeedsReviewRaw, listReportStatements } from "@attijari-flare/db/queries";

import { protectedProcedure } from "../index";
import {
  LOW_CONFIDENCE_THRESHOLD,
  REVIEW_LIST_LIMIT,
  monthlyReport,
  spendByCategoryReport,
  summarizeStatementError,
} from "../reports";
import { monthRangeSchema, optionalMonthRangeSchema } from "../schemas/reports";

export const reportsRouter = {
  /** Money in, money out, net and statement closing balance per booking month. */
  monthly: protectedProcedure
    .input(optionalMonthRangeSchema)
    .handler(({ context, input }) => monthlyReport(context.db, context.session.user.id, input)),

  /**
   * Debit spend per category for the months `from` to `to` inclusive, with allocations
   * applied. Unallocated cash withdrawals and uncategorized spend are reported apart.
   */
  spendByCategory: protectedProcedure
    .input(monthRangeSchema)
    .handler(({ context, input }) =>
      spendByCategoryReport(context.db, context.session.user.id, input),
    ),

  /** Every statement with its period, status, balances and transaction count. */
  statements: protectedProcedure.handler(({ context }) =>
    listReportStatements(context.db, { userId: context.session.user.id }),
  ),

  /**
   * What needs the user's attention: statements that failed or did not reconcile,
   * transactions without a category or with a low-confidence machine category
   * (debits that are split are skipped, their allocations decide the category), and
   * cash withdrawals with an unallocated remainder. Each list is capped; `total` is
   * the full count.
   */
  needsReview: protectedProcedure.handler(async ({ context }) => {
    const { statementRows, categoryRows, cashRows } = await getNeedsReviewRaw(context.db, {
      userId: context.session.user.id,
      lowConfidenceThreshold: LOW_CONFIDENCE_THRESHOLD,
      limit: REVIEW_LIST_LIMIT,
    });

    return {
      lowConfidenceThreshold: LOW_CONFIDENCE_THRESHOLD,
      statements: statementRows.map(({ error, ...row }) => ({
        ...row,
        reason: summarizeStatementError(error),
      })),
      transactions: {
        total: Number(categoryRows[0]?.total ?? 0),
        items: categoryRows.map(({ total: _total, ...row }) => ({
          ...row,
          reason:
            row.categoryId === null ? ("uncategorized" as const) : ("low_confidence" as const),
        })),
      },
      cashWithdrawals: {
        total: Number(cashRows[0]?.total ?? 0),
        items: cashRows.map(({ total: _total, ...row }) => {
          const allocatedAmount = Number(row.allocated);
          return {
            ...row,
            allocated: allocatedAmount,
            remainder: Math.abs(row.amount) - allocatedAmount,
          };
        }),
      },
    };
  }),
};
