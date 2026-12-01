import { listTransactionMonths, listTransactions } from "@attijari-flare/db/queries";

import { correctCategory } from "../categorization/correct";
import { mapServiceError } from "../errors";
import { normalizeDescription } from "../extraction/utils/fingerprint";
import { protectedProcedure } from "../index";
import { listTransactionsSchema, setTransactionCategorySchema } from "../schemas/transactions";

export const transactionsRouter = {
  list: protectedProcedure.input(listTransactionsSchema).handler(async ({ context, input }) => {
    const { rows, total } = await listTransactions(context.db, {
      userId: context.session.user.id,
      month: input.month,
      categoryId: input.categoryId,
      statementId: input.statementId,
      type: input.type,
      search: input.search
        ? { raw: input.search, normalized: normalizeDescription(input.search) }
        : undefined,
      page: input.page,
      pageSize: input.pageSize,
    });
    return {
      items: rows.map((row) => ({ ...row, allocationParts: Number(row.allocationParts) })),
      total,
      page: input.page,
      pageSize: input.pageSize,
    };
  }),

  months: protectedProcedure.handler(({ context }) =>
    listTransactionMonths(context.db, { userId: context.session.user.id }),
  ),

  setCategory: protectedProcedure
    .input(setTransactionCategorySchema)
    .handler(async ({ context, input }) => {
      try {
        return await correctCategory(
          { db: context.db, env: context.env, userId: context.session.user.id },
          input,
        );
      } catch (error) {
        throw mapServiceError(error);
      }
    }),
};
