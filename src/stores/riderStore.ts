import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_RIDER } from "../data/seed";
import type { RiderProfile } from "../types";

interface RiderState {
  profile: RiderProfile;
  setDetails: (details: RiderProfile) => void;
}

/** The rider using this phone: their name and phone. */
export const useRiderStore = create<RiderState>()(
  persist(
    (set) => ({
      profile: SEED_RIDER,
      setDetails: (profile) => set({ profile })
    }),
    { name: "island-rides.rider.v1" }
  )
);
