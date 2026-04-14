import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { RundeckClient } from "../client/rundeck-client.js";
import { successResponse, errorResponse } from "../utils/response.js";

export function registerKeyStorageTools(server: McpServer, client: RundeckClient) {
  server.tool(
    "rundeck_list_keys",
    "List keys and directories at a path in the key storage. Use to browse the key tree.",
    {
      path: z.string().optional().describe("Storage path (e.g., 'keys/myapp'). Empty for root."),
    },
    async ({ path }) => {
      try {
        const storagePath = path ? `/storage/keys/${path}` : "/storage/keys";
        const result = await client.get(storagePath);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_get_key_metadata",
    "Get metadata for a stored key (type, name, path). Does NOT return the secret value.",
    {
      path: z.string().describe("Full key path (e.g., 'keys/myapp/password')"),
    },
    async ({ path }) => {
      try {
        const result = await client.get(`/storage/keys/${path}`);
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_create_key",
    "Store a new key (password, public key, or private key) in the key storage",
    {
      path: z.string().describe("Storage path for the key (e.g., 'keys/myapp/db-password')"),
      type: z.enum(["password", "publicKey", "privateKey"]).describe("Type of key to store"),
      value: z.string().describe("The key/password value to store"),
    },
    async ({ path, type, value }) => {
      try {
        const contentType =
          type === "password" ? "application/x-rundeck-data-password" :
          type === "publicKey" ? "application/pgp-keys" :
          "application/octet-stream";

        const result = await client.postRaw(
          `/storage/keys/${path}`,
          value,
          contentType
        );
        return successResponse(result);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );

  server.tool(
    "rundeck_delete_key",
    "Delete a key from the key storage. This cannot be undone.",
    {
      path: z.string().describe("Full key path to delete"),
    },
    async ({ path }) => {
      try {
        await client.delete(`/storage/keys/${path}`);
        return successResponse(`Key '${path}' deleted successfully`);
      } catch (error) {
        return errorResponse(error);
      }
    }
  );
}
