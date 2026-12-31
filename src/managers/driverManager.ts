import { useDriversStore } from "../stores/driversStore";
import { activeRideOf, useRidesStore } from "../stores/ridesStore";
import type { Coords } from "../types";

/** What a driver may change about themself. */

/** A driver can go offline only between rides. */
export function setDriverOnline(driverId: string, isOnline: boolean): boolean {
  if (!isOnline && activeRideOf(driverId, useRidesStore.getState().rides)) return false;
  useDriversStore.getState().patch(driverId, { isOnline });
  return true;
}

/** Puts the driver's tuk tuk at their real position on the map. */
export function shareDriverLocation(driverId: string, location: Coords) {
  useDriversStore.getState().patch(driverId, { location });
}

/** DEVELOPMENT ONLY: choose which sample driver this phone is. Real sign-in replaces this. */
export function switchDriver(driverId: string) {
  useDriversStore.getState().setCurrentDriver(driverId);
}
