import { irailFetch } from "./client.js";
import type { IrailStation, IrailStationsResponse } from "./utils/types.js";

export interface Station {
  id: string;
  name: string;
  standardname: string;
  locationX: number;
  locationY: number;
}

let cachedStations: Station[] | null = null;

export async function getStations(): Promise<Station[]> {
  if (cachedStations) {
    return cachedStations;
  }

  const data = await irailFetch<IrailStationsResponse>("/stations/", {});

  cachedStations = data.station.map((s) => ({
    id: s.id,
    name: s.name,
    standardname: s.standardname,
    locationX: parseFloat(s.locationX),
    locationY: parseFloat(s.locationY),
  }));

  return cachedStations;
}

export async function searchStations(
  query: string,
  limit: number = 10
): Promise<Station[]> {
  const stations = await getStations();
  const q = query.toLowerCase();

  return stations
    .filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.standardname.toLowerCase().includes(q)
    )
    .slice(0, limit);
}

export async function resolveStationId(
  nameOrId: string
): Promise<string> {
  if (nameOrId.startsWith("BE.NMBS.")) {
    return nameOrId;
  }

  const stations = await getStations();
  const q = nameOrId.toLowerCase();

  const exact = stations.find(
    (s) =>
      s.standardname.toLowerCase() === q ||
      s.name.toLowerCase() === q
  );
  if (exact) return exact.id;

  const partial = stations.find(
    (s) =>
      s.standardname.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q)
  );
  if (partial) return partial.id;

  return nameOrId;
}
