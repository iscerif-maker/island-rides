import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_DRIVERS } from "../data/seed";
import type { Driver } from "../types";
import { nextId } from "./nextId";
import { syncAcrossTabs } from "./syncAcrossTabs";

interface DriversState {
  drivers: Driver[];
  /** Which driver the driver screen is signed in as. There are no accounts yet. */
  currentDriverId: string;
  setCurrentDriver: (driverId: string) => void;
  patch: (driverId: string, changes: Partial<Driver>) => void;
  /** Adds a driver and returns their new id. */
  add: (driver: Omit<Driver, "id">) => string;
}

export const useDriversStore = create<DriversState>()(
  persist(
    (set, get) => ({
      add: (driver) => {
        const id = nextId("drv-", get().drivers.map((d) => d.id));
        set((s) => ({ drivers: [...s.drivers, { ...driver, id }] }));
        return id;
      },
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
