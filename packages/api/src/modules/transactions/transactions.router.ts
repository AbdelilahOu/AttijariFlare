import { mapServiceError } from "../../errors";
import { protectedProcedure } from "../../index";
import { correctCategory } from "../categorization/categorization.correct";
import { listTransactionsSchema, setTransactionCategorySchema } from "./transactions.schemas";
import { listUserTransactionMonths, listUserTransactions } from "./transactions.service";

export const transactionsRouter = {
  list: protectedProcedure
    .input(listTransactionsSchema)
    .handler(({ context, input }) =>
      listUserTransactions(context.db, context.session.user.id, input),
    ),

  months: protectedProcedure.handler(({ context }) =>
    listUserTransactionMonths(context.db, context.session.user.id),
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
