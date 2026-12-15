import type { Context as HonoContext, MiddlewareHandler } from "hono";

import { ENV } from "../../env.server";

const SENSITIVE_AUTH_PATHS = new Set([
  "/sign-up/email",
  "/delete-user",
  "/change-password",
  "/change-email",
  "/request-password-reset",
  "/forget-password",
  "/reset-password",
  "/send-verification-email",
]);

export function tooManyRequests(c: HonoContext, message: string) {
  c.header("Retry-After", "60");
  return c.json({ code: "RATE_LIMITED", message }, 429);
}

export function authRateLimit(): MiddlewareHandler {
  return async (c, next) => {
    const path = c.req.path.slice("/api/auth".length);
    const limiter =
      path === "/sign-in/email"
        ? ENV.AUTH_SIGN_IN_LIMIT
        : SENSITIVE_AUTH_PATHS.has(path)
          ? ENV.AUTH_SENSITIVE_LIMIT
          : undefined;
    if (limiter) {
      const { success } = await limiter.limit({
        key: c.req.header("cf-connecting-ip") ?? "unknown",
      });
      if (!success) return tooManyRequests(c, "Too many attempts, try again in a minute.");
    }
    await next();
  };
}
