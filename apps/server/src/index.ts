import type { CloudflareEnv } from "../cloudflare-env";
import { ChatAgent } from "./adapters/chat-agent";
import { apiHandler, createApp, rpcHandler } from "./http/app";
import { handleQueue } from "./jobs/queue";

const app = createApp();

export { ChatAgent, apiHandler, rpcHandler };

export default {
  fetch: app.fetch,
  queue: handleQueue,
} satisfies ExportedHandler<CloudflareEnv>;
