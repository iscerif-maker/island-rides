import { SEED_COUNCIL_SETTINGS } from "../data/councilShare";
import { SEED_FARES } from "../data/fares";
import { MAX_PASSENGERS, SEED_ZONES } from "../data/zones";
import { SEED_DRIVERS, SEED_PLACES, SEED_RIDER, SEED_RIDES } from "../data/seed";
import { useCouncilStore } from "../stores/councilStore";
import { isDriverBlocked } from "./councilManager";
import { useDriversStore } from "../stores/driversStore";
import { useFaresStore } from "../stores/faresStore";
import { useInvitesStore } from "../stores/invitesStore";
import { nextId } from "../stores/nextId";
import { usePlacesStore } from "../stores/placesStore";
import { useReportsStore } from "../stores/reportsStore";
import { useRiderStore } from "../stores/riderStore";
import { activeRideOf, useRidesStore } from "../stores/ridesStore";
import { useZonesStore } from "../stores/zonesStore";
import type { Coords, Ride, RideStop, Zone } from "../types";
import { playRideAlertChime } from "../utils/rideAlert";
import { fareBetween } from "./fareManager";
import { zoneAt } from "./zoneManager";

/**
 * The rules of a ride, in one place: who may do what, and when.
 * Screens call these; the stores only hold the data.
 * There is no payment system: the rider pays the driver the fixed fare directly.
 */

export type QuoteProblem = "pickup_outside" | "dropoff_outside" | "no_price";

export type Quote =
  | { ok: true; pickupZone: Zone; dropoffZone: Zone; fare: number }
  | { ok: false; problem: QuoteProblem };

/** The fixed price for a ride between two pins. */
export function quoteRide(pickup: Coords, dropoff: Coords): Quote {
  const from = zoneAt(pickup);
  if (!from) return { ok: false, problem: "pickup_outside" };
  const to = zoneAt(dropoff);
  if (!to) return { ok: false, problem: "dropoff_outside" };
  const fare = fareBetween(from.id, to.id);
  if (fare === null) return { ok: false, problem: "no_price" };
  return { ok: true, pickupZone: from, dropoffZone: to, fare };
}

export interface RideRequest {
  riderName: string;
  riderPhone: string;
  pickup: Coords;
  dropoff: Coords;
  passengers: number;
  note?: string;
}

export type BookingProblem = QuoteProblem | "passengers";

export class BookingError extends Error {
  constructor(public readonly problem: BookingProblem) {
    super(problem);
  }
}

/** One end of a ride, with the zone's name as it is now. */
function stopIn(zone: Zone, coords: Coords): RideStop {
  return { coords, zoneId: zone.id, zoneName: zone.name };
}

function getRide(rideId: string): Ride {
  const ride = useRidesStore.getState().rides.find((r) => r.id === rideId);
  if (!ride) throw new Error(`Ride ${rideId} not found`);
  return ride;
}

export function bookRide(request: RideRequest): Ride {
  const quote = quoteRide(request.pickup, request.dropoff);
  if (!quote.ok) throw new BookingError(quote.problem);
  if (!Number.isInteger(request.passengers) || request.passengers < 1 || request.passengers > MAX_PASSENGERS) {
    throw new BookingError("passengers");
  }

  const { rides, add } = useRidesStore.getState();
  const ride: Ride = {
    id: nextId("RIDE-", rides.map((r) => r.id), 1000),
    riderName: request.riderName,
    riderPhone: request.riderPhone,
    pickup: stopIn(quote.pickupZone, request.pickup),
    dropoff: stopIn(quote.dropoffZone, request.dropoff),
    passengers: request.passengers,
    note: request.note?.trim() || undefined,
    fare: quote.fare,
    status: "requested",
    createdAt: new Date().toISOString()
  };
  add(ride);
  playRideAlertChime();
  return ride;
}

/** The rider can cancel until the trip itself has started. */
export function cancelRide(rideId: string): boolean {
  const ride = getRide(rideId);
  if (ride.status !== "requested" && ride.status !== "driver_on_the_way") return false;
  useRidesStore.getState().patch(rideId, { status: "cancelled" });
  return true;
}

export function rateRide(rideId: string, stars: number, review?: string): boolean {
  if (getRide(rideId).status !== "completed" || !Number.isInteger(stars) || stars < 1 || stars > 5) return false;
  useRidesStore.getState().patch(rideId, { rating: { stars, review: review?.trim() || undefined } });
  return true;
}

/** First come, first served: the ride goes to the first online, free driver who accepts it. */
export function acceptRide(rideId: string, driverId: string): boolean {
  const driver = useDriversStore.getState().drivers.find((d) => d.id === driverId);
  const { rides, patch } = useRidesStore.getState();
  if (!driver?.isOnline || isDriverBlocked(driverId)) return false;
  if (getRide(rideId).status !== "requested" || activeRideOf(driverId, rides)) return false;
  patch(rideId, { status: "driver_on_the_way", driverId });
  return true;
}

/** The driver gives the ride back before pickup, so another driver can take it. */
export function releaseRide(rideId: string): boolean {
  if (getRide(rideId).status !== "driver_on_the_way") return false;
  useRidesStore.getState().patch(rideId, { status: "requested", driverId: undefined });
  return true;
}

/**
 * The tuk tuk broke down. The ride goes back to the pool for another driver.
 * If the rider was already on board, the new pickup is where the tuk tuk stopped.
 */
export function reportBreakdown(rideId: string): boolean {
  const ride = getRide(rideId);
  if (ride.status !== "driver_on_the_way" && ride.status !== "on_trip") return false;
  const driver = useDriversStore.getState().drivers.find((d) => d.id === ride.driverId);
  const stoppedZone = driver && zoneAt(driver.location);
  const pickup =
    ride.status === "on_trip" && driver && stoppedZone
      ? stopIn(stoppedZone, driver.location)
      : ride.pickup;
  useRidesStore.getState().patch(rideId, { status: "requested", driverId: undefined, hadBreakdown: true, pickup });
  playRideAlertChime();
  return true;
}

export function startTrip(rideId: string): boolean {
  const ride = getRide(rideId);
  if (ride.status !== "driver_on_the_way" || !ride.driverId) return false;
  useRidesStore.getState().patch(rideId, { status: "on_trip" });
  useDriversStore.getState().patch(ride.driverId, { location: ride.pickup.coords });
  return true;
}

/** The rider has arrived and pays the driver the fare directly. */
export function completeRide(rideId: string): boolean {
  const ride = getRide(rideId);
  const driver = useDriversStore.getState().drivers.find((d) => d.id === ride.driverId);
  if (ride.status !== "on_trip" || !driver) return false;
  useRidesStore.getState().patch(rideId, { status: "completed", completedAt: new Date().toISOString() });
  useDriversStore.getState().patch(driver.id, { location: ride.dropoff.coords });
  return true;
}

/** Put back the sample rides, drivers, rider, places, zones and prices. */
export function resetDemoData() {
  useRidesStore.setState({ rides: SEED_RIDES });
  useDriversStore.setState({ drivers: SEED_DRIVERS, currentDriverId: SEED_DRIVERS[0].id });
  useRiderStore.setState({ profile: SEED_RIDER });
  useReportsStore.setState({ reports: [] });
  usePlacesStore.setState({ places: SEED_PLACES });
  useZonesStore.setState({ zones: SEED_ZONES });
  useCouncilStore.setState({ payments: [], settings: SEED_COUNCIL_SETTINGS });
  useFaresStore.setState({ fares: SEED_FARES });
  useInvitesStore.setState({ invites: [] });
}
