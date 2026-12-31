import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_ZONES } from "../data/zones";
import type { Zone } from "../types";
import { nextId } from "./nextId";
import { syncAcrossTabs } from "./syncAcrossTabs";

interface ZonesState {
  zones: Zone[];
  add: (zone: Omit<Zone, "id">) => void;
  change: (zoneId: string, changes: Omit<Zone, "id">) => void;
  remove: (zoneId: string) => void;
}

/** The village zones staff keep. The rules for changing them are in the zone manager. */
export const useZonesStore = create<ZonesState>()(
  persist(
    (set) => ({
      zones: SEED_ZONES,
      add: (zone) => set((s) => ({ zones: [...s.zones, { ...zone, id: nextId("zone-", s.zones.map((z) => z.id)) }] })),
      change: (zoneId, changes) =>
        set((s) => ({ zones: s.zones.map((z) => (z.id === zoneId ? { ...changes, id: zoneId } : z)) })),
      remove: (zoneId) => set((s) => ({ zones: s.zones.filter((z) => z.id !== zoneId) }))
    }),
    { name: "island-rides.zones.v1" }
  )
);
syncAcrossTabs(useZonesStore);
