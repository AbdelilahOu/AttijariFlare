import type { Database } from "@attijari-flare/db";
import { getStatementForReextract, markStatementUploaded } from "@attijari-flare/db/queries";

import type { Bindings } from "../../bindings";
import { ServiceError } from "../../errors";
import { isExtractionStale } from "./extraction.stale";

export class ReextractError extends ServiceError<"NOT_FOUND" | "CONFLICT"> {}

export type ReextractDeps = {
  db: Database;
  env: Pick<Bindings, "STATEMENT_INGEST">;
  userId: string;
};

// Rows the new run finds again are kept, so their categories and allocations survive.
// A statement still `extracting` is refused unless it is stale.
export async function reextractStatement(deps: ReextractDeps, statementId: string) {
  const statement = await getStatementForReextract(deps.db, {
    userId: deps.userId,
    id: statementId,
  });
  if (!statement) throw new ReextractError("NOT_FOUND", "Statement not found");
  // A run killed mid-way leaves `extracting` behind; allow a re-run once it is stale.
  if (statement.status === "extracting" && !isExtractionStale(statement.updatedAt)) {
    throw new ReextractError("CONFLICT", "Statement is already being extracted");
  }

  await markStatementUploaded(deps.db, { id: statement.id });
  await deps.env.STATEMENT_INGEST.send({ statementId: statement.id });
  return { statementId: statement.id, status: "uploaded" as const };
}
