import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod/v4";
import { searchStations } from "../cache.js";

export function registerSearchStations(server: McpServer) {
  server.registerTool("search_stations", {
    title: "Search Stations",
    description:
      "Look up Belgian railway stations by name. Returns station IDs, names, and coordinates. Use this to find the correct station name or ID for other tools.",
    inputSchema: z.object({
      query: z
        .string()
        .describe("Partial station name to search for (e.g. 'Antwerp', 'Bruxelles', 'Mechelen')"),
      lang: z
        .enum(["en", "nl", "fr", "de"])
        .optional()
        .describe("Language for station names (default: en)"),
    }),
  }, async ({ query }) => {
    try {
      const results = await searchStations(query);

      if (results.length === 0) {
        return {
          content: [
            {
              type: "text" as const,
              text: `No stations found matching "${query}". Try a different spelling or a shorter search term.`,
            },
          ],
          isError: false,
        };
      }

      const formatted = results.map((s) => ({
        id: s.id,
        name: s.name,
        standardname: s.standardname,
        latitude: s.locationY,
        longitude: s.locationX,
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
            text: `Error searching stations: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  });
}
