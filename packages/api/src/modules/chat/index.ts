import type { Database } from "@attijari-flare/db";
import {
  type UIMessage,
  type WebSocketChatTransportResponse,
  createAgentUIStream,
  safeValidateWebSocketChatTransportRequest,
} from "ai";

import { logError } from "../../log";
import { createChatAgent } from "./chat.agent";

/** Earlier messages sent back to the model, as text only, to keep each turn cheap. */
export const MODEL_HISTORY_LIMIT = 10;
export const MAX_QUESTION_LENGTH = 1000;
const MAX_HISTORY_TEXT = 4000;
export const MAX_FRAME_BYTES = 64 * 1024;

const GENERIC_ERROR = "The assistant could not answer. Try again in a moment.";

type TextMessage = {
  id: string;
  role: "user" | "assistant";
  parts: { type: "text"; text: string }[];
};

// The browser keeps the conversation; only the text of its last messages goes back to the model.
export function modelHistory(messages: readonly UIMessage[]): TextMessage[] | null {
  const textOnly: TextMessage[] = [];
  for (const message of messages.slice(-MODEL_HISTORY_LIMIT)) {
    if (message.role !== "user" && message.role !== "assistant") continue;
    const text = message.parts
      .map((part) => (part.type === "text" && typeof part.text === "string" ? part.text : ""))
      .join("")
      .trim();
    if (!text) continue;
    textOnly.push({
      id: String(message.id).slice(0, 100),
      role: message.role,
      parts: [{ type: "text", text: text.slice(0, MAX_HISTORY_TEXT) }],
    });
  }

  const last = messages.at(-1);
  const question = textOnly.at(-1);
  if (last?.role !== "user" || question?.role !== "user") return null;
  if (question.parts[0]!.text.length > MAX_QUESTION_LENGTH) return null;
  return textOnly;
}

export type ChatConnectionDeps = {
  db: Database;
  ai: Ai;
  userId: string;
  limiter: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
  send: (frame: WebSocketChatTransportResponse) => void;
};

/** Nothing is kept on the server, so `resume` never has an answer to replay. */
export function createChatConnection(deps: ChatConnectionDeps) {
  const active = new Map<string, AbortController>();

  async function answer(requestId: string, messages: readonly UIMessage[]) {
    const fail = (errorText: string) => deps.send({ type: "error", requestId, errorText });

    if (active.size > 0) return fail("Wait for the current answer to finish.");
    const history = modelHistory(messages);
    if (!history) {
      return fail(`Expected a question of 1 to ${MAX_QUESTION_LENGTH} characters.`);
    }
    const { success } = await deps.limiter.limit({ key: deps.userId });
    if (!success) return fail("Too many messages. Try again in a minute.");

    const controller = new AbortController();
    active.set(requestId, controller);
    deps.send({ type: "start", requestId });
    try {
      const agent = createChatAgent({
        db: deps.db,
        ai: deps.ai,
        userId: deps.userId,
        today: new Date().toISOString().slice(0, 10),
      });
      const stream = await createAgentUIStream({
        agent,
        uiMessages: history,
        abortSignal: controller.signal,
        generateMessageId: () => crypto.randomUUID(),
        sendReasoning: false,
        onError: (error) => {
          logError("chat.stream.error", error);
          return GENERIC_ERROR;
        },
      });
      let sequence = 0;
      for await (const chunk of stream) {
        if (controller.signal.aborted) break;
        deps.send({ type: "chunk", requestId, sequence: sequence++, chunk });
      }
      deps.send({ type: "end", requestId });
    } catch (error) {
      if (controller.signal.aborted) {
        deps.send({ type: "end", requestId });
      } else {
        logError("chat.stream.error", error);
        fail(GENERIC_ERROR);
      }
    } finally {
      active.delete(requestId);
    }
  }

  return {
    /** Malformed frames are dropped: they carry no request to answer. */
    async receive(text: string) {
      let value: unknown;
      try {
        value = JSON.parse(text);
      } catch {
        return;
      }
      const frame = await safeValidateWebSocketChatTransportRequest({ value });
      if (!frame.success) return;

      const request = frame.data;
      switch (request.type) {
        case "abort":
          active.get(request.requestId)?.abort();
          return;
        case "resume":
          deps.send({ type: "no-active", requestId: request.requestId });
          return;
        case "send":
          await answer(request.requestId, request.messages);
          return;
      }
    },

    close() {
      for (const controller of active.values()) controller.abort();
      active.clear();
    },
  };
}
