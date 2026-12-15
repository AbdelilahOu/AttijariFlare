import type { Context as ApiContext } from "@attijari-flare/api/context";
import type { Context as HonoContext } from "hono";

import { ENV } from "../env.server";
import { createAuth, getDb } from "../services";

export type CreateContextOptions = {
  context: HonoContext;
};

export async function createContext({ context }: CreateContextOptions): Promise<ApiContext> {
  const db = await getDb();
  const session = await (
    await createAuth(db)
  ).api.getSession({
    headers: context.req.raw.headers,
  });
  return {
    db,
    session,
    env: ENV,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;

export async function getUserDeps(c: HonoContext) {
  const context = await createContext({ context: c });
  const userId = context.session?.user.id;
  if (!userId) return null;
  return { db: context.db, env: context.env, userId };
}
