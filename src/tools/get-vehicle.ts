import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod/v4";
import { irailFetch } from "../client.js";
import { unixToISO, formatDelay, formatPlatform, formatOccupancy, parseTrainId, isoToDDMMYY } from "../utils/format.js";
import type { IrailVehicleResponse } from "../utils/types.js";

function normalizeVehicleId(input: string): string {
  let id = input.trim().replace(/\s+/g, "");
  if (!id.startsWith("BE.NMBS.")) {
    id = "BE.NMBS." + id.toUpperCase();
  }
  return id;
}

export function registerGetVehicle(server: McpServer) {
  server.registerTool("get_vehicle", {
    title: "Get Vehicle",
    description:
      "Track a specific Belgian train. Shows all stops on its route with real-time status, delays, and platforms. Use for 'where is my train' or 'is train IC 2611 on time' queries.",
    inputSchema: z.object({
      vehicle_id: z
        .string()
        .describe("Train ID (e.g. 'IC1832', 'IC 1832', or 'BE.NMBS.IC1832')"),
      date: z
        .string()
        .optional()
        .describe("Date in YYYY-MM-DD format (default: today)"),
      lang: z
        .enum(["en", "nl", "fr", "de"])
        .optional()
        .describe("Language (default: en)"),
    }),
  }, async ({ vehicle_id, date, lang }) => {
    try {
      const normalizedId = normalizeVehicleId(vehicle_id);

      const params: Record<string, string> = {
        id: normalizedId,
        lang: lang || "en",
      };
      if (date) params.date = isoToDDMMYY(date);

      const data = await irailFetch<IrailVehicleResponse>("/vehicle/", params);

      const formatted = {
        train: data.vehicleinfo?.shortname || parseTrainId(data.vehicle),
        vehicleId: data.vehicleinfo?.name || data.vehicle,
        stops: (data.stops?.stop || []).map((stop) => ({
          station: stop.stationinfo?.name || stop.station,
          scheduledArrival: stop.scheduledArrivalTime !== "0"
            ? unixToISO(stop.scheduledArrivalTime)
            : null,
          scheduledDeparture: stop.scheduledDepartureTime !== "0"
            ? unixToISO(stop.scheduledDepartureTime)
            : null,
          arrivalDelay: formatDelay(stop.arrivalDelay),
          departureDelay: formatDepartureDelay(stop.departureDelay),
          platform: formatPlatform(stop.platform, stop.platforminfo?.normal),
          canceled: {
            arrival: stop.arrivalCanceled === "1",
            departure: stop.departureCanceled === "1",
          },
          status: stop.arrived === "1"
            ? "arrived"
            : stop.left === "1"
              ? "passed"
              : "upcoming",
          occupancy: formatOccupancy(stop.occupancy),
        })),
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
            text: `Error getting vehicle: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  });
}

function formatDepartureDelay(delaySeconds: string): string {
  const d = parseInt(delaySeconds, 10);
  if (d === 0) return "on time";
  const mins = Math.floor(d / 60);
  return `+${mins} min`;
}
