import { SEED_ZONES } from "../data/zones";
import type { Zone } from "../types";

/** One of the starting zones, by id. */
export function seedZone(id: string): Zone {
  const zone = SEED_ZONES.find((z) => z.id === id);
  if (!zone) throw new Error(`Unknown starting zone: ${id}`);
  return zone;
}

/** What the browser has saved under a store's name, as a page reload would read it. */
export function saved(key: string) {
  return JSON.parse(localStorage.getItem(key) ?? "null").state;
}
