import { beforeEach, describe, expect, test } from "bun:test";
import { DRAWING_BOX, ISLAND_BOX, ISLAND_PATH, UNITS_PER_METRE, fromDrawing, isOnDrawing, toDrawing } from "../data/islandDrawing";
import { SEED_PLACES } from "../data/seed";
import { ISLAND_BOUNDS, SEED_ZONES, distanceMetres } from "../data/zones";
import { addPlace } from "../managers/placeManager";
import { resetDemoData } from "../managers/rideManager";
import { usePlacesStore } from "../stores/placesStore";
import { PLACE_KINDS } from "../types";

const [WEST, SOUTH, EAST, NORTH] = ISLAND_BOUNDS;

describe("the island as a drawing", () => {
  test("the island's corners land on the corners of its box", () => {
    expect(toDrawing({ lat: NORTH, lng: WEST })).toEqual([0, 0]);
    expect(toDrawing({ lat: SOUTH, lng: EAST })).toEqual(ISLAND_BOX[1]);
  });

  test("a point turned into the drawing and back is the same point", () => {
    for (const place of SEED_PLACES) {
      const back = fromDrawing(toDrawing(place.coords));
      expect(back.lat).toBeCloseTo(place.coords.lat, 9);
      expect(back.lng).toBeCloseTo(place.coords.lng, 9);
    }
  });

  test("distances on the drawing match distances on the ground to within one percent", () => {
    const [a, b] = [SEED_ZONES[0].centre, SEED_ZONES[3].centre];
    const [ax, ay] = toDrawing(a);
    const [bx, by] = toDrawing(b);
    const onDrawing = Math.hypot(bx - ax, by - ay) / UNITS_PER_METRE;
    const onGround = distanceMetres(a, b);
    expect(Math.abs(onDrawing - onGround) / onGround).toBeLessThan(0.01);
  });

  test("the coast is one closed outline inside the island's box", () => {
    expect(ISLAND_PATH.startsWith("M")).toBe(true);
    expect(ISLAND_PATH.endsWith("Z")).toBe(true);
    const numbers = ISLAND_PATH.match(/-?\d+(\.\d+)?/g)!.map(Number);
    expect(numbers.length).toBeGreaterThan(200);
    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(-0.1);
    expect(Math.max(...numbers)).toBeLessThanOrEqual(Math.max(...ISLAND_BOX[1]) + 0.1);
  });

  test("every sample place and zone is on the drawing; a far-off point is not", () => {
    for (const place of SEED_PLACES) expect(isOnDrawing(place.coords)).toBe(true);
    for (const zone of SEED_ZONES) expect(isOnDrawing(zone.centre)).toBe(true);
    expect(isOnDrawing({ lat: 11.5564, lng: 104.9282 })).toBe(false);
    expect(DRAWING_BOX[0][0]).toBeLessThan(0);
  });
});

describe("kinds of place", () => {
  beforeEach(resetDemoData);
  const point = { lat: 10.67, lng: 103.28 };

  test("every sample place has a kind the map has a layer for", () => {
    for (const place of SEED_PLACES) expect(PLACE_KINDS).toContain(place.kind);
  });

  test("a place is added with the kind chosen, or as a plain place when none is", () => {
    addPlace("Sunset Bar", point, "bar");
    addPlace("Somewhere", point);
    const [bar, plain] = usePlacesStore.getState().places.slice(-2);
    expect(bar).toMatchObject({ name: "Sunset Bar", kind: "bar" });
    expect(plain.kind).toBe("place");
  });

  test("places saved before kinds existed are kept and become plain places", async () => {
    const old = [{ id: "place-9", name: "Palm Beach Bungalows", coords: point }];
    localStorage.setItem("island-rides.places.v1", JSON.stringify({ state: { places: old }, version: 0 }));
    await usePlacesStore.persist.rehydrate();
    expect(usePlacesStore.getState().places).toEqual([{ ...old[0], kind: "place" }]);
  });
});
