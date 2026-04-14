import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { RundeckClient } from "../client/rundeck-client.js";
import { successResponse, errorResponse } from "../utils/response.js";

export function registerWebhookTools(server: McpServer, client: RundeckClient) {
  server.tool(
    "rundeck_list_webhooks",
    "List all webhooks configured in a project",
    {
      project: z.string().describe("Project name"),
    },
    async ({ project }) => {
      try {
        const result = await client.get(`/project/${encodeURIComponent(project)}/webhooks`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_webhook",
    "Get details for a specific webhook including its configuration and auth token",
    {
      project: z.string().describe("Project name"),
      id: z.number().int().describe("Webhook ID"),
    },
    async ({ project, id }) => {
      try {
        const result = await client.get(`/project/${encodeURIComponent(project)}/webhook/${id}`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_create_webhook",
    "Create a new webhook that triggers a job when called",
    {
      project: z.string().describe("Project name"),
      name: z.string().describe("Webhook display name"),
      jobId: z.string().describe("Job UUID to trigger"),
      enabled: z.boolean().optional().describe("Enable the webhook (default true)"),
      roles: z.string().optional().describe("Authorization roles (comma-separated)"),
    },
    async ({ project, name, jobId, enabled, roles }) => {
      try {
        const body: Record<string, unknown> = {
          name,
          project,
          eventPlugin: "webhook-run-job",
          config: { jobId },
        };
        if (enabled !== undefined) body.enabled = enabled;
        if (roles) body.roles = roles;
        const result = await client.post(`/project/${encodeURIComponent(project)}/webhook`, body);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_delete_webhook",
    "Delete a webhook. This cannot be undone.",
    {
      project: z.string().describe("Project name"),
      id: z.number().int().describe("Webhook ID to delete"),
    },
    async ({ project, id }) => {
      try {
        await client.delete(`/project/${encodeURIComponent(project)}/webhook/${id}`);
        return successResponse(`Webhook ${id} deleted successfully`);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );
}
