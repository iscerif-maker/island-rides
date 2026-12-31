import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_DRIVERS } from "../data/seed";
import type { Driver } from "../types";
import { syncAcrossTabs } from "./syncAcrossTabs";

interface DriversState {
  drivers: Driver[];
  /** Which driver the driver screen is signed in as. There are no accounts yet. */
  currentDriverId: string;
  setCurrentDriver: (driverId: string) => void;
  patch: (driverId: string, changes: Partial<Driver>) => void;
}

export const useDriversStore = create<DriversState>()(
  persist(
    (set) => ({
      drivers: SEED_DRIVERS,
      currentDriverId: SEED_DRIVERS[0].id,
      setCurrentDriver: (currentDriverId) => set({ currentDriverId }),
      patch: (driverId, changes) =>
        set((s) => ({ drivers: s.drivers.map((d) => (d.id === driverId ? { ...d, ...changes } : d)) }))
    }),
    { name: "island-rides.drivers.v1" }
  )
);
syncAcrossTabs(useDriversStore);
