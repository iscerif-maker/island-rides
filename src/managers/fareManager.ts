import { fareIn, fareKey } from "../data/fares";
import { toCents } from "../data/money";
import { useFaresStore } from "../stores/faresStore";

/** The rules for the price list. */

/** The fixed fare between two zones (or inside one), or `null` when staff have set no price. */
export function fareBetween(pickupZoneId: string, dropoffZoneId: string): number | null {
  return fareIn(useFaresStore.getState().fares, pickupZoneId, dropoffZoneId);
}

/**
 * Sets the one price for a pair of zones, the same in both directions; give the same zone twice
 * for rides inside it. `null` removes the price, and rides between those zones cannot be booked.
 * Returns false, changing nothing, when the price is not an amount of money.
 */
export function setFare(a: string, b: string, price: number | null): boolean {
  if (price !== null && (!Number.isFinite(price) || price < 0)) return false;
  useFaresStore.getState().set(fareKey(a, b), price === null ? null : toCents(price));
  return true;
}
