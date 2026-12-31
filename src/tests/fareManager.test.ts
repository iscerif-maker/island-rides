import { beforeEach, describe, expect, test } from "bun:test";
import { SEED_FARES } from "../data/fares";
import { SEED_ZONES } from "../data/zones";
import { fareBetween, setFare } from "../managers/fareManager";
import { BookingError, bookRide, quoteRide, resetDemoData } from "../managers/rideManager";
import { useFaresStore } from "../stores/faresStore";
import { saved, seedZone } from "./helpers";

const pier = seedZone("koh_touch").centre;
const longSet = seedZone("long_set").centre;

beforeEach(resetDemoData);

describe("the starting price list", () => {
  test("every pair of zones, and every zone on its own, has one price, the same in both directions", () => {
    for (const a of SEED_ZONES) {
      for (const b of SEED_ZONES) {
        const fare = fareBetween(a.id, b.id);
        expect(fare).toBeGreaterThan(0);
        expect(fareBetween(b.id, a.id)).toBe(fare);
      }
    }
  });

  test("each pair is stored once: 5 zones make 15 prices", () => {
    expect(Object.keys(SEED_FARES)).toHaveLength(15);
  });
});

describe("staff changing a price", () => {
  test("a new price between two zones applies in both directions and to the next quote", () => {
    expect(setFare("long_set", "koh_touch", 6.5)).toBe(true);
    expect(fareBetween("koh_touch", "long_set")).toBe(6.5);
    expect(fareBetween("long_set", "koh_touch")).toBe(6.5);
    expect(quoteRide(pier, longSet)).toMatchObject({ ok: true, fare: 6.5 });
  });

  test("a new price inside a zone leaves the other prices alone", () => {
    setFare("koh_touch", "koh_touch", 2);
    expect(fareBetween("koh_touch", "koh_touch")).toBe(2);
    expect(fareBetween("koh_touch", "long_set")).toBe(5);
  });

  test("a price is kept to the cent", () => {
    setFare("koh_touch", "long_set", 4.999);
    expect(fareBetween("koh_touch", "long_set")).toBe(5);
  });

  test("something that is not an amount of money is refused and changes nothing", () => {
    expect(setFare("koh_touch", "long_set", -1)).toBe(false);
    expect(setFare("koh_touch", "long_set", Number.NaN)).toBe(false);
    expect(fareBetween("koh_touch", "long_set")).toBe(5);
  });

  test("removing a price means that ride cannot be booked", () => {
    setFare("koh_touch", "long_set", null);
    expect(fareBetween("koh_touch", "long_set")).toBeNull();
    expect(quoteRide(pier, longSet)).toEqual({ ok: false, problem: "no_price" });
    expect(() => bookRide({ riderName: "A", riderPhone: "1", pickup: pier, dropoff: longSet, passengers: 1 })).toThrow(
      BookingError
    );
  });

  test("a changed price is saved in the browser, and a ride already booked keeps its price", () => {
    const ride = bookRide({ riderName: "A", riderPhone: "1", pickup: pier, dropoff: longSet, passengers: 1 });
    setFare("koh_touch", "long_set", 7);
    expect(saved("island-rides.fares.v1").fares["koh_touch|long_set"]).toBe(7);
    expect(ride.fare).toBe(5);
  });

  test("the admin's reset puts the starting prices back", () => {
    setFare("koh_touch", "long_set", 99);
    resetDemoData();
    expect(useFaresStore.getState().fares).toEqual(SEED_FARES);
  });
});
