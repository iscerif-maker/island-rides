import { beforeEach, describe, expect, test } from "bun:test";
import { SEED_ZONES, zoneIn, zoneOutline } from "../data/zones";
import en from "../i18n/locales/en.json";
import km from "../i18n/locales/km.json";
import { fareBetween, setFare } from "../managers/fareManager";
import { bookRide, quoteRide, resetDemoData } from "../managers/rideManager";
import { removeZone, saveZone, zoneAt } from "../managers/zoneManager";
import { useFaresStore } from "../stores/faresStore";
import { useZonesStore } from "../stores/zonesStore";
import { saved, seedZone } from "./helpers";

const kohTouch = seedZone("koh_touch");
const atSea = { lat: 10.5, lng: 103.0 };
/** A point on the island that is in none of the starting zones. */
const emptySpot = { lat: 10.74, lng: 103.29 };
const zonesNow = () => useZonesStore.getState().zones;

beforeEach(resetDemoData);

describe("which zone a pin is in", () => {
  test("a pin at a zone's centre is in that zone", () => {
    for (const zone of SEED_ZONES) expect(zoneIn(SEED_ZONES, zone.centre)?.id).toBe(zone.id);
  });

  test("a pin between two overlapping zones goes to the nearer centre", () => {
    expect(zoneAt({ lat: kohTouch.centre.lat + 0.001, lng: kohTouch.centre.lng })?.id).toBe("koh_touch");
  });

  test("a pin out at sea is in no zone", () => {
    expect(zoneAt(atSea)).toBeNull();
  });

  test("a zone's outline is a closed ring", () => {
    const ring = zoneOutline(SEED_ZONES[0]);
    expect(ring[0]).toEqual(ring[ring.length - 1]);
  });
});

describe("staff adding a zone", () => {
  test("a new zone is saved in the browser and pins inside it are in it", () => {
    expect(zoneAt(emptySpot)).toBeNull();
    expect(saveZone({ name: "  Lonely Beach ", centre: emptySpot, radiusMetres: 800 })).toBeNull();

    const zone = zonesNow().at(-1)!;
    expect(zone).toMatchObject({ name: "Lonely Beach", centre: emptySpot, radiusMetres: 800 });
    expect(zoneAt(emptySpot)?.id).toBe(zone.id);
    expect(saved("island-rides.zones.v1").zones).toHaveLength(SEED_ZONES.length + 1);
  });

  test("a new zone has no prices until staff set them, then it can be booked", () => {
    saveZone({ name: "Lonely Beach", centre: emptySpot, radiusMetres: 800 });
    const zone = zonesNow().at(-1)!;
    expect(quoteRide(kohTouch.centre, emptySpot)).toEqual({ ok: false, problem: "no_price" });

    setFare("koh_touch", zone.id, 12);
    expect(quoteRide(kohTouch.centre, emptySpot)).toMatchObject({ ok: true, fare: 12 });
  });

  test("what is missing or wrong is said, and nothing is added", () => {
    expect(saveZone({ name: "X", centre: undefined, radiusMetres: 800 })).toBe("point");
    expect(saveZone({ name: "  ", centre: emptySpot, radiusMetres: 800 })).toBe("name");
    expect(saveZone({ name: "koh touch", centre: emptySpot, radiusMetres: 800 })).toBe("name_taken");
    expect(saveZone({ name: "X", centre: emptySpot, radiusMetres: 5 })).toBe("radius");
    expect(saveZone({ name: "X", centre: emptySpot, radiusMetres: Number.NaN })).toBe("radius");
    expect(zonesNow()).toEqual(SEED_ZONES);
  });

  test("a new id is never one still in use, even after removing a zone", () => {
    saveZone({ name: "One", centre: emptySpot, radiusMetres: 500 });
    removeZone("koh_touch");
    saveZone({ name: "Two", centre: atSea, radiusMetres: 500 });
    const ids = zonesNow().map((z) => z.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("staff changing a zone", () => {
  test("moving, renaming and resizing a zone keeps its id and its prices", () => {
    expect(saveZone({ name: "Koh Touch Village", centre: emptySpot, radiusMetres: 600 }, "koh_touch")).toBeNull();

    expect(zonesNow()).toHaveLength(SEED_ZONES.length);
    expect(zonesNow().find((z) => z.id === "koh_touch")).toEqual({
      id: "koh_touch",
      name: "Koh Touch Village",
      centre: emptySpot,
      radiusMetres: 600
    });
    expect(zoneAt(emptySpot)?.id).toBe("koh_touch");
    expect(fareBetween("koh_touch", "long_set")).toBe(5);
  });

  test("a zone may keep its own name when it is changed", () => {
    expect(saveZone({ ...kohTouch, radiusMetres: 900 }, "koh_touch")).toBeNull();
  });

  test("a smaller zone no longer reaches pins beyond its new edge", () => {
    const edge = { lat: kohTouch.centre.lat - 0.012, lng: kohTouch.centre.lng };
    expect(zoneAt(edge)?.id).toBe("koh_touch");
    saveZone({ ...kohTouch, radiusMetres: 500 }, "koh_touch");
    expect(zoneAt(edge)).toBeNull();
  });

  test("a ride already booked keeps the zone name it was booked with", () => {
    const ride = bookRide({
      riderName: "A",
      riderPhone: "1",
      pickup: kohTouch.centre,
      dropoff: seedZone("sok_san").centre,
      passengers: 1
    });
    saveZone({ ...kohTouch, name: "Renamed" }, "koh_touch");
    expect(ride.pickup.zoneName).toBe("Koh Touch");
  });
});

describe("staff removing a zone", () => {
  test("the zone and every price to, from and inside it are gone, and the rest stay", () => {
    removeZone("koh_touch");

    expect(zonesNow().map((z) => z.id)).not.toContain("koh_touch");
    expect(zoneAt(kohTouch.centre)?.id).not.toBe("koh_touch");
    expect(Object.keys(useFaresStore.getState().fares).filter((key) => key.includes("koh_touch"))).toEqual([]);
    expect(Object.keys(useFaresStore.getState().fares)).toHaveLength(10);
    expect(fareBetween("long_set", "sok_san")).toBe(14);
    expect(saved("island-rides.zones.v1").zones).toHaveLength(SEED_ZONES.length - 1);
  });

  test("the admin's reset puts the starting zones back", () => {
    removeZone("koh_touch");
    resetDemoData();
    expect(zonesNow()).toEqual(SEED_ZONES);
  });
});

describe("language files", () => {
  // Khmer has one plural form, so it has no "_one" keys.
  const keysOf = (value: object, prefix = ""): string[] =>
    Object.entries(value).flatMap(([key, child]) =>
      typeof child === "object" ? keysOf(child as object, `${prefix}${key}.`) : [`${prefix}${key}`]
    );

  test("Khmer has every message English has", () => {
    const english = keysOf(en).filter((key) => !key.endsWith("_one"));
    expect(keysOf(km).sort()).toEqual(english.sort());
  });
});
