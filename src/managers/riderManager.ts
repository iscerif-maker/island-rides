import { useRiderStore } from "../stores/riderStore";
import type { RiderProfile } from "../types";

/** Saves the name and phone a rider books with. */
export function saveRiderDetails(profile: RiderProfile) {
  useRiderStore.getState().setDetails(profile);
}
