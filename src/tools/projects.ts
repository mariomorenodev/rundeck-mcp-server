import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { RundeckClient } from "../client/rundeck-client.js";
import { successResponse, errorResponse } from "../utils/response.js";

export function registerProjectTools(server: McpServer, client: RundeckClient) {
  server.tool(
    "rundeck_list_projects",
    "List all projects available in the Rundeck instance",
    {},
    async () => {
      try {
        const result = await client.get("/projects");
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_project",
    "Get project details including description, configuration, and creation info",
    {
      name: z.string().describe("Project name"),
    },
    async ({ name }) => {
      try {
        const result = await client.get(`/project/${encodeURIComponent(name)}`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_create_project",
    "Create a new Rundeck project",
    {
      name: z.string().describe("Project name (alphanumeric, dashes, underscores)"),
      description: z.string().optional().describe("Project description"),
      config: z.record(z.string()).optional().describe("Project configuration properties as key-value pairs"),
    },
    async ({ name, description, config }) => {
      try {
        const body: Record<string, unknown> = { name };
        if (description) body.description = description;
        if (config) body.config = config;
        const result = await client.post("/projects", body);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_delete_project",
    "Permanently delete a project and all its jobs, executions, and configuration. This cannot be undone.",
    {
      name: z.string().describe("Project name to delete"),
    },
    async ({ name }) => {
      try {
        await client.delete(`/project/${encodeURIComponent(name)}`);
        return successResponse(`Project '${name}' deleted successfully`);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_project_config",
    "Get the full configuration properties for a project",
    {
      name: z.string().describe("Project name"),
    },
    async ({ name }) => {
      try {
        const result = await client.get(`/project/${encodeURIComponent(name)}/config`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_set_project_config",
    "Replace the full configuration for a project with new key-value pairs",
    {
      name: z.string().describe("Project name"),
      config: z.record(z.string()).describe("Complete configuration properties to set"),
    },
    async ({ name, config }) => {
      try {
        const result = await client.put(`/project/${encodeURIComponent(name)}/config`, config);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );
}
