import type { Coords, Driver, Place, Ride, RiderProfile, Zone } from "../types";
import { SEED_FARES, fareIn } from "./fares";
import { SEED_ZONES } from "./zones";

// Made-up sample people and rides, so the app has something to show on first open.

function seedZone(zoneId: string): Zone {
  const zone = SEED_ZONES.find((z) => z.id === zoneId);
  if (!zone) throw new Error(`Unknown starting zone: ${zoneId}`);
  return zone;
}

/** A point a little way from a zone's centre, so sample pins do not sit on top of each other. */
function near(zoneId: string, north = 0, east = 0): Coords {
  const { centre } = seedZone(zoneId);
  return { lat: centre.lat + north, lng: centre.lng + east };
}

export const SEED_RIDER: RiderProfile = { name: "Alex Traveler", phone: "+855 96 888 9999" };

/**
 * Starter places; admins add businesses in the app.
 * Bella Vista's point is from its Google Maps page. The others are from OpenStreetMap.
 */
export const SEED_PLACES: Place[] = [
  { id: "place-0", name: "Bella Vista", kind: "place", coords: { lat: 10.6662866, lng: 103.273088 } },
  { id: "place-1", name: "Koh Touch Pier", kind: "place", coords: { lat: 10.6656309, lng: 103.2744234 } },
  { id: "place-2", name: "Police Beach", kind: "attraction", coords: { lat: 10.6600844, lng: 103.2725988 } },
  { id: "place-3", name: "Long Set Beach (4K Beach)", kind: "attraction", coords: { lat: 10.67973, lng: 103.2817709 } },
  { id: "place-4", name: "Coconut Beach", kind: "attraction", coords: { lat: 10.7050845, lng: 103.3132485 } },
  { id: "place-5", name: "Sok San Village", kind: "place", coords: { lat: 10.708376, lng: 103.2300718 } },
  { id: "place-6", name: "Prek Svay Primary School", kind: "place", coords: { lat: 10.7617187, lng: 103.2475865 } }
];

export const SEED_DRIVERS: Driver[] = [
  { id: "drv-1", name: "Sophat K.", phone: "+855 96 234 5678", vehicle: "Blue tuk tuk · KR-0142", isOnline: true, location: near("koh_touch", 0.004, 0.002), ridesToday: 7, earnedToday: 38 },
  { id: "drv-2", name: "Vannak P.", phone: "+855 88 765 4321", vehicle: "Red tuk tuk · KR-0087", isOnline: true, location: near("sok_san", -0.004, 0.006), ridesToday: 5, earnedToday: 31 },
  { id: "drv-3", name: "Dara S.", phone: "+855 12 345 678", vehicle: "Green tuk tuk · KR-0203", isOnline: false, location: near("coconut_beach"), ridesToday: 0, earnedToday: 0 }
];

function pastRide(
  id: string,
  riderName: string,
  from: string,
  to: string,
  driverId: string,
  rest: Pick<Ride, "passengers" | "createdAt" | "rating">
): Ride {
  const fare = fareIn(SEED_FARES, from, to);
  if (fare === null) throw new Error(`Sample ride ${id} is between zones with no price`);
  return {
    id,
    riderName,
    riderPhone: "+855 96 123 4567",
    pickup: { zoneId: from, zoneName: seedZone(from).name, coords: near(from) },
    dropoff: { zoneId: to, zoneName: seedZone(to).name, coords: near(to) },
    fare,
    status: "completed",
    driverId,
    completedAt: rest.createdAt,
    ...rest
  };
}

/** Sample rides are dated shortly before the app is opened, so no sample driver starts out overdue. */
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

export const SEED_RIDES: Ride[] = [
  pastRide("RIDE-1003", "Sophie Martin", "koh_touch", "long_set", "drv-1", {
    passengers: 2,
    createdAt: minutesAgo(30),
    rating: { stars: 5, review: "Friendly driver, smooth ride to the beach." }
  }),
  pastRide("RIDE-1002", "Alexandre Dupont", "sok_san", "koh_touch", "drv-2", {
    passengers: 3,
    createdAt: minutesAgo(90),
    rating: { stars: 4 }
  }),
  pastRide("RIDE-1001", "Elena Rostova", "coconut_beach", "koh_touch", "drv-1", {
    passengers: 1,
    createdAt: minutesAgo(150)
  })
];
