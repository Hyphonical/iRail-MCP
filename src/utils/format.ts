import type {
  IrailConnection,
  IrailDeparture,
  IrailArrival,
} from "./types.js";

export function unixToISO(timestamp: string | number): string {
  const ts =
    typeof timestamp === "string" ? parseInt(timestamp, 10) : timestamp;
  const date = new Date(ts * 1000);
  return date.toLocaleString("sv-SE", { timeZone: "Europe/Brussels" }).replace(" ", "T") + "+02:00";
}

export function formatDuration(seconds: string | number): string {
  const s =
    typeof seconds === "string" ? parseInt(seconds, 10) : seconds;
  if (s < 60) return `${s}s`;
  const hours = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${mins.toString().padStart(2, "0")}min`;
  }
  return `${mins} min`;
}

export function formatDelay(delaySeconds: string | number): string {
  const d =
    typeof delaySeconds === "string"
      ? parseInt(delaySeconds, 10)
      : delaySeconds;
  if (d === 0) return "on time";
  const mins = Math.floor(d / 60);
  return `+${mins} min`;
}

export function parseTrainId(vehicle: string): string {
  if (vehicle.startsWith("BE.NMBS.")) {
    vehicle = vehicle.slice(8);
  }
  return vehicle;
}

export function parseNumericString(value: string | number): number {
  if (typeof value === "number") return value;
  return parseInt(value, 10);
}

export function isoToDDMMYY(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  return `${day}${month}${year.slice(2)}`;
}

export function isoTimeToHHMM(isoTime: string): string {
  return isoTime.replace(":", "");
}

export function formatPlatform(
  platform: string,
  normal: string
): string {
  if (normal === "0") {
    return `${platform} (changed)`;
  }
  return platform;
}

export function formatOccupancy(
  occupancy: { "@id": string; name: string } | undefined
): string {
  if (!occupancy) return "unknown";
  return occupancy.name;
}

export function formatDeparture(dep: IrailDeparture): object {
  return {
    train: dep.vehicleinfo?.shortname || parseTrainId(dep.vehicle),
    direction: dep.direction?.name || dep.station,
    time: unixToISO(dep.time),
    delay: formatDelay(dep.delay),
    platform: formatPlatform(dep.platform, dep.platforminfo?.normal),
    canceled: dep.canceled === "1",
    left: dep.left === "1",
    occupancy: formatOccupancy(dep.occupancy),
  };
}

export function formatArrival(arr: IrailArrival): object {
  return {
    train: arr.vehicleinfo?.shortname || parseTrainId(arr.vehicle),
    origin: arr.station,
    time: unixToISO(arr.time),
    delay: formatDelay(arr.delay),
    platform: formatPlatform(arr.platform, arr.platforminfo?.normal),
    canceled: arr.canceled === "1",
    arrived: arr.arrived === "1",
    occupancy: formatOccupancy(arr.occupancy),
  };
}

export function formatConnection(conn: IrailConnection): object {
  const result: Record<string, unknown> = {
    departure: {
      station: conn.departure.stationinfo?.name || conn.departure.station,
      time: unixToISO(conn.departure.time),
      delay: formatDelay(conn.departure.delay),
      platform: formatPlatform(
        conn.departure.platform,
        conn.departure.platforminfo?.normal
      ),
      train:
        conn.departure.vehicleinfo?.shortname ||
        parseTrainId(conn.departure.vehicle),
      direction: conn.departure.direction?.name,
      canceled: conn.departure.canceled === "1",
      occupancy: formatOccupancy(conn.departure.occupancy),
    },
    arrival: {
      station: conn.arrival.stationinfo?.name || conn.arrival.station,
      time: unixToISO(conn.arrival.time),
      delay: formatDelay(conn.arrival.delay),
      platform: formatPlatform(
        conn.arrival.platform,
        conn.arrival.platforminfo?.normal
      ),
      canceled: conn.arrival.canceled === "1",
    },
    duration: formatDuration(conn.duration),
  };

  if (conn.vias && parseInt(conn.vias.number, 10) > 0) {
    result.transfers = conn.vias.via.map((via) => ({
      station: via.stationinfo?.name || via.station,
      arrivalTime: unixToISO(via.arrival.time),
      departureTime: unixToISO(via.departure.time),
      transferTime: formatDuration(via.timeBetween),
      platform: via.departure.platform,
      direction: via.direction?.name,
    }));
  }

  if (conn.alerts && parseInt(conn.alerts.number, 10) > 0) {
    result.alerts = conn.alerts.alert.map((a) => ({
      header: a.header,
      lead: a.lead,
      link: a.link,
    }));
  }

  return result;
}
