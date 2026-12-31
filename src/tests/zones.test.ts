import { describe, expect, test } from "bun:test";
import { ZONES, fareBetween, zoneAt, zoneById, zoneOutline } from "../data/zones";
import en from "../i18n/locales/en.json";
import km from "../i18n/locales/km.json";

describe("zones", () => {
  test("a pin at a village centre is in that village's zone", () => {
    for (const zone of ZONES) expect(zoneAt(zone.centre)?.id).toBe(zone.id);
  });

  test("a pin between two overlapping zones goes to the nearer village", () => {
    const kohTouch = zoneById("koh_touch").centre;
    expect(zoneAt({ lat: kohTouch.lat + 0.001, lng: kohTouch.lng })?.id).toBe("koh_touch");
  });

  test("a pin out at sea is in no zone", () => {
    expect(zoneAt({ lat: 10.5, lng: 103.0 })).toBeNull();
  });

  test("a zone's outline is a closed ring", () => {
    const ring = zoneOutline(ZONES[0]);
    expect(ring[0]).toEqual(ring[ring.length - 1]);
  });
});

describe("fares", () => {
  test("a ride inside one zone costs that zone's local fare", () => {
    for (const zone of ZONES) expect(fareBetween(zone.id, zone.id)).toBe(zone.localFare);
  });

  test("every pair of zones has one price, the same in both directions", () => {
    for (const a of ZONES) {
      for (const b of ZONES) {
        const fare = fareBetween(a.id, b.id);
        expect(fare).toBeGreaterThan(0);
        expect(fareBetween(b.id, a.id)).toBe(fare);
      }
    }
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

  test("every zone has a name in every language", () => {
    for (const zone of ZONES) {
      expect(en.zones[zone.id]).toBeTruthy();
      expect(km.zones[zone.id]).toBeTruthy();
    }
  });
});
