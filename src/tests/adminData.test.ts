import { beforeEach, describe, expect, test } from "bun:test";
import { SEED_DRIVERS, SEED_PLACES, SEED_RIDER, SEED_RIDES } from "../data/seed";
import { shareDriverLocation, switchDriver } from "../managers/driverManager";
import { addPlace, removePlace } from "../managers/placeManager";
import { archiveReport, reopenReport, sendReport } from "../managers/reportManager";
import { bookRide, resetDemoData } from "../managers/rideManager";
import { saveRiderDetails } from "../managers/riderManager";
import { useDriversStore } from "../stores/driversStore";
import { usePlacesStore } from "../stores/placesStore";
import { useReportsStore } from "../stores/reportsStore";
import { useRiderStore } from "../stores/riderStore";
import { useRidesStore } from "../stores/ridesStore";
import { saved } from "./helpers";

const point = { lat: 10.7, lng: 103.25 };
const reportsNow = () => useReportsStore.getState().reports;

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

describe("reports the admin deals with", () => {
  test("a report is saved as new, with who sent it, newest first", () => {
    sendReport("RIDE-1001", "rider", "  Driver was late  ");
    sendReport("RIDE-1002", "driver", "Rider did not pay");
    expect(reportsNow().map((r) => r.text)).toEqual(["Rider did not pay", "Driver was late"]);
    expect(reportsNow()[0]).toMatchObject({ rideId: "RIDE-1002", by: "driver", archived: false });
    expect(reportsNow()[0].id).not.toBe(reportsNow()[1].id);
    expect(saved("island-rides.reports.v2").reports).toHaveLength(2);
  });

  test("an empty report is not sent", () => {
    expect(sendReport("RIDE-1001", "rider", "   ")).toBe(false);
    expect(reportsNow()).toHaveLength(0);
  });

  test("a report that is dealt with is archived, kept, and can be moved back", () => {
    sendReport("RIDE-1001", "rider", "First");
    sendReport("RIDE-1002", "driver", "Second");
    const [second, first] = reportsNow();

    archiveReport(first.id);
    expect(reportsNow().filter((r) => !r.archived).map((r) => r.id)).toEqual([second.id]);
    expect(reportsNow().filter((r) => r.archived).map((r) => r.id)).toEqual([first.id]);
    expect(saved("island-rides.reports.v2").reports).toHaveLength(2);

    reopenReport(first.id);
    expect(reportsNow().every((r) => !r.archived)).toBe(true);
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
    expect(reportsNow()).toEqual([]);
    expect(useRiderStore.getState().profile).toEqual(SEED_RIDER);
    expect(useDriversStore.getState().drivers).toEqual(SEED_DRIVERS);
    expect(useRidesStore.getState().rides).toEqual(SEED_RIDES);
  });
});
