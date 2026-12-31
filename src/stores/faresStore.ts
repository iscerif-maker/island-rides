import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type Fares, SEED_FARES, fareKeyHasZone } from "../data/fares";
import { syncAcrossTabs } from "./syncAcrossTabs";

interface FaresState {
  fares: Fares;
  /** Sets the price under a key from `fareKey`; `null` removes it. */
  set: (key: string, price: number | null) => void;
  /** Removes every price to, from or inside a zone. */
  removeZone: (zoneId: string) => void;
}

/** The price list staff keep. The rules for changing it are in the fare manager. */
export const useFaresStore = create<FaresState>()(
  persist(
    (set) => ({
      fares: SEED_FARES,
      set: (key, price) =>
        set((s) => {
          const { [key]: _removed, ...others } = s.fares;
          return { fares: price === null ? others : { ...others, [key]: price } };
        }),
      removeZone: (zoneId) =>
        set((s) => ({
          fares: Object.fromEntries(Object.entries(s.fares).filter(([key]) => !fareKeyHasZone(key, zoneId)))
        }))
    }),
    { name: "island-rides.fares.v1" }
  )
);
syncAcrossTabs(useFaresStore);
