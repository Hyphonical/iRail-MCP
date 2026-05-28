import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod/v4";
import { irailFetch } from "../client.js";
import { unixToISO } from "../utils/format.js";
import type { IrailDisturbance } from "../utils/types.js";

export function registerGetDisturbances(server: McpServer) {
  server.registerTool("get_disturbances", {
    title: "Get Disturbances",
    description:
      "Check for current disruptions and planned track works across the Belgian railway network. Returns both unplanned disturbances and scheduled maintenance.",
    inputSchema: z.object({
      lang: z
        .enum(["en", "nl", "fr", "de"])
        .optional()
        .describe("Language (default: en)"),
      line_break: z
        .string()
        .optional()
        .describe("Character to use for line breaks in descriptions (e.g. '\\n'). Default: empty string (removes line breaks)."),
    }),
  }, async ({ lang, line_break }) => {
    try {
      const params: Record<string, string> = {
        lang: lang || "en",
      };
      if (line_break) params.lineBreakCharacter = line_break;

      const data = await irailFetch<{ disturbance: IrailDisturbance[] }>(
        "/disturbances/",
        params
      );

      const disturbances = data.disturbance || [];

      if (disturbances.length === 0) {
        return {
          content: [
            {
              type: "text" as const,
              text: "No current disruptions or planned track works.",
            },
          ],
        };
      }

      const formatted = disturbances.map((d) => ({
        title: d.title,
        type: d.type,
        description: d.description,
        link: d.link || undefined,
        timestamp: d.timestamp ? unixToISO(d.timestamp) : undefined,
        attachment: d.attachment || undefined,
      }));

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(formatted, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error getting disturbances: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  });
}
