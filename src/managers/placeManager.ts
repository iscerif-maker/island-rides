import { usePlacesStore } from "../stores/placesStore";
import type { Coords, Place, PlaceKind } from "../types";

/**
 * The rules for the list of places riders can search.
 *
 * Screens read data from the stores and change it only through managers, so moving the data
 * to a database later changes the stores and managers, not the screens.
 */

export type PlaceProblem = "name" | "point";

/**
 * Adds a place from a name, a point tapped on the map and its kind (its layer on the map).
 * Returns what is missing, or `null` when added.
 */
export function addPlace(name: string, coords: Coords | undefined, kind: PlaceKind = "place"): PlaceProblem | null {
  if (!coords) return "point";
  if (!name.trim()) return "name";
  usePlacesStore.getState().add({ name: name.trim(), coords, kind });
  return null;
}

export function removePlace(placeId: string) {
  usePlacesStore.getState().remove(placeId);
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
