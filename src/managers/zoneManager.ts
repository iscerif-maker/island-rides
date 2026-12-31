import { ZONE_RADIUS_LIMITS, zoneIn } from "../data/zones";
import { useFaresStore } from "../stores/faresStore";
import { useZonesStore } from "../stores/zonesStore";
import type { Coords, Zone } from "../types";

/** The rules for the village zones. */

export type ZoneProblem = "point" | "name" | "name_taken" | "radius";

/** The zone a pin falls in now, or `null` when it is outside every zone. */
export function zoneAt(coords: Coords): Zone | null {
  return zoneIn(useZonesStore.getState().zones, coords);
}

/**
 * Saves a zone from a name, a centre tapped on the map and a radius. With `zoneId` it changes
 * that zone; without, it adds a new one. Returns what is wrong, or `null` when saved.
 */
export function saveZone(
  draft: { name: string; centre: Coords | undefined; radiusMetres: number },
  zoneId?: string
): ZoneProblem | null {
  const { zones, add, change } = useZonesStore.getState();
  const name = draft.name.trim();
  if (!draft.centre) return "point";
  if (!name) return "name";
  if (zones.some((z) => z.id !== zoneId && z.name.toLocaleLowerCase() === name.toLocaleLowerCase())) return "name_taken";
  if (
    !Number.isFinite(draft.radiusMetres) ||
    draft.radiusMetres < ZONE_RADIUS_LIMITS.min ||
    draft.radiusMetres > ZONE_RADIUS_LIMITS.max
  ) {
    return "radius";
  }

  const zone = { name, centre: draft.centre, radiusMetres: Math.round(draft.radiusMetres) };
  if (zoneId) change(zoneId, zone);
  else add(zone);
  return null;
}

/** Removes a zone and its prices. Rides already booked keep the zone's name and their fare. */
export function removeZone(zoneId: string) {
  useZonesStore.getState().remove(zoneId);
  useFaresStore.getState().removeZone(zoneId);
}
