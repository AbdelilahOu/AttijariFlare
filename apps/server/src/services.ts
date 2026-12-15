import { createAuth as createConfiguredAuth } from "@attijari-flare/auth";
import { type Database, createDb } from "@attijari-flare/db";

import { createAccountPurgeHook } from "./adapters/account-deletion";
import { ENV } from "./env.server";

export function getDb(): Database {
  return createDb(ENV);
}

export async function createAuth(database?: Database) {
  const db = database ?? getDb();
  return createConfiguredAuth(ENV, db, [], {
    purgeUserData: createAccountPurgeHook(db, ENV),
  });
}
