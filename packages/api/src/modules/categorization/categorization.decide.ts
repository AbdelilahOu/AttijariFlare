/** Unrelated short merchant names score 0.4 to 0.6 with bge-m3; spellings of one merchant 0.85+. */
export const VECTOR_MATCH_THRESHOLD = 0.82;

export const VECTOR_TOP_K = 5;

export const MIN_LLM_CONFIDENCE = 0.3;

/**
 * Confidence stored when a row takes its merchant's default category. The merchant's own
 * vector is confirmed, so this is the similarity a kNN lookup would return for it.
 */
export const MERCHANT_DEFAULT_CONFIDENCE = 1;

export type NeighbourMatch = {
  score: number;
  merchantId: string | null;
  categoryId: string | null;
};

export type VectorDecision = { categoryId: string; confidence: number };

/** Each category scores the sum of its similarities; ties go to the single best match. */
export function decideFromNeighbours(
  matches: readonly NeighbourMatch[],
  options: {
    knownCategoryIds: ReadonlySet<string>;
    selfMerchantId?: string;
    threshold?: number;
  },
): VectorDecision | null {
  const threshold = options.threshold ?? VECTOR_MATCH_THRESHOLD;
  const totals = new Map<string, { sum: number; best: number }>();
  for (const match of matches) {
    if (!match.categoryId || !options.knownCategoryIds.has(match.categoryId)) continue;
    if (options.selfMerchantId && match.merchantId === options.selfMerchantId) continue;
    if (!Number.isFinite(match.score) || match.score < threshold) continue;
    const entry = totals.get(match.categoryId) ?? { sum: 0, best: 0 };
    entry.sum += match.score;
    entry.best = Math.max(entry.best, match.score);
    totals.set(match.categoryId, entry);
  }

  let winner: { categoryId: string; sum: number; best: number } | null = null;
  for (const [categoryId, entry] of totals) {
    if (
      !winner ||
      entry.sum > winner.sum ||
      (entry.sum === winner.sum && entry.best > winner.best)
    ) {
      winner = { categoryId, ...entry };
    }
  }
  if (!winner) return null;
  return { categoryId: winner.categoryId, confidence: Math.min(1, winner.best) };
}

export type MerchantVectorMetadata = {
  user_id: string;
  merchant_id: string;
  /** Empty string while the merchant has no default category. */
  category_id: string;
  /** True once the user confirmed the merchant's category; kNN only searches these. */
  confirmed: boolean;
};

export function merchantVectorMetadata(merchant: {
  id: string;
  userId: string;
  defaultCategoryId: string | null;
}): MerchantVectorMetadata {
  return {
    user_id: merchant.userId,
    merchant_id: merchant.id,
    category_id: merchant.defaultCategoryId ?? "",
    confirmed: merchant.defaultCategoryId !== null,
  };
}

export function toNeighbourMatch(match: {
  score: number;
  metadata?: Record<string, unknown> | null;
}): NeighbourMatch {
  const metadata = match.metadata ?? {};
  const categoryId = typeof metadata.category_id === "string" ? metadata.category_id : "";
  const merchantId = typeof metadata.merchant_id === "string" ? metadata.merchant_id : "";
  return {
    score: match.score,
    merchantId: merchantId || null,
    categoryId: categoryId || null,
  };
}
