import { mapServiceError } from "../../errors";
import { protectedProcedure } from "../../index";
import {
  deleteAllocationSchema,
  listAllocationsSchema,
  listDebitsSchema,
  setAllocationsSchema,
} from "./allocations.schemas";
import {
  deleteTransactionAllocation,
  listDebitTransactionsWithAllocations,
  listUserAllocatableCategories,
  requireAllocationState,
  setTransactionAllocations,
} from "./allocations.service";

export const allocationsRouter = {
  list: protectedProcedure.input(listAllocationsSchema).handler(async ({ context, input }) => {
    try {
      return await requireAllocationState(context.db, context.session.user.id, input.transactionId);
    } catch (error) {
      throw mapServiceError(error);
    }
  }),

  set: protectedProcedure.input(setAllocationsSchema).handler(async ({ context, input }) => {
    try {
      return await setTransactionAllocations(context.db, context.session.user.id, input);
    } catch (error) {
      throw mapServiceError(error);
    }
  }),

  delete: protectedProcedure.input(deleteAllocationSchema).handler(async ({ context, input }) => {
    try {
      return await deleteTransactionAllocation(context.db, context.session.user.id, input);
    } catch (error) {
      throw mapServiceError(error);
    }
  }),

  debits: protectedProcedure
    .input(listDebitsSchema)
    .handler(({ context, input }) =>
      listDebitTransactionsWithAllocations(context.db, context.session.user.id, input),
    ),

  categories: protectedProcedure.handler(({ context }) =>
    listUserAllocatableCategories(context.db, context.session.user.id),
  ),
};
