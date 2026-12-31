import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_RIDES } from "../data/seed";
import type { Ride } from "../types";
import { syncAcrossTabs } from "./syncAcrossTabs";

interface RidesState {
  rides: Ride[];
  add: (ride: Ride) => void;
  patch: (rideId: string, changes: Partial<Ride>) => void;
}

/** Every ride, newest first. Rules about what may change live in the ride manager. */
export const useRidesStore = create<RidesState>()(
  persist(
    (set) => ({
      rides: SEED_RIDES,
      add: (ride) => set((s) => ({ rides: [ride, ...s.rides] })),
      patch: (rideId, changes) =>
        set((s) => ({ rides: s.rides.map((r) => (r.id === rideId ? { ...r, ...changes } : r)) }))
    }),
    { name: "island-rides.rides.v1" }
  )
);
syncAcrossTabs(useRidesStore);

export function isActive(ride: Ride): boolean {
  return ride.status !== "completed" && ride.status !== "cancelled";
}

/** The ride a driver is on right now, if any. */
export function activeRideOf(driverId: string, rides: Ride[]): Ride | undefined {
  return rides.find((r) => r.driverId === driverId && isActive(r));
}
