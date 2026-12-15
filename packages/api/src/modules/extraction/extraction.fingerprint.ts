import type { ExtractedTransaction } from "./extraction.output-schema";

/** Arabic and Latin letters are both kept, so French and Arabic labels survive. */
export function normalizeDescription(description: string): string {
  return description
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/ـ/g, "") // Arabic tatweel
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Key: user, date, amount, description and balance. An occurrence counter keeps identical rows
// in one statement apart (two equal ATM withdrawals on one day).
export async function fingerprintTransactions(
  userId: string,
  rows: Pick<ExtractedTransaction, "booking_date" | "amount" | "description" | "balance_after">[],
): Promise<string[]> {
  const seen = new Map<string, number>();
  const keys = rows.map((row) => {
    const base = [
      userId,
      row.booking_date,
      String(row.amount),
      normalizeDescription(row.description),
      row.balance_after === null ? "" : String(row.balance_after),
    ].join("|");
    const occurrence = seen.get(base) ?? 0;
    seen.set(base, occurrence + 1);
    return `${base}|${occurrence}`;
  });
  return Promise.all(keys.map((key) => sha256Hex(key)));
}
