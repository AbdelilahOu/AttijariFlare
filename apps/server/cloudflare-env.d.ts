import type { Bindings } from "@attijari-flare/api/bindings";
import type { ServerEnv } from "@attijari-flare/infra/alchemy.dev";

import type { ChatAgent } from "./src/chat-agent";

// This file infers types for the cloudflare:workers environment from your Alchemy Worker.
// @see https://alchemy.run/cloudflare/compute/workers
//
// Alchemy infers queues as Queue<unknown> and has no Vectorize mapping, so those bindings
// take their types from the shared Bindings contract instead. The chat Durable Object is typed
// here rather than in the stack, so the infra package does not import the server's code.
type OverriddenBindings = "STATEMENT_INGEST" | "TXN_ENRICH" | "VECTORIZE" | "CHAT";

export type CloudflareEnv = Omit<ServerEnv, OverriddenBindings> &
  Pick<Bindings, Exclude<OverriddenBindings, "CHAT">> & {
    CHAT: DurableObjectNamespace<ChatAgent>;
  };

declare global {
  type Env = CloudflareEnv;
}

declare module "cloudflare:workers" {
  namespace Cloudflare {
    export interface Env extends CloudflareEnv {}
  }
}
