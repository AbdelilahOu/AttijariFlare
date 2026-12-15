import { apiSecurityHeaders } from "@attijari-flare/api/security-headers";
import type { MiddlewareHandler } from "hono";

export function securityHeaders(): MiddlewareHandler {
  return async (c, next) => {
    await next();
    const isPdf = c.res.headers.get("Content-Type")?.startsWith("application/pdf") ?? false;
    for (const [name, value] of Object.entries(apiSecurityHeaders(isPdf ? "pdf" : "json"))) {
      c.res.headers.set(name, value);
    }
  };
}
