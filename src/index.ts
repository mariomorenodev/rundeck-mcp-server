#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadConfig } from "./utils/config.js";
import { RundeckClient } from "./client/rundeck-client.js";
import { registerAllTools } from "./tools/index.js";

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception (kept alive):", error.message);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection (kept alive):", reason);
});

const config = loadConfig();
const client = new RundeckClient(config);

const server = new McpServer(
  {
    name: "rundeck-mcp-server",
    version: "1.0.0",
  },
  {
    instructions:
      "Rundeck MCP Server provides comprehensive access to a Rundeck automation server. " +
      "You can manage projects, list and execute jobs, monitor execution status and logs, " +
      "query node inventories, manage key storage, webhooks, and system configuration. " +
      "Always confirm with the user before running destructive operations like deleting " +
      "jobs, projects, or aborting executions. Use rundeck_list_projects first to discover " +
      "available projects, then rundeck_list_jobs to find jobs within a project.",
  }
);

server.server.onerror = (error) => {
  console.error("MCP server error (kept alive):", error.message);
};

registerAllTools(server, client);

const transport = new StdioServerTransport();
await server.connect(transport);
