import { beforeEach, describe, expect, test } from "bun:test";
import { addPlace, removePlace, searchPlaces } from "../managers/placeManager";
import { sendReport } from "../managers/reportManager";
import { resetDemoData } from "../managers/rideManager";
import { usePlacesStore } from "../stores/placesStore";
import { useReportsStore } from "../stores/reportsStore";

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

  test("works on a plain http page, where the browser has no crypto.randomUUID", () => {
    const randomUUID = crypto.randomUUID;
    // @ts-expect-error a phone on the Wi-Fi address has no randomUUID
    crypto.randomUUID = undefined;
    try {
      expect(addPlace("Palm Beach Bungalows", point)).toBeNull();
      expect(sendReport("RIDE-1001", "rider", "Driver was late")).toBe(true);
    } finally {
      crypto.randomUUID = randomUUID;
    }
    expect(places().at(-1)?.name).toBe("Palm Beach Bungalows");
    expect(useReportsStore.getState().reports[0].text).toBe("Driver was late");
  });

  test("each new place gets its own id, and can be removed", () => {
    addPlace("One", point);
    addPlace("Two", point);
    const [one, two] = places().slice(-2);
    expect(one.id).not.toBe(two.id);
    removePlace(one.id);
    expect(places().map((p) => p.name)).not.toContain("One");
    expect(places().map((p) => p.name)).toContain("Two");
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
