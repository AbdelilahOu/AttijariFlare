import { logError } from "@attijari-flare/api/log";
import { appRouter } from "@attijari-flare/api/routers/index";
import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { Hono } from "hono";
import { cors } from "hono/cors";

import { ENV } from "../env.server";
import { createAuth } from "../services";
import { createContext } from "./context";
import { authRateLimit } from "./middleware/rate-limit";
import { requestLog } from "./middleware/request-log";
import { securityHeaders } from "./middleware/security-headers";
import { registerChatRoutes } from "./routes/chat";
import { registerStatementRoutes } from "./routes/statements";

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

export function createApp(): Hono {
  const app = new Hono();

  app.use(securityHeaders());
  app.use(requestLog());
  app.use(
    "/*",
    cors({
      origin: ENV.CORS_ORIGIN,
      allowMethods: ["GET", "POST", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization"],
      credentials: true,
    }),
  );

  app.post("/api/auth/*", authRateLimit());
  app.on(["POST", "GET"], "/api/auth/*", async (c) => (await createAuth()).handler(c.req.raw));

  registerStatementRoutes(app);
  registerChatRoutes(app);

  app.use("/*", async (c, next) => {
    const context = await createContext({ context: c });

    const rpcResult = await rpcHandler.handle(c.req.raw, {
      prefix: "/rpc",
      context,
    });

    if (rpcResult.matched) {
      return c.newResponse(rpcResult.response.body, rpcResult.response);
    }

    const apiResult = await apiHandler.handle(c.req.raw, {
      prefix: "/api-reference",
      context,
    });

    if (apiResult.matched) {
      return c.newResponse(apiResult.response.body, apiResult.response);
    }

    await next();
  });

  app.get("/", (c) => {
    return c.text("OK");
  });

  return app;
}
