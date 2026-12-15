import type { Database } from "@attijari-flare/db";
import { categories, statements, transactions, user } from "@attijari-flare/db/schema/index";
import { createTestDb } from "@attijari-flare/db/testing";
import type { Tool, UIMessage, WebSocketChatTransportResponse } from "ai";
import { beforeEach, describe, expect, it } from "vite-plus/test";

import { createChatAgent } from "./chat.agent";
import { MODEL_HISTORY_LIMIT, createChatConnection, modelHistory } from "./index";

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

const message = (id: string, role: UIMessage["role"], parts: UIMessage["parts"]): UIMessage => ({
  id,
  role,
  parts,
});
const text = (value: string) => [{ type: "text" as const, text: value }];

describe("modelHistory", () => {
  it("keeps the text of the last messages and drops tool parts", () => {
    const messages = [
      ...Array.from({ length: 12 }, (_, at) =>
        message(`m${at}`, at % 2 === 0 ? "user" : "assistant", text(`Made-up ${at}`)),
      ),
      message("tool", "assistant", [
        { type: "tool-recentTransactions", toolCallId: "c", state: "input-available", input: {} },
      ] as never),
      message("q", "user", text("  Made-up question  ")),
    ];
    const history = modelHistory(messages)!;
    expect(history.length).toBeLessThanOrEqual(MODEL_HISTORY_LIMIT);
    expect(history.at(-1)).toEqual(message("q", "user", text("Made-up question")));
    expect(history.some((entry) => entry.id === "tool")).toBe(false);
  });

  it("refuses a conversation that does not end with a question of the allowed length", () => {
    expect(modelHistory([])).toBeNull();
    expect(modelHistory([message("a", "assistant", text("Made-up"))])).toBeNull();
    expect(modelHistory([message("q", "user", text("   "))])).toBeNull();
    expect(modelHistory([message("q", "user", text("x".repeat(1001)))])).toBeNull();
    expect(modelHistory([message("s", "system", text("Made-up"))])).toBeNull();
  });
});

describe("chat connection", () => {
  function connect(allowed = true) {
    const frames: WebSocketChatTransportResponse[] = [];
    const connection = createChatConnection({
      db,
      ai: {} as Ai,
      userId: "a",
      limiter: { limit: async () => ({ success: allowed }) },
      send: (frame) => frames.push(frame),
    });
    return { frames, connection };
  }
  const send = (messages: UIMessage[], requestId = "r1") =>
    JSON.stringify({
      type: "send",
      requestId,
      id: "chat",
      trigger: "submit-message",
      messageId: undefined,
      messages,
      headers: {},
      body: {},
      metadata: undefined,
    });

  it("has nothing to resume, because answers are not kept", async () => {
    const { frames, connection } = connect();
    await connection.receive(
      JSON.stringify({ type: "resume", requestId: "r1", id: "chat", headers: {}, body: {} }),
    );
    expect(frames).toEqual([{ type: "no-active", requestId: "r1" }]);
  });

  it("answers an invalid question or a rate-limited user with an error", async () => {
    const invalid = connect();
    await invalid.connection.receive(send([message("q", "user", text(""))]));
    expect(invalid.frames).toMatchObject([{ type: "error", requestId: "r1" }]);

    const limited = connect(false);
    await limited.connection.receive(send([message("q", "user", text("Made-up question"))]));
    expect(limited.frames).toEqual([
      { type: "error", requestId: "r1", errorText: "Too many messages. Try again in a minute." },
    ]);
  });

  it("drops frames it cannot read", async () => {
    const { frames, connection } = connect();
    await connection.receive("not json");
    await connection.receive(JSON.stringify({ type: "send" }));
    expect(frames).toEqual([]);
  });
});
