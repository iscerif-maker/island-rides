import { beforeEach, describe, expect, test } from "bun:test";
import { driverToday } from "../data/councilShare";
import { seedZone } from "./helpers";
import {
  BookingError,
  acceptRide,
  bookRide,
  cancelRide,
  completeRide,
  quoteRide,
  rateRide,
  releaseRide,
  reportBreakdown,
  resetDemoData,
  startTrip
} from "../managers/rideManager";
import { setDriverOnline } from "../managers/driverManager";
import { useDriversStore } from "../stores/driversStore";
import { useRidesStore } from "../stores/ridesStore";

const pier = seedZone("koh_touch").centre;
const longSet = seedZone("long_set").centre;
const atSea = { lat: 10.5, lng: 103.0 };

const request = { riderName: "Test Rider", riderPhone: "+855 12 000 000", pickup: pier, dropoff: longSet, passengers: 2 };
const rideNow = (id: string) => useRidesStore.getState().rides.find((r) => r.id === id)!;
const driverNow = (id: string) => useDriversStore.getState().drivers.find((d) => d.id === id)!;

beforeEach(resetDemoData);

describe("quoting", () => {
  test("gives the fixed fare between the two zones", () => {
    expect(quoteRide(pier, longSet)).toEqual({
      ok: true,
      pickupZone: seedZone("koh_touch"),
      dropoffZone: seedZone("long_set"),
      fare: 5
    });
  });

  test("says which pin is outside the zones", () => {
    expect(quoteRide(atSea, longSet)).toEqual({ ok: false, problem: "pickup_outside" });
    expect(quoteRide(pier, atSea)).toEqual({ ok: false, problem: "dropoff_outside" });
  });
});

describe("booking", () => {
  test("creates a requested ride with the next number and the fixed fare", () => {
    const ride = bookRide({ ...request, note: "  blue hammock  " });
    expect(ride).toMatchObject({ id: "RIDE-1004", status: "requested", fare: 5, note: "blue hammock" });
    expect(useRidesStore.getState().rides[0].id).toBe(ride.id);
  });

  test("refuses a pin outside the zones and a wrong passenger count", () => {
    expect(() => bookRide({ ...request, dropoff: atSea })).toThrow(BookingError);
    expect(() => bookRide({ ...request, passengers: 5 })).toThrow(BookingError);
    expect(() => bookRide({ ...request, passengers: 0 })).toThrow(BookingError);
  });
});

describe("a ride from start to finish", () => {
  test("accept, start, complete: the driver ends at the destination with the fare counted", () => {
    const ride = bookRide(request);
    const before = driverToday("drv-1", useRidesStore.getState().rides);

    expect(acceptRide(ride.id, "drv-1")).toBe(true);
    expect(rideNow(ride.id)).toMatchObject({ status: "driver_on_the_way", driverId: "drv-1" });
    expect(startTrip(ride.id)).toBe(true);
    expect(driverNow("drv-1").location).toEqual(pier);
    expect(completeRide(ride.id)).toBe(true);

    expect(rideNow(ride.id).status).toBe("completed");
    expect(driverNow("drv-1").location).toEqual(longSet);
    const after = driverToday("drv-1", useRidesStore.getState().rides);
    expect(after).toEqual({ rides: before.rides + 1, earned: before.earned + 5 });
  });

  test("steps cannot be skipped", () => {
    const ride = bookRide(request);
    expect(startTrip(ride.id)).toBe(false);
    expect(completeRide(ride.id)).toBe(false);
    acceptRide(ride.id, "drv-1");
    expect(completeRide(ride.id)).toBe(false);
  });
});

describe("drivers", () => {
  test("an offline driver, or one already on a ride, cannot accept", () => {
    const first = bookRide(request);
    const second = bookRide(request);
    expect(acceptRide(first.id, "drv-3")).toBe(false);
    expect(acceptRide(first.id, "drv-1")).toBe(true);
    expect(acceptRide(second.id, "drv-1")).toBe(false);
  });

  test("a ride goes to the first driver only", () => {
    const ride = bookRide(request);
    expect(acceptRide(ride.id, "drv-1")).toBe(true);
    expect(acceptRide(ride.id, "drv-2")).toBe(false);
  });

  test("a driver cannot go offline during a ride", () => {
    const ride = bookRide(request);
    acceptRide(ride.id, "drv-1");
    expect(setDriverOnline("drv-1", false)).toBe(false);
    releaseRide(ride.id);
    expect(setDriverOnline("drv-1", false)).toBe(true);
  });

  test("giving a ride back returns it to the requests", () => {
    const ride = bookRide(request);
    acceptRide(ride.id, "drv-1");
    expect(releaseRide(ride.id)).toBe(true);
    expect(rideNow(ride.id)).toMatchObject({ status: "requested", driverId: undefined });
  });
});

describe("breakdown", () => {
  test("on a trip, the ride goes back to the requests with the pickup where the tuk tuk stopped", () => {
    const ride = bookRide(request);
    acceptRide(ride.id, "drv-1");
    startTrip(ride.id);
    useDriversStore.getState().patch("drv-1", { location: longSet });

    expect(reportBreakdown(ride.id)).toBe(true);
    expect(rideNow(ride.id)).toMatchObject({
      status: "requested",
      driverId: undefined,
      hadBreakdown: true,
      pickup: { coords: longSet, zoneId: "long_set", zoneName: "Long Set (4K Beach)" }
    });
  });
});

describe("rider", () => {
  test("can cancel before the trip starts, not after", () => {
    const ride = bookRide(request);
    acceptRide(ride.id, "drv-1");
    startTrip(ride.id);
    expect(cancelRide(ride.id)).toBe(false);

    const other = bookRide(request);
    expect(cancelRide(other.id)).toBe(true);
    expect(rideNow(other.id).status).toBe("cancelled");
  });

  test("can rate only a completed ride, with 1 to 5 stars", () => {
    const ride = bookRide(request);
    expect(rateRide(ride.id, 5)).toBe(false);
    acceptRide(ride.id, "drv-1");
    startTrip(ride.id);
    completeRide(ride.id);
    expect(rateRide(ride.id, 6)).toBe(false);
    expect(rateRide(ride.id, 4, " nice ")).toBe(true);
    expect(rideNow(ride.id).rating).toEqual({ stars: 4, review: "nice" });
  });
});
