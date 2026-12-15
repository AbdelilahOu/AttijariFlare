import type { Database } from "@attijari-flare/db";
import { listTransactionMonths, listTransactions } from "@attijari-flare/db/queries";
import type { z } from "zod";

import { normalizeDescription } from "../extraction/extraction.fingerprint";
import type { listTransactionsSchema } from "./transactions.schemas";

export async function listUserTransactions(
  db: Database,
  userId: string,
  input: z.infer<typeof listTransactionsSchema>,
) {
  const { rows, total } = await listTransactions(db, {
    userId,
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
}

export function listUserTransactionMonths(db: Database, userId: string) {
  return listTransactionMonths(db, { userId });
}
