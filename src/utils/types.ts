export interface IrailStation {
  "@id": string;
  id: string;
  name: string;
  locationX: string;
  locationY: string;
  standardname: string;
}

export interface IrailVehicleInfo {
  name: string;
  shortname: string;
  number: string;
  type: string;
  locationX: string;
  locationY: string;
  "@id": string;
}

export interface IrailOccupancy {
  "@id": string;
  name: "low" | "medium" | "high" | "unknown";
}

export interface IrailPlatform {
  name: string;
  normal: string;
}

export interface IrailAlert {
  id: string;
  header?: string;
  lead?: string;
  link?: string;
  startTime?: string;
  endTime?: string;
}

export interface IrailDeparture {
  id: string;
  station: string;
  stationinfo: IrailStation;
  time: string;
  delay: string;
  canceled: string;
  left: string;
  vehicle: string;
  vehicleinfo: IrailVehicleInfo;
  platform: string;
  platforminfo: IrailPlatform;
  occupancy: IrailOccupancy;
  departureConnection: string;
  direction?: { name: string };
  walking?: string;
  stops?: { number: string; stop: IrailStop[] };
  alerts?: { number: string; alert: IrailAlert[] };
}

export interface IrailArrival {
  id: string;
  station: string;
  stationinfo: IrailStation;
  time: string;
  delay: string;
  canceled: string;
  arrived: string;
  vehicle: string;
  vehicleinfo: IrailVehicleInfo;
  platform: string;
  platforminfo: IrailPlatform;
  occupancy: IrailOccupancy;
  walking?: string;
  direction?: { name: string };
}

export interface IrailVia {
  id: string;
  arrival: IrailArrival;
  departure: IrailDeparture;
  timeBetween: string;
  station: string;
  stationinfo: IrailStation;
  vehicle?: string;
  direction?: { name: string };
}

export interface IrailConnection {
  id: string;
  departure: IrailDeparture;
  arrival: IrailArrival;
  duration: string;
  occupancy?: IrailOccupancy;
  vias?: { number: string; via: IrailVia[] };
  remarks: { number: string; remark: unknown[] };
  alerts: { number: string; alert: IrailAlert[] };
}

export interface IrailLiveboard {
  version: string;
  timestamp: string;
  station: string;
  stationinfo: IrailStation;
  departures: { number: string; departure: IrailDeparture[] };
  arrivals?: { number: string; arrival: IrailArrival[] };
}

export interface IrailConnectionsResponse {
  version: string;
  timestamp: string;
  connection: IrailConnection[];
}

export interface IrailVehicleResponse {
  version: string;
  timestamp: string;
  vehicle: string;
  vehicleinfo: IrailVehicleInfo;
  stops: { number: string; stop: IrailStop[] };
}

export interface IrailStop {
  id: string;
  station: string;
  stationinfo: IrailStation;
  time: string;
  delay: string;
  platform: string;
  platforminfo: IrailPlatform;
  arrivalDelay: string;
  departureDelay: string;
  arrivalCanceled: string;
  departureCanceled: string;
  left: string;
  arrived: string;
  isExtraStop: string;
  scheduledArrivalTime: string;
  scheduledDepartureTime: string;
  occupancy: IrailOccupancy;
}

export interface IrailDisturbance {
  id: string;
  title: string;
  description: string;
  type: "planned" | "disturbance";
  link: string;
  timestamp: string;
  richtext: string;
  descriptionLinks: { number: string; descriptionLink: string | string[] };
  attachment?: string;
}

export interface IrailStationsResponse {
  version: string;
  timestamp: string;
  station: IrailStation[];
}
