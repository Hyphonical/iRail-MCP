import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod/v4";
import { irailFetch } from "../client.js";
import { isoToDDMMYY, isoTimeToHHMM, formatDeparture, formatArrival } from "../utils/format.js";
import type { IrailLiveboard } from "../utils/types.js";

export function registerGetLiveboard(server: McpServer) {
  server.registerTool("get_liveboard", {
    title: "Get Liveboard",
    description:
      "Show real-time departures or arrivals at a Belgian railway station. Use for 'what's leaving now' or 'what's arriving' queries.",
    inputSchema: z.object({
      station: z
        .string()
        .describe("Station name (e.g. 'Antwerpen-Berchem')"),
      station_id: z
        .string()
        .optional()
        .describe("Alternative: station ID like 'BE.NMBS.008821121'. Takes precedence over station name."),
      arrdep: z
        .enum(["departure", "arrival"])
        .optional()
        .describe("Show departures or arrivals (default: departure)"),
      date: z
        .string()
        .optional()
        .describe("Date in YYYY-MM-DD format (default: today)"),
      time: z
        .string()
        .optional()
        .describe("Time in HH:MM format (default: now)"),
      alerts: z
        .boolean()
        .optional()
        .describe("Include train-level alerts (default: true)"),
      lang: z
        .enum(["en", "nl", "fr", "de"])
        .optional()
        .describe("Language (default: en)"),
    }),
  }, async ({ station, station_id, arrdep, date, time, alerts, lang }) => {
    try {
      const params: Record<string, string> = {
        lang: lang || "en",
      };

      if (station_id) {
        params.id = station_id;
      } else {
        params.station = station;
      }

      if (date) params.date = isoToDDMMYY(date);
      if (time) params.time = isoTimeToHHMM(time);
      if (arrdep) params.arrdep = arrdep;
      if (alerts !== undefined) params.alerts = alerts ? "1" : "0";

      const data = await irailFetch<IrailLiveboard>("/liveboard/", params);

      const isDeparture = arrdep !== "arrival";
      const items = isDeparture
        ? data.departures?.departure || []
        : data.arrivals?.arrival || [];

      const formatted = {
        station: data.stationinfo?.name || data.station,
        type: isDeparture ? "departures" : "arrivals",
        timestamp: new Date(parseInt(data.timestamp, 10) * 1000).toISOString(),
        entries: isDeparture
          ? (data.departures?.departure || []).map(formatDeparture)
          : (data.arrivals?.arrival || []).map(formatArrival),
      };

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
            text: `Error getting liveboard: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  });
}
