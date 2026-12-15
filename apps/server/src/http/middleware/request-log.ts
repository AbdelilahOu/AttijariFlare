import type { MiddlewareHandler } from "hono";
import { logger } from "hono/logger";

// Request lines hold the method, path (ids only) and status. Hono prints the whole URL, so
// the query string is cut: it can carry auth tokens (better-auth callbacks) or filters.
export function requestLog(): MiddlewareHandler {
  return logger((line) => console.log(line.replace(/\?\S*/, "")));
}
