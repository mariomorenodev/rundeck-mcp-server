import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { RundeckClient } from "../client/rundeck-client.js";
import { successResponse, errorResponse } from "../utils/response.js";

export function registerExecutionTools(server: McpServer, client: RundeckClient) {
  server.tool(
    "rundeck_list_executions",
    "Query executions for a project with filters for status, job, and time range",
    {
      project: z.string().describe("Project name"),
      status: z.enum(["succeeded", "failed", "aborted", "running", "timedout"]).optional().describe("Filter by execution status"),
      jobIdFilter: z.string().optional().describe("Filter by job UUID"),
      max: z.number().int().min(1).max(200).optional().describe("Max results (default 20)"),
      offset: z.number().int().min(0).optional().describe("Pagination offset"),
      recentFilter: z.string().optional().describe("Time window filter (e.g., '1h', '1d', '7d')"),
    },
    async ({ project, status, jobIdFilter, max, offset, recentFilter }) => {
      try {
        const params: Record<string, string> = {};
        if (status) params.statusFilter = status;
        if (jobIdFilter) params.jobIdFilter = jobIdFilter;
        if (max) params.max = String(max);
        if (offset) params.offset = String(offset);
        if (recentFilter) params.recentFilter = recentFilter;
        const result = await client.get(`/project/${encodeURIComponent(project)}/executions`, params);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_list_running_executions",
    "List currently running executions in a project",
    {
      project: z.string().describe("Project name"),
    },
    async ({ project }) => {
      try {
        const result = await client.get(`/project/${encodeURIComponent(project)}/executions/running`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_execution",
    "Get detailed information for a specific execution including status, duration, and nodes",
    {
      id: z.number().int().describe("Execution ID"),
    },
    async ({ id }) => {
      try {
        const result = await client.get(`/execution/${id}`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_execution_output",
    "Get log output from an execution. Use node and stepctx params to filter specific logs.",
    {
      id: z.number().int().describe("Execution ID"),
      node: z.string().optional().describe("Filter by node name"),
      stepctx: z.string().optional().describe("Filter by step context (e.g., '1' for first step)"),
      maxlines: z.number().int().min(1).max(5000).optional().describe("Max log lines to return (default 500)"),
      offset: z.number().int().min(0).optional().describe("Log offset for pagination"),
    },
    async ({ id, node, stepctx, maxlines, offset }) => {
      try {
        const params: Record<string, string> = {};
        if (node) params.node = node;
        if (stepctx) params.stepctx = stepctx;
        if (maxlines) params.maxlines = String(maxlines);
        if (offset) params.offset = String(offset);
        const result = await client.get(`/execution/${id}/output`, params);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_abort_execution",
    "Abort a running execution. The execution will be marked as 'aborted'.",
    {
      id: z.number().int().describe("Execution ID to abort"),
    },
    async ({ id }) => {
      try {
        const result = await client.post(`/execution/${id}/abort`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_job_executions",
    "List execution history for a specific job",
    {
      id: z.string().describe("Job UUID"),
      status: z.enum(["succeeded", "failed", "aborted", "running", "timedout"]).optional().describe("Filter by status"),
      max: z.number().int().min(1).max(200).optional().describe("Max results (default 20)"),
      offset: z.number().int().min(0).optional().describe("Pagination offset"),
    },
    async ({ id, status, max, offset }) => {
      try {
        const params: Record<string, string> = {};
        if (status) params.status = status;
        if (max) params.max = String(max);
        if (offset) params.offset = String(offset);
        const result = await client.get(`/job/${encodeURIComponent(id)}/executions`, params);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_delete_job_executions",
    "Delete all execution history for a job. This cannot be undone.",
    {
      id: z.string().describe("Job UUID"),
    },
    async ({ id }) => {
      try {
        const result = await client.delete(`/job/${encodeURIComponent(id)}/executions`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_bulk_delete_executions",
    "Delete multiple executions by ID. This cannot be undone.",
    {
      ids: z.array(z.number().int()).min(1).describe("Array of execution IDs to delete"),
    },
    async ({ ids }) => {
      try {
        const result = await client.post("/executions/delete", { ids });
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );
}
