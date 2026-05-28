import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod/v4";
import { irailFetch } from "../client.js";

export function registerGetComposition(server: McpServer) {
  server.registerTool("get_composition", {
    title: "Get Composition",
    description:
      "Get the carriage layout of a specific Belgian train. Shows carriages and locomotives with their properties. This is an experimental endpoint — data may be incomplete or unavailable for some trains.",
    inputSchema: z.object({
      vehicle_id: z
        .string()
        .describe("Train ID (e.g. 'S51507' or 'BE.NMBS.S51507')"),
      lang: z
        .enum(["en", "nl", "fr", "de"])
        .optional()
        .describe("Language (default: en)"),
      data: z
        .enum(["", "all"])
        .optional()
        .describe("Data filter: '' for curated fields (default), 'all' for raw unfiltered data"),
    }),
  }, async ({ vehicle_id, lang, data }) => {
    try {
      let id = vehicle_id.trim();
      if (!id.startsWith("BE.NMBS.")) {
        id = "BE.NMBS." + id.toUpperCase();
      }

      const params: Record<string, string> = {
        id,
        lang: lang || "en",
      };
      if (data !== undefined) params.data = data;

      const response = await irailFetch<Record<string, unknown>>(
        "/composition/",
        params
      );

      if (!response || Object.keys(response).length === 0) {
        return {
          content: [
            {
              type: "text" as const,
              text: `No composition data available for train ${vehicle_id}. This endpoint is experimental and data may not be available for all trains.`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(response, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error getting composition: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  });
}
