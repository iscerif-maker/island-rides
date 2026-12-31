import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_PLACES } from "../data/seed";
import type { Place } from "../types";
import { syncAcrossTabs } from "./syncAcrossTabs";

interface PlacesState {
  places: Place[];
  add: (place: Omit<Place, "id">) => void;
  remove: (placeId: string) => void;
}

/** The businesses and landmarks riders can search for. Rules for adding one are in the place manager. */
export const usePlacesStore = create<PlacesState>()(
  persist(
    (set) => ({
      places: SEED_PLACES,
      add: (place) => set((s) => ({ places: [...s.places, { ...place, id: crypto.randomUUID() }] })),
      remove: (placeId) => set((s) => ({ places: s.places.filter((p) => p.id !== placeId) }))
    }),
    { name: "island-rides.places.v1" }
  )
);
syncAcrossTabs(usePlacesStore);
