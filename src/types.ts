/** Who is using the app. Each role has its own pages. */
export type Role = "rider" | "driver" | "admin";

/** A real point on the map. */
export interface Coords {
  lat: number;
  lng: number;
}

/** A village zone: every pin within the radius of its centre is in it. Admins keep the list. */
export interface Zone {
  id: string;
  name: string;
  centre: Coords;
  radiusMetres: number;
}

/**
 * One end of a ride: the pin and the village zone it fell in when the ride was booked.
 * The zone's name is kept with the ride, so it still reads right after staff rename or remove the zone.
 */
export interface RideStop {
  coords: Coords;
  zoneId: string;
  zoneName: string;
}

/** The kinds of place. Each kind is its own layer on the map, which can be shown or hidden. */
export const PLACE_KINDS = ["place", "attraction", "restaurant", "bar"] as const;
export type PlaceKind = (typeof PLACE_KINDS)[number];

/** A business or landmark riders can search for by name. Admins keep the list. */
export interface Place {
  id: string;
  name: string;
  coords: Coords;
  kind: PlaceKind;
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
  /** The Google account the driver joined with, when their invitation named one. */
  email?: string;
}

/**
 * A one-time invitation for a new driver. Staff send its link; nobody becomes a driver without one.
 * The link holds the token, so whoever has the link has the invitation until it is used, cancelled or expires.
 */
export interface DriverInvite {
  /** The secret in the link: 32 random bytes, written as text. */
  token: string;
  /** The driver's name, as staff typed it. */
  name: string;
  /** When set, only the person signed in with this Google account may use the invitation. */
  email?: string;
  /** ISO times. */
  createdAt: string;
  expiresAt: string;
  /** The driver it became, once used. An invitation works once. */
  usedByDriverId?: string;
}

/** A problem a rider or driver reports about a ride. Staff deal with it by hand. */
export interface Report {
  id: string;
  rideId: string;
  by: "rider" | "driver";
  text: string;
  /** ISO time. */
  createdAt: string;
  /** True once staff have dealt with it. */
  archived: boolean;
}

export type Currency = "USD" | "KHR";

/**
 * A driver's payment of the council's share. The details are read from a screenshot of their
 * bank app on the driver's own phone; the picture itself is never kept.
 */
export interface CouncilPayment {
  id: string;
  driverId: string;
  /** The amount as paid, in `currency`. */
  amount: number;
  currency: Currency;
  /** The same amount in US dollars, at the rate in the settings when it was sent. */
  amountUsd: number;
  /** The bank's reference number, when the screenshot shows one. */
  reference?: string;
  /** The date as written on the screenshot, when it shows one. */
  dateOnReceipt?: string;
  /** ISO time the driver sent it. */
  sentAt: string;
  /** Staff confirm or reject each payment by eye. A rejected payment does not count. */
  status: "sent" | "confirmed" | "rejected";
}

export interface CouncilSettings {
  /** The council's share of every fare, in percent. */
  sharePercent: number;
  /** How many riel count as one US dollar. */
  khrPerUsd: number;
  /** The council's KHQR picture as a data URL. None until staff add it. */
  khqrImage?: string;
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
  /** ISO time the ride was finished. The council's share of its fare is due from this day. */
  completedAt?: string;
}
