import { beforeEach, describe, expect, test } from "bun:test";
import { addPlace, searchPlaces } from "../managers/placeManager";
import { resetDemoData } from "../managers/rideManager";
import { usePlacesStore } from "../stores/placesStore";

const point = { lat: 10.7, lng: 103.25 };
const places = () => usePlacesStore.getState().places;

beforeEach(resetDemoData);

describe("adding a place", () => {
  test("needs a point on the map, then a name", () => {
    expect(addPlace("Cafe", undefined)).toBe("point");
    expect(addPlace("   ", point)).toBe("name");
  });

  test("saves the trimmed name and the point", () => {
    const before = places().length;
    expect(addPlace("  Sunset Cafe ", point)).toBeNull();
    expect(places()).toHaveLength(before + 1);
    expect(places().at(-1)).toMatchObject({ name: "Sunset Cafe", coords: point });
  });
});

describe("searching places", () => {
  test("finds by part of the name, whatever the capitals", () => {
    expect(searchPlaces(places(), "coco").map((p) => p.name)).toEqual(["Coconut Beach"]);
  });

  test("puts names that start with the words first", () => {
    const names = searchPlaces(places(), "beach").map((p) => p.name);
    expect(names).toContain("Police Beach");
    expect(names).toContain("Coconut Beach");
  });

  test("an empty search finds nothing", () => {
    expect(searchPlaces(places(), "  ")).toEqual([]);
  });
});
