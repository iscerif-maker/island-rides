import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_PLACES } from "../data/seed";
import type { Place } from "../types";
import { nextId } from "./nextId";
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
      add: (place) =>
        set((s) => ({ places: [...s.places, { ...place, id: nextId("place-", s.places.map((p) => p.id)) }] })),
      remove: (placeId) => set((s) => ({ places: s.places.filter((p) => p.id !== placeId) }))
    }),
    {
      name: "island-rides.places.v1",
      version: 1,
      // Places saved before they had a kind keep everything else and become plain places.
      migrate: (saved) => {
        const { places } = saved as { places: (Omit<Place, "kind"> & Partial<Pick<Place, "kind">>)[] };
        return { places: places.map((place) => ({ ...place, kind: place.kind ?? "place" })) };
      }
    }
  )
);
syncAcrossTabs(usePlacesStore);
