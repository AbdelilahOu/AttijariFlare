import type { Database } from "@attijari-flare/db";
import {
  deleteAllocation,
  getTransactionForAllocation,
  listAllocatableCategories,
  listAllocations,
  listDebitTransactions,
  listOwnedCategoryIds,
  replaceAllocations,
} from "@attijari-flare/db/queries";
import type { z } from "zod";

import { ServiceError } from "../../errors";
import {
  describeAllocationIssue,
  effectiveCategoryBreakdown,
  summarizeAllocations,
  validateAllocations,
} from "./allocations.math";
import type {
  deleteAllocationSchema,
  listDebitsSchema,
  setAllocationsSchema,
} from "./allocations.schemas";

export type AllocationErrorCode = "BAD_REQUEST" | "NOT_FOUND";

export class AllocationError extends ServiceError<AllocationErrorCode> {}

export async function allocationState(db: Database, userId: string, transactionId: string) {
  const transaction = await getTransactionForAllocation(db, { userId, transactionId });
  if (!transaction) return undefined;
  const allocations = await listAllocations(db, { userId, transactionId });
  const { allocated, remainder } = summarizeAllocations(transaction.amount, allocations);
  return {
    transaction,
    allocations,
    allocated,
    remainder,
    breakdown: effectiveCategoryBreakdown(transaction, allocations),
  };
}

export async function requireAllocationState(db: Database, userId: string, transactionId: string) {
  const state = await allocationState(db, userId, transactionId);
  if (!state) throw new AllocationError("NOT_FOUND", "Transaction not found");
  return state;
}

export async function setTransactionAllocations(
  db: Database,
  userId: string,
  input: z.infer<typeof setAllocationsSchema>,
) {
  const transaction = await getTransactionForAllocation(db, {
    userId,
    transactionId: input.transactionId,
  });
  if (!transaction) throw new AllocationError("NOT_FOUND", "Transaction not found");

  const validation = validateAllocations(transaction.amount, input.parts);
  if (!validation.ok) {
    throw new AllocationError(
      "BAD_REQUEST",
      validation.issues.map(describeAllocationIssue).join("; "),
      { issues: validation.issues },
    );
  }

  const categoryIds = [...new Set(input.parts.map((part) => part.categoryId))];
  const owned = await listOwnedCategoryIds(db, { userId, categoryIds });
  if (owned.length !== categoryIds.length) {
    throw new AllocationError("BAD_REQUEST", "Unknown category");
  }

  await replaceAllocations(db, { userId, transactionId: transaction.id, parts: input.parts });
  return requireAllocationState(db, userId, transaction.id);
}

export async function deleteTransactionAllocation(
  db: Database,
  userId: string,
  input: z.infer<typeof deleteAllocationSchema>,
) {
  const deleted = await deleteAllocation(db, { userId, id: input.id });
  if (!deleted) throw new AllocationError("NOT_FOUND", "Allocation not found");
  return requireAllocationState(db, userId, deleted.transactionId);
}

export async function listDebitTransactionsWithAllocations(
  db: Database,
  userId: string,
  input: z.infer<typeof listDebitsSchema>,
) {
  const rows = await listDebitTransactions(db, {
    userId,
    type: input.type,
    limit: input.limit,
  });
  return rows.map((row) => ({
    ...row,
    allocated: Number(row.allocated),
    parts: Number(row.parts),
    remainder: Math.abs(row.amount) - Number(row.allocated),
  }));
}

export function listUserAllocatableCategories(db: Database, userId: string) {
  return listAllocatableCategories(db, { userId });
}
