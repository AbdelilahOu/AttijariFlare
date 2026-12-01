import { logError } from "@attijari-flare/api/log";
import { apiSecurityHeaders } from "@attijari-flare/api/security-headers";
import { appRouter } from "@attijari-flare/api/routers/index";
import {
  StatementError,
  MAX_STATEMENT_BYTES,
  createStatement,
  getStatementPdf,
  statementErrorStatus,
} from "@attijari-flare/api/statements";
import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { type Context as HonoContext, Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

import type { CloudflareEnv } from "../cloudflare-env";
import { CHAT_USER_HEADER, ChatAgent } from "./chat-agent";
import { createContext } from "./context";
import { ENV } from "./env.server";
import { queue } from "./queues";
import { createAuth } from "./services";

const app = new Hono();

app.use(async (c, next) => {
  await next();
  const isPdf = c.res.headers.get("Content-Type")?.startsWith("application/pdf") ?? false;
  for (const [name, value] of Object.entries(apiSecurityHeaders(isPdf ? "pdf" : "json"))) {
    c.res.headers.set(name, value);
  }
});

// Request lines hold the method, path (ids only) and status. Hono prints the whole URL, so
// the query string is cut: it can carry auth tokens (better-auth callbacks) or filters.
app.use(logger((line) => console.log(line.replace(/\?\S*/, ""))));
app.use(
  "/*",
  cors({
    origin: ENV.CORS_ORIGIN,
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

const tooManyRequests = (c: HonoContext, message: string) => {
  c.header("Retry-After", "60");
  return c.json({ code: "RATE_LIMITED", message }, 429);
};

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

app.post("/api/auth/*", async (c, next) => {
  const path = c.req.path.slice("/api/auth".length);
  const limiter =
    path === "/sign-in/email"
      ? ENV.AUTH_SIGN_IN_LIMIT
      : SENSITIVE_AUTH_PATHS.has(path)
        ? ENV.AUTH_SENSITIVE_LIMIT
        : undefined;
  if (limiter) {
    const { success } = await limiter.limit({ key: c.req.header("cf-connecting-ip") ?? "unknown" });
    if (!success) return tooManyRequests(c, "Too many attempts, try again in a minute.");
  }
  await next();
});

app.on(["POST", "GET"], "/api/auth/*", async (c) => (await createAuth()).handler(c.req.raw));

// Statement upload and "view source" live on plain Hono routes: the browser sends the upload
// with XMLHttpRequest to get progress events, and the PDF opens directly in a new tab.
async function userDeps(c: HonoContext) {
  const context = await createContext({ context: c });
  const userId = context.session?.user.id;
  if (!userId) return null;
  return { db: context.db, env: context.env, userId };
}

function statementErrorResponse(c: HonoContext, error: unknown) {
  if (error instanceof StatementError) {
    return c.json(
      { code: error.code, message: error.message, existingId: error.existingId },
      statementErrorStatus[error.code],
    );
  }
  throw error;
}

app.post("/api/statements", async (c) => {
  const deps = await userDeps(c);
  if (!deps) return c.json({ code: "UNAUTHORIZED", message: "Sign in first." }, 401);

  const { success } = await ENV.UPLOAD_LIMIT.limit({ key: deps.userId });
  if (!success) return tooManyRequests(c, "Too many uploads. Try again in a minute.");

  const declaredLength = Number(c.req.header("content-length") ?? 0);
  if (declaredLength > MAX_STATEMENT_BYTES + 64 * 1024) {
    return statementErrorResponse(
      c,
      new StatementError("PAYLOAD_TOO_LARGE", "The file is too large."),
    );
  }

  let form: FormData;
  try {
    form = await c.req.formData();
  } catch {
    return c.json({ code: "BAD_REQUEST", message: "Expected a multipart form body." }, 400);
  }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return c.json({ code: "BAD_REQUEST", message: "Missing the `file` field." }, 400);
  }

  try {
    const statement = await createStatement(deps, file);
    return c.json(statement, 201);
  } catch (error) {
    return statementErrorResponse(c, error);
  }
});

app.get("/api/statements/:id/original", async (c) => {
  const deps = await userDeps(c);
  if (!deps) return c.json({ code: "UNAUTHORIZED", message: "Sign in first." }, 401);

  try {
    const { object, fileName } = await getStatementPdf(deps, c.req.param("id"));
    return new Response(object.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(object.size),
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return statementErrorResponse(c, error);
  }
});

// The chat is a WebSocket to the user's ChatAgent Durable Object. Browsers send cookies with
// the handshake and CORS does not cover WebSockets, so the origin is checked here.
app.get("/api/chat", async (c) => {
  if (c.req.header("Upgrade")?.toLowerCase() !== "websocket") {
    return c.json({ code: "UPGRADE_REQUIRED", message: "Expected a WebSocket." }, 426);
  }
  if (c.req.header("Origin") !== ENV.CORS_ORIGIN) {
    return c.json({ code: "FORBIDDEN", message: "Unknown origin." }, 403);
  }
  const deps = await userDeps(c);
  if (!deps) return c.json({ code: "UNAUTHORIZED", message: "Sign in first." }, 401);

  const agent = ENV.CHAT.jurisdiction("eu").getByName(deps.userId);
  const upgrade = await agent.fetch(
    new Request(c.req.url, {
      headers: { Upgrade: "websocket", [CHAT_USER_HEADER]: deps.userId },
    }),
  );
  // A fresh response, so the header middleware can still write to it.
  return new Response(null, { status: upgrade.status, webSocket: upgrade.webSocket });
});

export const apiHandler = new OpenAPIHandler(appRouter, {
  plugins: [
    new OpenAPIReferencePlugin({
      schemaConverters: [new ZodToJsonSchemaConverter()],
    }),
  ],
  interceptors: [
    onError((error) => {
      // Never the raw error: Drizzle errors list the bound values of the failed query.
      logError("orpc.error", error);
    }),
  ],
});

export const rpcHandler = new RPCHandler(appRouter, {
  interceptors: [
    onError((error) => {
      // Never the raw error: Drizzle errors list the bound values of the failed query.
      logError("orpc.error", error);
    }),
  ],
});

app.use("/*", async (c, next) => {
  const context = await createContext({ context: c });

  const rpcResult = await rpcHandler.handle(c.req.raw, {
    prefix: "/rpc",
    context: context,
  });

  if (rpcResult.matched) {
    return c.newResponse(rpcResult.response.body, rpcResult.response);
  }

  const apiResult = await apiHandler.handle(c.req.raw, {
    prefix: "/api-reference",
    context: context,
  });

  if (apiResult.matched) {
    return c.newResponse(apiResult.response.body, apiResult.response);
  }

  await next();
});

app.get("/", (c) => {
  return c.text("OK");
});

export { ChatAgent };

export default {
  fetch: app.fetch,
  queue,
} satisfies ExportedHandler<CloudflareEnv>;
