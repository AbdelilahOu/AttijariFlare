import type { Hono } from "hono";

import { CHAT_USER_HEADER } from "../../adapters/chat-agent";
import { ENV } from "../../env.server";
import { getUserDeps } from "../context";

// The chat is a WebSocket to the user's ChatAgent Durable Object. Browsers send cookies with
// the handshake and CORS does not cover WebSockets, so the origin is checked here.
export function registerChatRoutes(app: Hono) {
  app.get("/api/chat", async (c) => {
    if (c.req.header("Upgrade")?.toLowerCase() !== "websocket") {
      return c.json({ code: "UPGRADE_REQUIRED", message: "Expected a WebSocket." }, 426);
    }
    if (c.req.header("Origin") !== ENV.CORS_ORIGIN) {
      return c.json({ code: "FORBIDDEN", message: "Unknown origin." }, 403);
    }
    const deps = await getUserDeps(c);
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
}
