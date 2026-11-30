import { desc, eq } from "drizzle-orm";

import type { Database } from "../index";
import { chatMessages } from "../schema/index";

/** The user's latest `limit` chat messages, oldest first. */
export async function listChatMessages(db: Database, params: { userId: string; limit: number }) {
  const rows = await db
    .select({ id: chatMessages.id, role: chatMessages.role, parts: chatMessages.parts })
    .from(chatMessages)
    .where(eq(chatMessages.userId, params.userId))
    .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
    .limit(params.limit);
  return rows.reverse();
}

/** Saves messages in order. */
export async function insertChatMessages(
  db: Database,
  params: {
    userId: string;
    messages: readonly { id: string; role: "user" | "assistant"; parts: unknown[] }[];
  },
) {
  if (params.messages.length === 0) return;
  const now = Date.now();
  await db.insert(chatMessages).values(
    params.messages.map((message, index) => ({
      ...message,
      userId: params.userId,
      createdAt: new Date(now + index),
    })),
  );
}

export async function deleteChatMessages(db: Database, params: { userId: string }) {
  await db.delete(chatMessages).where(eq(chatMessages.userId, params.userId));
}
