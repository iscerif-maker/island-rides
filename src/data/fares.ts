/**
 * The price list, in US dollars: one fixed price inside each zone and one between each pair of zones.
 * Staff change prices in the app (Admin, Fares). These are only the starting prices, and are placeholders.
 */

/** Prices by zone pair. The key is made by `fareKey`, so each pair is stored once. */
export type Fares = Record<string, number>;

const BETWEEN = "|";

/** The one key for a pair of zone ids, whichever way round they are given. */
export function fareKey(a: string, b: string): string {
  return [a, b].sort().join(BETWEEN);
}

/** True when a key from `fareKey` is a price to, from or inside the zone. */
export function fareKeyHasZone(key: string, zoneId: string): boolean {
  return key.split(BETWEEN).includes(zoneId);
}

/** The fixed fare between two zones (or inside one, when both are the same), or `null` when it has no price. */
export function fareIn(fares: Fares, pickupZoneId: string, dropoffZoneId: string): number | null {
  return fares[fareKey(pickupZoneId, dropoffZoneId)] ?? null;
}

const STARTING_PRICES: [string, string, number][] = [
  ["koh_touch", "koh_touch", 3],
  ["long_set", "long_set", 3],
  ["coconut_beach", "coconut_beach", 3],
  ["sok_san", "sok_san", 4],
  ["prek_svay", "prek_svay", 3],
  ["koh_touch", "long_set", 5],
  ["koh_touch", "coconut_beach", 9],
  ["koh_touch", "sok_san", 13],
  ["koh_touch", "prek_svay", 18],
  ["long_set", "coconut_beach", 8],
  ["long_set", "sok_san", 14],
  ["long_set", "prek_svay", 17],
  ["coconut_beach", "sok_san", 15],
  ["coconut_beach", "prek_svay", 16],
  ["sok_san", "prek_svay", 9]
];

export const SEED_FARES: Fares = Object.fromEntries(STARTING_PRICES.map(([a, b, price]) => [fareKey(a, b), price]));
