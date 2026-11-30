import type { Database } from "@attijari-flare/db";
import { insertChatMessages, listChatMessages } from "@attijari-flare/db/queries";
import { createAgentUIStreamResponse } from "ai";
import { z } from "zod";

import { logError } from "../log";
import { type ChatUIMessage, createChatAgent } from "./agent";

/** Messages the chat page loads. */
export const CHAT_HISTORY_LIMIT = 50;
/** Earlier messages sent back to the model, as text only, to keep each turn cheap. */
const MODEL_HISTORY_LIMIT = 10;

export const chatRequestSchema = z.object({ text: z.string().trim().min(1).max(1000) });

export async function listChatHistory(db: Database, userId: string) {
  const rows = await listChatMessages(db, { userId, limit: CHAT_HISTORY_LIMIT });
  return rows as ChatUIMessage[];
}

/**
 * Runs one chat turn and streams it as an AI SDK UI message stream. The user message is
 * saved first; the answer, with its tool results, once the stream ends.
 */
export async function streamChat(deps: {
  db: Database;
  ai: Ai;
  userId: string;
  text: string;
  waitUntil: (promise: Promise<unknown>) => void;
}) {
  const { db, userId } = deps;
  const history = await listChatMessages(db, { userId, limit: MODEL_HISTORY_LIMIT });
  const userMessage = {
    id: crypto.randomUUID(),
    role: "user" as const,
    parts: [{ type: "text" as const, text: deps.text }],
  };
  await insertChatMessages(db, { userId, messages: [userMessage] });

  const textOnly = history
    .map((message) => ({
      ...message,
      parts: (message.parts as { type: string }[]).filter((part) => part.type === "text"),
    }))
    .filter((message) => message.parts.length > 0);

  const agent = createChatAgent({
    db,
    ai: deps.ai,
    userId,
    today: new Date().toISOString().slice(0, 10),
  });

  return createAgentUIStreamResponse({
    agent,
    uiMessages: [...textOnly, userMessage],
    generateMessageId: () => crypto.randomUUID(),
    sendReasoning: false,
    onError: (error) => {
      logError("chat.stream.error", error);
      return "The assistant could not answer. Try again in a moment.";
    },
    onEnd: ({ responseMessage }) => {
      const parts = responseMessage.parts.filter((part) => part.type !== "step-start");
      if (parts.length === 0) return;
      deps.waitUntil(
        insertChatMessages(db, {
          userId,
          messages: [{ id: responseMessage.id, role: "assistant", parts }],
        }).catch((error) => logError("chat.save.error", error)),
      );
    },
  });
}
