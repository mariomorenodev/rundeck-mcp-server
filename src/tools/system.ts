import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { RundeckClient } from "../client/rundeck-client.js";
import { successResponse, errorResponse } from "../utils/response.js";

export function registerSystemTools(server: McpServer, client: RundeckClient) {
  server.tool(
    "rundeck_system_info",
    "Get Rundeck server version, uptime, JVM stats, and system information",
    {},
    async () => {
      try {
        const result = await client.get("/system/info");
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_execution_mode",
    "Check if the server is in active or passive execution mode",
    {},
    async () => {
      try {
        const result = await client.get("/system/executions/status");
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_set_execution_mode",
    "Enable or disable execution mode system-wide. When disabled, no jobs can run.",
    {
      mode: z.enum(["enable", "disable"]).describe("'enable' to allow executions, 'disable' to block all executions"),
    },
    async ({ mode }) => {
      try {
        const result = await client.post(`/system/executions/${mode}`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_metrics",
    "Get server performance metrics including timers, gauges, and counters",
    {},
    async () => {
      try {
        const result = await client.get("/metrics/metrics");
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_healthcheck",
    "Run a server health check. Returns pass/fail status for system components.",
    {},
    async () => {
      try {
        const result = await client.get("/metrics/healthcheck");
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_list_users",
    "List all Rundeck users with their roles and last activity",
    {},
    async () => {
      try {
        const result = await client.get("/user/list");
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_log_storage",
    "Get log storage status including incomplete uploads and storage usage",
    {},
    async () => {
      try {
        const result = await client.get("/system/logstorage");
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  // ACL Policy tools
  server.tool(
    "rundeck_list_acl_policies",
    "List all system-level ACL policy files",
    {},
    async () => {
      try {
        const result = await client.get("/system/acl/");
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_acl_policy",
    "Get the content of a specific ACL policy file",
    {
      name: z.string().describe("ACL policy file name (e.g., 'admin.aclpolicy')"),
    },
    async ({ name }) => {
      try {
        const result = await client.get(`/system/acl/${encodeURIComponent(name)}`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_create_acl_policy",
    "Create a new system ACL policy file with YAML content",
    {
      name: z.string().describe("Policy file name (e.g., 'mypolicy.aclpolicy')"),
      content: z.string().describe("ACL policy content in YAML format"),
    },
    async ({ name, content }) => {
      try {
        const result = await client.postRaw(
          `/system/acl/${encodeURIComponent(name)}`,
          content,
          "application/yaml"
        );
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_update_acl_policy",
    "Update an existing system ACL policy file",
    {
      name: z.string().describe("Policy file name"),
      content: z.string().describe("Updated ACL policy content in YAML format"),
    },
    async ({ name, content }) => {
      try {
        const result = await client.put(`/system/acl/${encodeURIComponent(name)}`, content);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_delete_acl_policy",
    "Delete a system ACL policy file. This cannot be undone.",
    {
      name: z.string().describe("Policy file name to delete"),
    },
    async ({ name }) => {
      try {
        await client.delete(`/system/acl/${encodeURIComponent(name)}`);
        return successResponse(`ACL policy '${name}' deleted successfully`);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );
}
