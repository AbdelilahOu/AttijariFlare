import type { Database } from "@attijari-flare/db";
import { getMonthlyTotalsRaw, getSpendByCategoryRaw } from "@attijari-flare/db/queries";

import { buildMonthlyTotals } from "./monthly";
import { monthBounds } from "./months";
import { buildSpendByCategory, groupSplitRows } from "./spend";

// Sums are done in D1 so the Worker only merges small, already-aggregated result sets
// (free plan: 10 ms CPU per request). Used by the reports router and the chat tools.

type MonthRange = { from?: string; to?: string };

function sqlRange(range: MonthRange) {
  return {
    start: range.from ? monthBounds(range.from, range.from).start : undefined,
    end: range.to ? monthBounds(range.to, range.to).end : undefined,
  };
}

/** Money in, money out, net and statement closing balance per booking month. */
export async function monthlyReport(db: Database, userId: string, range: MonthRange) {
  const { rows, balances } = await getMonthlyTotalsRaw(db, { userId, range: sqlRange(range) });
  return buildMonthlyTotals(rows, balances).filter(
    (row) => (!range.from || row.month >= range.from) && (!range.to || row.month <= range.to),
  );
}

export type SpendByCategoryReport = Awaited<ReturnType<typeof spendByCategoryReport>>;

/** Debit spend per category for the months `from` to `to` inclusive, with allocations applied. */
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
