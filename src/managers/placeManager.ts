import { usePlacesStore } from "../stores/placesStore";
import type { Coords, Place } from "../types";

/** The rules for the list of places riders can search. */

export type PlaceProblem = "name" | "point";

/** Adds a place from a name and a point tapped on the map. Returns what is missing, or `null` when added. */
export function addPlace(name: string, coords: Coords | undefined): PlaceProblem | null {
  if (!coords) return "point";
  if (!name.trim()) return "name";
  usePlacesStore.getState().add({ name: name.trim(), coords });
  return null;
}

/** The places whose name contains what the rider typed, best first, at most `limit`. */
export function searchPlaces(places: Place[], query: string, limit = 5): Place[] {
  const wanted = query.trim().toLocaleLowerCase();
  if (!wanted) return [];
  return places
    .filter((place) => place.name.toLocaleLowerCase().includes(wanted))
    .sort((a, b) => a.name.toLocaleLowerCase().indexOf(wanted) - b.name.toLocaleLowerCase().indexOf(wanted))
    .slice(0, limit);
}
