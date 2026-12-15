// A killed invocation cannot reset the status, so a statement can stay `extracting` forever.
// One run takes a few minutes and retries are 60 s apart.
export const STALE_EXTRACTION_MS = 15 * 60 * 1000;

export function isExtractionStale(updatedAt: Date, now: Date = new Date()): boolean {
  return now.getTime() - updatedAt.getTime() >= STALE_EXTRACTION_MS;
}
