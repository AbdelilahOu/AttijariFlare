import { logError } from "@attijari-flare/api/log";
import { purgeUserData } from "@attijari-flare/api/modules/account/privacy.service";
import type { Database } from "@attijari-flare/db";

import type { CloudflareEnv } from "../../cloudflare-env";

export function createAccountPurgeHook(db: Database, env: CloudflareEnv) {
  return async (userId: string) => {
    const startedAt = Date.now();
    try {
      const result = await purgeUserData({ db, env }, userId);
      // Counts only.
      console.log(
        JSON.stringify({ event: "account.purge.done", ms: Date.now() - startedAt, ...result }),
      );
    } catch (error) {
      logError("account.purge.error", error);
      throw error;
    }
  };
}
