import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { RundeckClient } from "../client/rundeck-client.js";
import { successResponse, errorResponse } from "../utils/response.js";

export function registerJobTools(server: McpServer, client: RundeckClient) {
  server.tool(
    "rundeck_list_jobs",
    "List jobs in a project with optional filtering by group, name, or tags",
    {
      project: z.string().describe("Project name"),
      groupPath: z.string().optional().describe("Filter by group path (e.g., 'admin/utils')"),
      jobFilter: z.string().optional().describe("Filter by job name (substring match)"),
      tags: z.string().optional().describe("Filter by tags (comma-separated)"),
      scheduledFilter: z.boolean().optional().describe("Filter by scheduled status"),
      max: z.number().int().min(1).max(200).optional().describe("Max results (default 20)"),
      offset: z.number().int().min(0).optional().describe("Pagination offset"),
    },
    async ({ project, groupPath, jobFilter, tags, scheduledFilter, max, offset }) => {
      try {
        const params: Record<string, string> = {};
        if (groupPath) params.groupPath = groupPath;
        if (jobFilter) params.jobFilter = jobFilter;
        if (tags) params.tags = tags;
        if (scheduledFilter !== undefined) params.scheduledFilter = String(scheduledFilter);
        if (max) params.max = String(max);
        if (offset) params.offset = String(offset);
        const result = await client.get(`/project/${encodeURIComponent(project)}/jobs`, params);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_job",
    "Get full job definition including steps, options, schedule, and notifications",
    {
      id: z.string().describe("Job UUID"),
      format: z.enum(["json", "xml", "yaml"]).optional().describe("Response format (default json)"),
    },
    async ({ id, format }) => {
      try {
        const params: Record<string, string> = {};
        if (format) params.format = format;
        const result = await client.get(`/job/${encodeURIComponent(id)}`, params);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_job_metadata",
    "Get job metadata including creation date, author, and modification info",
    {
      id: z.string().describe("Job UUID"),
    },
    async ({ id }) => {
      try {
        const result = await client.get(`/job/${encodeURIComponent(id)}/info`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_run_job",
    "Execute a job with optional arguments, node filter, and log level. Returns the execution ID for monitoring.",
    {
      id: z.string().describe("Job UUID"),
      options: z.record(z.string()).optional().describe("Job option values as key-value pairs"),
      nodeFilter: z.string().optional().describe("Node filter expression (e.g., 'name: web.*')"),
      asUser: z.string().optional().describe("Run as a different user (requires admin)"),
      logLevel: z.enum(["DEBUG", "VERBOSE", "INFO", "WARN", "ERROR"]).optional().describe("Log level override"),
      runAtTime: z.string().optional().describe("Schedule execution at ISO 8601 time (e.g., '2024-12-01T10:00:00Z')"),
    },
    async ({ id, options, nodeFilter, asUser, logLevel, runAtTime }) => {
      try {
        const body: Record<string, unknown> = {};
        if (options) body.options = options;
        if (nodeFilter) body.filter = nodeFilter;
        if (asUser) body.asUser = asUser;
        if (logLevel) body.loglevel = logLevel;
        if (runAtTime) body.runAtTime = runAtTime;
        const result = await client.post(`/job/${encodeURIComponent(id)}/run`, body);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_retry_job",
    "Retry a failed job execution, optionally only on previously failed nodes",
    {
      id: z.string().describe("Job UUID"),
      execId: z.number().int().describe("Execution ID to retry"),
      failedNodes: z.boolean().optional().describe("Only retry on nodes that failed (default false)"),
      options: z.record(z.string()).optional().describe("Override job options"),
    },
    async ({ id, execId, failedNodes, options }) => {
      try {
        const body: Record<string, unknown> = {};
        if (failedNodes !== undefined) body.failedNodes = failedNodes;
        if (options) body.options = options;
        const result = await client.post(
          `/job/${encodeURIComponent(id)}/retry/${execId}`,
          body
        );
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_import_jobs",
    "Import job definitions into a project from JSON, YAML, or XML content",
    {
      project: z.string().describe("Target project name"),
      content: z.string().describe("Job definition content (JSON, YAML, or XML)"),
      format: z.enum(["json", "xml", "yaml"]).optional().describe("Content format (default json)"),
      dupeOption: z.enum(["skip", "create", "update"]).optional().describe("How to handle duplicate jobs (default skip)"),
      uuidOption: z.enum(["preserve", "remove"]).optional().describe("UUID handling (default preserve)"),
    },
    async ({ project, content, format, dupeOption, uuidOption }) => {
      try {
        const params: Record<string, string> = {};
        if (format) params.format = format;
        if (dupeOption) params.dupeOption = dupeOption;
        if (uuidOption) params.uuidOption = uuidOption;

        const contentType =
          format === "yaml" ? "application/yaml" :
          format === "xml" ? "application/xml" :
          "application/json";

        const result = await client.postRaw(
          `/project/${encodeURIComponent(project)}/jobs/import?${new URLSearchParams(params)}`,
          content,
          contentType
        );
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_export_jobs",
    "Export job definitions from a project in JSON, YAML, or XML format",
    {
      project: z.string().describe("Project name"),
      format: z.enum(["json", "xml", "yaml"]).optional().describe("Export format (default json)"),
      groupPath: z.string().optional().describe("Filter by group path"),
      jobFilter: z.string().optional().describe("Filter by job name"),
    },
    async ({ project, format, groupPath, jobFilter }) => {
      try {
        const params: Record<string, string> = {};
        if (format) params.format = format;
        if (groupPath) params.groupPath = groupPath;
        if (jobFilter) params.jobFilter = jobFilter;
        const result = await client.get(
          `/project/${encodeURIComponent(project)}/jobs/export`,
          params
        );
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_delete_job",
    "Permanently delete a job definition. This cannot be undone.",
    {
      id: z.string().describe("Job UUID to delete"),
    },
    async ({ id }) => {
      try {
        const result = await client.delete(`/job/${encodeURIComponent(id)}`);
        return successResponse(result || `Job ${id} deleted successfully`);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_bulk_delete_jobs",
    "Delete multiple jobs at once. This cannot be undone.",
    {
      ids: z.array(z.string()).min(1).describe("Array of job UUIDs to delete"),
    },
    async ({ ids }) => {
      try {
        const result = await client.post("/jobs/delete", { ids });
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_enable_job_execution",
    "Enable execution for a job that was previously disabled",
    {
      id: z.string().describe("Job UUID"),
    },
    async ({ id }) => {
      try {
        const result = await client.post(`/job/${encodeURIComponent(id)}/execution/enable`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_disable_job_execution",
    "Disable execution for a job. The job cannot be run until re-enabled.",
    {
      id: z.string().describe("Job UUID"),
    },
    async ({ id }) => {
      try {
        const result = await client.post(`/job/${encodeURIComponent(id)}/execution/disable`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_enable_job_schedule",
    "Enable the schedule for a scheduled job",
    {
      id: z.string().describe("Job UUID"),
    },
    async ({ id }) => {
      try {
        const result = await client.post(`/job/${encodeURIComponent(id)}/schedule/enable`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_disable_job_schedule",
    "Disable the schedule for a scheduled job. Manual execution still works.",
    {
      id: z.string().describe("Job UUID"),
    },
    async ({ id }) => {
      try {
        const result = await client.post(`/job/${encodeURIComponent(id)}/schedule/disable`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_job_forecast",
    "Get upcoming scheduled execution times for a job",
    {
      id: z.string().describe("Job UUID"),
      time: z.string().optional().describe("Lookahead period (e.g., '1d', '6h', '30m'). Default '1d'"),
      max: z.number().int().min(1).optional().describe("Maximum number of forecasted times"),
    },
    async ({ id, time, max }) => {
      try {
        const params: Record<string, string> = {};
        if (time) params.time = time;
        if (max) params.max = String(max);
        const result = await client.get(`/job/${encodeURIComponent(id)}/forecast`, params);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );
}
