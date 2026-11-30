import type { Database } from "@attijari-flare/db";
import { deleteChatMessages, insertChatMessages } from "@attijari-flare/db/queries";
import { categories, statements, transactions, user } from "@attijari-flare/db/schema/index";
import { createTestDb } from "@attijari-flare/db/testing";
import type { Tool } from "ai";
import { beforeEach, describe, expect, it } from "vite-plus/test";

import { listChatHistory } from "./index";
import { createChatAgent } from "./agent";

// All fixtures are made up.

let db: Database;

async function run<I, O>(tool: Tool<I, O>, input: I): Promise<O> {
  return (await tool.execute!(input, { toolCallId: "call", messages: [] } as never)) as O;
}

function agentFor(userId: string) {
  return createChatAgent({ db, ai: {} as Ai, userId, today: "2026-11-30" });
}

beforeEach(async () => {
  db = await createTestDb();
  await db.insert(user).values([
    { id: "a", name: "Exemple A", email: "a@example.test" },
    { id: "b", name: "Exemple B", email: "b@example.test" },
  ]);
  await db.insert(categories).values([
    { id: "food-a", userId: "a", name: "Restaurants", kind: "expense" },
    { id: "food-b", userId: "b", name: "Restaurants", kind: "expense" },
  ]);
  await db.insert(statements).values([
    { id: "sa", userId: "a", r2Key: "statements/sa/original.pdf", fileName: "a.pdf", sha256: "1" },
    { id: "sb", userId: "b", r2Key: "statements/sb/original.pdf", fileName: "b.pdf", sha256: "2" },
  ]);
  const row = (id: string, userId: string, amount: number, categoryId: string | null) => ({
    id,
    userId,
    statementId: userId === "a" ? "sa" : "sb",
    rowIndex: Number(id.slice(1)),
    bookingDate: `2026-10-0${id.slice(1)}`,
    descriptionRaw: `PAIEMENT EXEMPLE ${id}`,
    amount,
    categoryId,
    fingerprint: `fp-${id}`,
  });
  await db
    .insert(transactions)
    .values([
      row("t1", "a", -4_500, "food-a"),
      row("t2", "a", -120_000, null),
      row("t3", "a", 900_000, null),
      row("t4", "b", -999_900, "food-b"),
    ]);
});

describe("chat tools", () => {
  it("only return the signed-in user's transactions", async () => {
    const { tools } = agentFor("a");
    const recent = await run(tools.recentTransactions, { limit: 20 });
    expect(recent.items.map((item) => item.id).sort()).toEqual(["t1", "t2", "t3"]);

    const biggest = await run(tools.biggestTransactions, { direction: "debit", limit: 1 });
    expect(biggest.items.map((item) => item.id)).toEqual(["t2"]);

    const food = await run(tools.searchTransactions, { category: "restaurants" });
    expect(food.items.map((item) => item.id)).toEqual(["t1"]);
  });

  it("computes totals in SQL and formats them for the model", async () => {
    const { tools } = agentFor("a");
    const spend = await run(tools.spendByCategory, { from: "2026-10", to: "2026-10" });
    expect(spend.total).toBe(124_500);
    const forModel = await tools.spendByCategory.toModelOutput!({
      toolCallId: "call",
      input: { from: "2026-10", to: "2026-10" },
      output: spend,
    });
    expect(forModel).toMatchObject({ type: "text" });
    expect(JSON.stringify(forModel)).toContain("1245.00 MAD");
  });

  it("reports an unknown category instead of matching everything", async () => {
    const { tools } = agentFor("a");
    const result = await run(tools.searchTransactions, { category: "Travel" });
    expect(result).toMatchObject({ total: 0, items: [], unknownCategory: "Travel" });
  });
});

describe("chat history", () => {
  it("is per user, oldest first, and cleared per user", async () => {
    await insertChatMessages(db, {
      userId: "a",
      messages: [
        { id: "m1", role: "user", parts: [{ type: "text", text: "Made-up question" }] },
        { id: "m2", role: "assistant", parts: [{ type: "text", text: "Made-up answer" }] },
      ],
    });
    await insertChatMessages(db, {
      userId: "b",
      messages: [{ id: "m3", role: "user", parts: [{ type: "text", text: "Other" }] }],
    });

    expect((await listChatHistory(db, "a")).map((message) => message.id)).toEqual(["m1", "m2"]);
    await deleteChatMessages(db, { userId: "a" });
    expect(await listChatHistory(db, "a")).toEqual([]);
    expect((await listChatHistory(db, "b")).map((message) => message.id)).toEqual(["m3"]);
  });
});
