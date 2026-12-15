import type { Database } from "@attijari-flare/db";
import {
  getMonthlyTotalsRaw,
  getNeedsReviewRaw,
  getSpendByCategoryRaw,
  listReportStatements,
} from "@attijari-flare/db/queries";

import { buildMonthlyTotals } from "./reports.monthly";
import { monthBounds } from "./reports.months";
import {
  LOW_CONFIDENCE_THRESHOLD,
  REVIEW_LIST_LIMIT,
  summarizeStatementError,
} from "./reports.review";
import { buildSpendByCategory, groupSplitRows } from "./reports.spend";

// Sums are done in D1 so the Worker only merges small, already-aggregated result sets
// (free plan: 10 ms CPU per request). Used by the reports router and the chat tools.

type MonthRange = { from?: string; to?: string };

function sqlRange(range: MonthRange) {
  return {
    start: range.from ? monthBounds(range.from, range.from).start : undefined,
    end: range.to ? monthBounds(range.to, range.to).end : undefined,
  };
}

export async function monthlyReport(db: Database, userId: string, range: MonthRange) {
  const { rows, balances } = await getMonthlyTotalsRaw(db, { userId, range: sqlRange(range) });
  return buildMonthlyTotals(rows, balances).filter(
    (row) => (!range.from || row.month >= range.from) && (!range.to || row.month <= range.to),
  );
}

export type SpendByCategoryReport = Awaited<ReturnType<typeof spendByCategoryReport>>;

export async function spendByCategoryReport(
  db: Database,
  userId: string,
  range: { from: string; to: string },
) {
  const { unsplit, splitRows, categoryRows } = await getSpendByCategoryRaw(db, {
    userId,
    range: sqlRange(range),
  });
  return {
    from: range.from,
    to: range.to,
    ...buildSpendByCategory(
      unsplit.map((row) => ({
        categoryId: row.categoryId,
        isCash: Boolean(row.isCash),
        amount: Number(row.amount),
      })),
      groupSplitRows(splitRows.map((row) => ({ ...row, isCash: Boolean(row.isCash) }))),
      categoryRows,
    ),
  };
}

export function listUserReportStatements(db: Database, userId: string) {
  return listReportStatements(db, { userId });
}

export async function needsReviewReport(db: Database, userId: string) {
  const { statementRows, categoryRows, cashRows } = await getNeedsReviewRaw(db, {
    userId,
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
        reason: row.categoryId === null ? ("uncategorized" as const) : ("low_confidence" as const),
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
}
