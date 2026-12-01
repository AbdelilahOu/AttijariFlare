import { and, eq, inArray, isNotNull, ne, notExists, sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";

import type { Database } from "../index";
import {
  categories,
  merchants,
  statements,
  transactionAllocations,
  transactions,
  user,
} from "../schema/index";

// Deletes run in dependency order instead of ON DELETE CASCADE, so they work with or without
// foreign keys and the RESTRICT on transaction_allocations.category_id never fires.

/** D1 allows 100 bound parameters per statement. */
const IDS_PER_STATEMENT = 90;

function chunked<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    out.push(items.slice(index, index + size));
  }
  return out;
}

async function runBatch(db: Database, queries: BatchItem<"sqlite">[]): Promise<void> {
  const [first, ...rest] = queries;
  if (!first) return;
  // D1 runs a batch as one transaction: either every delete applies or none does.
  await db.batch([first, ...rest]);
}

/** Merchants only come from transactions, so one with none left holds nothing worth keeping. */
export async function listMerchantsOrphanedByStatement(
  db: Database,
  params: { userId: string; statementId: string },
) {
  return db
    .select({ id: merchants.id })
    .from(merchants)
    .where(
      and(
        eq(merchants.userId, params.userId),
        notExists(
          db
            .select({ one: sql`1` })
            .from(transactions)
            .where(
              and(
                eq(transactions.merchantId, merchants.id),
                ne(transactions.statementId, params.statementId),
              ),
            ),
        ),
      ),
    );
}

// Merchants that gained a transaction meanwhile are kept but lose their (already deleted) vector
// id.
export async function deleteStatementRows(
  db: Database,
  params: { userId: string; statementId: string; orphanMerchantIds: readonly string[] },
): Promise<boolean> {
  const { userId, statementId } = params;
  const [owned] = await db
    .select({ id: statements.id })
    .from(statements)
    .where(and(eq(statements.id, statementId), eq(statements.userId, userId)))
    .limit(1);
  if (!owned) return false;

  const statementTransactions = db
    .select({ id: transactions.id })
    .from(transactions)
    .where(and(eq(transactions.statementId, statementId), eq(transactions.userId, userId)));

  const merchantQueries = chunked(params.orphanMerchantIds, IDS_PER_STATEMENT).flatMap((ids) => [
    db.delete(merchants).where(
      and(
        eq(merchants.userId, userId),
        inArray(merchants.id, ids),
        notExists(
          db
            .select({ one: sql`1` })
            .from(transactions)
            .where(eq(transactions.merchantId, merchants.id)),
        ),
      ),
    ),
    db
      .update(merchants)
      .set({ vectorId: null })
      .where(and(eq(merchants.userId, userId), inArray(merchants.id, ids))),
  ]);

  await runBatch(db, [
    db
      .delete(transactionAllocations)
      .where(
        and(
          eq(transactionAllocations.userId, userId),
          inArray(transactionAllocations.transactionId, statementTransactions),
        ),
      ),
    db
      .delete(transactions)
      .where(and(eq(transactions.statementId, statementId), eq(transactions.userId, userId))),
    db.delete(statements).where(and(eq(statements.id, statementId), eq(statements.userId, userId))),
    ...merchantQueries,
  ]);
  return true;
}

export async function listUserStatementIds(db: Database, params: { userId: string }) {
  const rows = await db
    .select({ id: statements.id })
    .from(statements)
    .where(eq(statements.userId, params.userId));
  return rows.map((row) => row.id);
}

/** A vector can exist before `vector_id` is set, so every merchant id is a candidate to delete. */
export async function listUserMerchantIds(db: Database, params: { userId: string }) {
  const rows = await db
    .select({ id: merchants.id })
    .from(merchants)
    .where(eq(merchants.userId, params.userId));
  return rows.map((row) => row.id);
}

export async function deleteUserFinanceRows(db: Database, params: { userId: string }) {
  const { userId } = params;
  await runBatch(db, [
    db.delete(transactionAllocations).where(eq(transactionAllocations.userId, userId)),
    db.delete(transactions).where(eq(transactions.userId, userId)),
    db.delete(statements).where(eq(statements.userId, userId)),
    db.delete(merchants).where(eq(merchants.userId, userId)),
    // Subcategories before their parents, so parent_id never points at a deleted row.
    db.delete(categories).where(and(eq(categories.userId, userId), isNotNull(categories.parentId))),
    db.delete(categories).where(eq(categories.userId, userId)),
  ]);
}

export async function getPrivacyAcceptance(db: Database, params: { userId: string }) {
  const [row] = await db
    .select({
      acceptedAt: user.privacyAcceptedAt,
      version: user.privacyPolicyVersion,
    })
    .from(user)
    .where(eq(user.id, params.userId))
    .limit(1);
  return row ?? null;
}

export async function recordPrivacyAcceptance(
  db: Database,
  params: { userId: string; version: string; at: Date },
) {
  const [row] = await db
    .update(user)
    .set({ privacyAcceptedAt: params.at, privacyPolicyVersion: params.version })
    .where(eq(user.id, params.userId))
    .returning({ acceptedAt: user.privacyAcceptedAt, version: user.privacyPolicyVersion });
  return row ?? null;
}
