import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod/v4";
import { irailFetch } from "../client.js";
import { isoToDDMMYY, isoTimeToHHMM, formatConnection } from "../utils/format.js";
import type { IrailConnectionsResponse } from "../utils/types.js";

export function registerSearchConnections(server: McpServer) {
  server.registerTool("search_connections", {
    title: "Search Connections",
    description:
      "Find train routes between two Belgian stations. Returns departure/arrival times, platforms, delays, transfers, and occupancy.",
    inputSchema: z.object({
      from: z
        .string()
        .describe("Departure station name or ID (e.g. 'Antwerpen-Berchem' or 'BE.NMBS.008821121')"),
      to: z
        .string()
        .describe("Arrival station name or ID"),
      date: z
        .string()
        .optional()
        .describe("Travel date in YYYY-MM-DD format (default: today)"),
      time: z
        .string()
        .optional()
        .describe("Travel time in HH:MM format (default: now)"),
      timesel: z
        .enum(["departure", "arrival"])
        .optional()
        .describe("Search by departure or arrival time (default: departure)"),
      transport_type: z
        .enum(["automatic", "trains", "nointernationaltrains", "all"])
        .optional()
        .describe("Filter transport types (default: automatic)"),
      lang: z
        .enum(["en", "nl", "fr", "de"])
        .optional()
        .describe("Language for station names and text (default: en)"),
      results: z
        .number()
        .min(1)
        .max(12)
        .optional()
        .describe("Number of results hint (default: 6, not guaranteed)"),
    }),
  }, async ({ from, to, date, time, timesel, transport_type, lang, results }) => {
    try {
      const params: Record<string, string> = {
        from,
        to,
        lang: lang || "en",
      };

      if (date) params.date = isoToDDMMYY(date);
      if (time) params.time = isoTimeToHHMM(time);
      if (timesel) params.timesel = timesel;
      if (transport_type) params.typeOfTransport = transport_type;
      if (results) params.results = results.toString();

      const data = await irailFetch<IrailConnectionsResponse>(
        "/connections/",
        params
      );

      const formatted = data.connection.map(formatConnection);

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
            text: `Error searching connections: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  });
}
