/** The server Worker's env (apps/server/cloudflare-env.d.ts) must satisfy this type. */

export type StatementIngestMessage = {
  statementId: string;
};

export type TxnEnrichMessage = {
  statementId: string;
};

export type Bindings = {
  /** R2 bucket holding statements/{id}/original.pdf and extraction artifacts. */
  STATEMENTS: R2Bucket;
  STATEMENT_INGEST: Queue<StatementIngestMessage>;
  TXN_ENRICH: Queue<TxnEnrichMessage>;
  VECTORIZE: Vectorize;
  AI: Ai;
};
