import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { RundeckClient } from "../client/rundeck-client.js";
import { registerProjectTools } from "./projects.js";
import { registerJobTools } from "./jobs.js";
import { registerExecutionTools } from "./executions.js";
import { registerNodeTools } from "./nodes.js";
import { registerSystemTools } from "./system.js";
import { registerKeyStorageTools } from "./key-storage.js";
import { registerWebhookTools } from "./webhooks.js";

export function registerAllTools(server: McpServer, client: RundeckClient) {
  registerProjectTools(server, client);
  registerJobTools(server, client);
  registerExecutionTools(server, client);
  registerNodeTools(server, client);
  registerSystemTools(server, client);
  registerKeyStorageTools(server, client);
  registerWebhookTools(server, client);
}
