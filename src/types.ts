import type { ZoneId } from "./data/zones";

/** A real point on the map. */
/** Who is using the app. Each role has its own pages. */
export type Role = "rider" | "driver" | "admin";

export interface Coords {
  lat: number;
  lng: number;
}

/** One end of a ride: the pin and the village zone it falls in. */
export interface RideStop {
  coords: Coords;
  zoneId: ZoneId;
}

/** A business or landmark riders can search for by name. Admins keep the list. */
export interface Place {
  id: string;
  name: string;
  coords: Coords;
}

export interface RiderProfile {
  name: string;
  phone: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  isOnline: boolean;
  location: Coords;
  ridesToday: number;
  /** Fares the driver was paid directly by riders today. */
  earnedToday: number;
}

export type RideStatus = "requested" | "driver_on_the_way" | "on_trip" | "completed" | "cancelled";

export interface Ride {
  id: string;
  riderName: string;
  riderPhone: string;
  pickup: RideStop;
  dropoff: RideStop;
  passengers: number;
  /** What the rider wants the driver to know, such as where exactly to find them. */
  note?: string;
  /** The fixed price, which the rider pays the driver directly. */
  fare: number;
  status: RideStatus;
  driverId?: string;
  /** True once a tuk tuk on this ride broke down and the ride went back to the pool. */
  hadBreakdown?: boolean;
  rating?: { stars: number; review?: string };
  /** ISO time the ride was booked. */
  createdAt: string;
}
