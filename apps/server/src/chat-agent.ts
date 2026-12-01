import { MAX_FRAME_BYTES, createChatConnection } from "@attijari-flare/api/chat/index";
import { createDb } from "@attijari-flare/db";
import { DurableObject } from "cloudflare:workers";

import type { CloudflareEnv } from "../cloudflare-env";

/** Set by the Worker after it checks the session; the object is reachable only through it. */
export const CHAT_USER_HEADER = "x-chat-user-id";

type Attachment = { userId: string };

/**
 * One object per user, created in the EU jurisdiction. It holds the user's chat WebSockets and
 * runs the agent next to the EU D1 database. It writes nothing to storage: the conversation
 * lives in the browser and arrives with each question.
 */
export class ChatAgent extends DurableObject<CloudflareEnv> {
  // Rebuilt from the socket attachment after the object hibernates.
  #connections = new Map<WebSocket, ReturnType<typeof createChatConnection>>();

  override async fetch(request: Request): Promise<Response> {
    const userId = request.headers.get(CHAT_USER_HEADER);
    if (!userId || request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response(null, { status: 400 });
    }
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server!);
    server!.serializeAttachment({ userId } satisfies Attachment);
    return new Response(null, { status: 101, webSocket: client });
  }

  #connection(socket: WebSocket) {
    let connection = this.#connections.get(socket);
    if (!connection) {
      const { userId } = socket.deserializeAttachment() as Attachment;
      connection = createChatConnection({
        db: createDb(this.env),
        ai: this.env.AI,
        userId,
        limiter: this.env.CHAT_LIMIT,
        send: (frame) => {
          try {
            socket.send(JSON.stringify(frame));
          } catch {
            // The socket closed mid-answer; webSocketClose stops the answer.
          }
        },
      });
      this.#connections.set(socket, connection);
    }
    return connection;
  }

  override async webSocketMessage(socket: WebSocket, message: string | ArrayBuffer) {
    if (typeof message !== "string" || message.length > MAX_FRAME_BYTES) {
      socket.close(1009, "Message too large");
      return;
    }
    await this.#connection(socket).receive(message);
  }

  override async webSocketClose(socket: WebSocket) {
    this.#drop(socket);
  }

  override async webSocketError(socket: WebSocket) {
    this.#drop(socket);
  }

  #drop(socket: WebSocket) {
    this.#connections.get(socket)?.close();
    this.#connections.delete(socket);
  }
}
