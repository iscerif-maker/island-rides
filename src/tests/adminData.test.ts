import { beforeEach, describe, expect, test } from "bun:test";
import { SEED_DRIVERS, SEED_PLACES, SEED_RIDER, SEED_RIDES } from "../data/seed";
import { shareDriverLocation, switchDriver } from "../managers/driverManager";
import { addPlace, removePlace } from "../managers/placeManager";
import { sendReport } from "../managers/reportManager";
import { bookRide, resetDemoData } from "../managers/rideManager";
import { saveRiderDetails } from "../managers/riderManager";
import { useDriversStore } from "../stores/driversStore";
import { usePlacesStore } from "../stores/placesStore";
import { useReportsStore } from "../stores/reportsStore";
import { useRiderStore } from "../stores/riderStore";
import { useRidesStore } from "../stores/ridesStore";

const point = { lat: 10.7, lng: 103.25 };
/** What the browser has saved under a store's name, as a page reload would read it. */
const saved = (key: string) => JSON.parse(localStorage.getItem(key) ?? "null").state;

beforeEach(resetDemoData);

describe("places the admin keeps", () => {
  test("an added place is saved in the browser, not only on screen", () => {
    addPlace("Palm Beach Bungalows", point);
    const names = saved("island-rides.places.v1").places.map((p: { name: string }) => p.name);
    expect(names).toContain("Palm Beach Bungalows");
  });

  test("a removed place is gone from the saved list too", () => {
    removePlace(SEED_PLACES[0].id);
    const ids = saved("island-rides.places.v1").places.map((p: { id: string }) => p.id);
    expect(ids).not.toContain(SEED_PLACES[0].id);
    expect(ids).toHaveLength(SEED_PLACES.length - 1);
  });

  test("a new id is never one that is still in use, even after removing a place", () => {
    addPlace("One", point);
    removePlace(SEED_PLACES[0].id);
    addPlace("Two", point);
    const ids = usePlacesStore.getState().places.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("reports the admin reads", () => {
  test("a report is saved with who sent it, newest first", () => {
    sendReport("RIDE-1001", "rider", "  Driver was late  ");
    sendReport("RIDE-1002", "driver", "Rider did not pay");
    const reports = useReportsStore.getState().reports;
    expect(reports.map((r) => r.text)).toEqual(["Rider did not pay", "Driver was late"]);
    expect(reports[0]).toMatchObject({ rideId: "RIDE-1002", by: "driver" });
    expect(reports[0].id).not.toBe(reports[1].id);
    expect(saved("island-rides.reports.v1").reports).toHaveLength(2);
  });

  test("an empty report is not sent", () => {
    expect(sendReport("RIDE-1001", "rider", "   ")).toBe(false);
    expect(useReportsStore.getState().reports).toHaveLength(0);
  });
});

describe("drivers and the rider", () => {
  test("a driver's shared position is saved", () => {
    shareDriverLocation("drv-1", point);
    expect(useDriversStore.getState().drivers.find((d) => d.id === "drv-1")?.location).toEqual(point);
  });

  test("the phone can switch which sample driver it is", () => {
    switchDriver("drv-2");
    expect(useDriversStore.getState().currentDriverId).toBe("drv-2");
  });

  test("the rider's name and phone are saved", () => {
    saveRiderDetails({ name: "Sok", phone: "+855 12 000 000" });
    expect(saved("island-rides.rider.v1").profile).toEqual({ name: "Sok", phone: "+855 12 000 000" });
  });
});

describe("the admin's reset button", () => {
  test("puts every list back to the sample data", () => {
    addPlace("Extra", point);
    sendReport("RIDE-1001", "rider", "A problem");
    saveRiderDetails({ name: "Someone", phone: "1" });
    shareDriverLocation("drv-1", point);
    bookRide({
      riderName: "Someone",
      riderPhone: "1",
      pickup: SEED_PLACES[0].coords,
      dropoff: SEED_PLACES[1].coords,
      passengers: 1
    });

    resetDemoData();

    expect(usePlacesStore.getState().places).toEqual(SEED_PLACES);
    expect(useReportsStore.getState().reports).toEqual([]);
    expect(useRiderStore.getState().profile).toEqual(SEED_RIDER);
    expect(useDriversStore.getState().drivers).toEqual(SEED_DRIVERS);
    expect(useRidesStore.getState().rides).toEqual(SEED_RIDES);
  });
});
