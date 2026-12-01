export const LOW_CONFIDENCE_THRESHOLD = 0.7;

export const REVIEW_LIST_LIMIT = 25;

// `statements.error` is plain text or JSON such as { kind: "reconciliation", issues } from
// extraction.
export function summarizeStatementError(error: string | null): string | null {
  if (!error) return null;
  const text = error.trim();
  if (text.startsWith("{")) {
    try {
      const parsed = JSON.parse(text) as { kind?: unknown; issues?: unknown };
      if (parsed.kind === "reconciliation") {
        const count = Array.isArray(parsed.issues) ? parsed.issues.length : 0;
        return count > 0
          ? `Balances do not reconcile (${count} issue${count === 1 ? "" : "s"})`
          : "Balances do not reconcile";
      }
      if (typeof parsed.kind === "string") return parsed.kind;
    } catch {
      // Not JSON after all; fall through to the plain text.
    }
  }
  return text.length > 160 ? `${text.slice(0, 157)}...` : text;
}
