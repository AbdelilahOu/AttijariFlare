import type { Database } from "@attijari-flare/db";
import {
  deleteStatementRows,
  deleteUserFinanceRows,
  getPrivacyAcceptance,
  getStatementFile,
  listMerchantsOrphanedByStatement,
  listUserMerchantIds,
  listUserStatementIds,
  recordPrivacyAcceptance,
} from "@attijari-flare/db/queries";

import type { Bindings } from "../../bindings";
import { ServiceError } from "../../errors";

/** Bump when the notice changes in a way users must accept again. */
export const PRIVACY_POLICY_VERSION = "2026-11-30.1";

/** Vectorize accepts up to 1000 ids per delete; stay well below. */
const VECTOR_IDS_PER_DELETE = 100;

export type DeletionDeps = {
  db: Database;
  env: Pick<Bindings, "STATEMENTS" | "VECTORIZE">;
};

export class PrivacyError extends ServiceError<"NOT_FOUND" | "FORBIDDEN"> {}

export function statementPrefix(statementId: string): string {
  return `statements/${statementId}/`;
}

export async function deleteR2Prefix(bucket: R2Bucket, prefix: string): Promise<number> {
  let deleted = 0;
  let cursor: string | undefined;
  do {
    const page = await bucket.list({ prefix, cursor });
    if (page.objects.length > 0) {
      await bucket.delete(page.objects.map((object) => object.key));
      deleted += page.objects.length;
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return deleted;
}

export async function deleteVectors(index: Vectorize, ids: readonly string[]): Promise<void> {
  for (let start = 0; start < ids.length; start += VECTOR_IDS_PER_DELETE) {
    await index.deleteByIds(ids.slice(start, start + VECTOR_IDS_PER_DELETE));
  }
}

export type StatementDeletion = {
  r2Objects: number;
  merchants: number;
};

// D1 rows go last, so after a failure the statement is still listed and deleting it again finishes.
export async function deleteStatementData(
  deps: DeletionDeps & { userId: string },
  statementId: string,
): Promise<StatementDeletion> {
  const { db, env, userId } = deps;
  if (!(await getStatementFile(db, { userId, id: statementId }))) {
    throw new PrivacyError("NOT_FOUND", "Statement not found.");
  }
  const orphans = await listMerchantsOrphanedByStatement(db, { userId, statementId });

  const r2Objects = await deleteR2Prefix(env.STATEMENTS, statementPrefix(statementId));
  const orphanIds = orphans.map((merchant) => merchant.id);
  await deleteVectors(env.VECTORIZE, orphanIds);
  const deleted = await deleteStatementRows(db, {
    userId,
    statementId,
    orphanMerchantIds: orphanIds,
  });
  if (!deleted) throw new PrivacyError("NOT_FOUND", "Statement not found.");
  return { r2Objects, merchants: orphanIds.length };
}

export type UserPurge = {
  statements: number;
  r2Objects: number;
  vectors: number;
};

// Runs before better-auth deletes the user. The D1 rows that list R2 and Vectorize data go last,
// so a retry picks up where a failure stopped.
export async function purgeUserData(deps: DeletionDeps, userId: string): Promise<UserPurge> {
  const { db, env } = deps;
  const statementIds = await listUserStatementIds(db, { userId });
  let r2Objects = 0;
  for (const statementId of statementIds) {
    r2Objects += await deleteR2Prefix(env.STATEMENTS, statementPrefix(statementId));
  }
  const merchantIds = await listUserMerchantIds(db, { userId });
  await deleteVectors(env.VECTORIZE, merchantIds);
  await deleteUserFinanceRows(db, { userId });
  return { statements: statementIds.length, r2Objects, vectors: merchantIds.length };
}

export type PrivacyStatus = {
  currentVersion: string;
  acceptedAt: Date | null;
  acceptedVersion: string | null;
  accepted: boolean;
};

export async function getPrivacyStatus(deps: {
  db: Database;
  userId: string;
}): Promise<PrivacyStatus> {
  const row = await getPrivacyAcceptance(deps.db, { userId: deps.userId });
  const acceptedAt = row?.acceptedAt ?? null;
  const acceptedVersion = row?.version ?? null;
  return {
    currentVersion: PRIVACY_POLICY_VERSION,
    acceptedAt,
    acceptedVersion,
    accepted: acceptedAt !== null && acceptedVersion === PRIVACY_POLICY_VERSION,
  };
}

export async function acceptPrivacy(deps: {
  db: Database;
  userId: string;
  now?: Date;
}): Promise<PrivacyStatus> {
  const row = await recordPrivacyAcceptance(deps.db, {
    userId: deps.userId,
    version: PRIVACY_POLICY_VERSION,
    at: deps.now ?? new Date(),
  });
  if (!row) throw new PrivacyError("NOT_FOUND", "User not found.");
  return getPrivacyStatus(deps);
}

export async function assertPrivacyAccepted(deps: { db: Database; userId: string }) {
  const status = await getPrivacyStatus(deps);
  if (!status.accepted) {
    throw new PrivacyError(
      "FORBIDDEN",
      "Read and accept the privacy notice before uploading a statement.",
    );
  }
}
