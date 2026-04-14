import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { RundeckClient } from "../client/rundeck-client.js";
import { successResponse, errorResponse } from "../utils/response.js";

export function registerNodeTools(server: McpServer, client: RundeckClient) {
  server.tool(
    "rundeck_list_nodes",
    "List nodes in a project with optional filter expression. Returns node inventory with hostname, OS, and tags.",
    {
      project: z.string().describe("Project name"),
      filter: z.string().optional().describe("Node filter expression (e.g., 'tags: web', 'name: prod-.*', 'os-family: unix')"),
    },
    async ({ project, filter }) => {
      try {
        const params: Record<string, string> = {};
        if (filter) params.filter = filter;
        const result = await client.get(`/project/${encodeURIComponent(project)}/resources`, params);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_node",
    "Get detailed information for a specific node in a project",
    {
      project: z.string().describe("Project name"),
      name: z.string().describe("Node name"),
    },
    async ({ project, name }) => {
      try {
        const result = await client.get(
          `/project/${encodeURIComponent(project)}/resource/${encodeURIComponent(name)}`
        );
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );
}
