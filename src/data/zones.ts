import type { Coords } from "../types";

/**
 * The village zones and the price list, in US dollars.
 *
 * EDIT HERE: the prices and the zone sizes below are placeholders.
 * A ride is priced only by the zone of its pickup and the zone of its destination.
 * Nothing is measured on the map's roads.
 *
 * Zone names are in the language files (`zones.<id>`).
 * Zone centres are from OpenStreetMap (© OpenStreetMap contributors).
 */
export const ZONES = [
  { id: "koh_touch", centre: { lat: 10.6656309, lng: 103.2744234 }, radiusMetres: 2000, localFare: 3 },
  { id: "long_set", centre: { lat: 10.67973, lng: 103.2817709 }, radiusMetres: 2000, localFare: 3 },
  { id: "coconut_beach", centre: { lat: 10.7050845, lng: 103.3132485 }, radiusMetres: 2500, localFare: 3 },
  { id: "sok_san", centre: { lat: 10.708376, lng: 103.2300718 }, radiusMetres: 1500, localFare: 4 },
  { id: "prek_svay", centre: { lat: 10.7617187, lng: 103.2475865 }, radiusMetres: 2500, localFare: 3 }
] as const satisfies readonly { id: string; centre: Coords; radiusMetres: number; localFare: number }[];

export type Zone = (typeof ZONES)[number];
export type ZoneId = Zone["id"];

/** The fixed price between two zones. Each pair is listed once, in either order. */
const ZONE_FARES: [ZoneId, ZoneId, number][] = [
  ["koh_touch", "long_set", 5],
  ["koh_touch", "coconut_beach", 9],
  ["koh_touch", "sok_san", 13],
  ["koh_touch", "prek_svay", 18],
  ["long_set", "coconut_beach", 8],
  ["long_set", "sok_san", 14],
  ["long_set", "prek_svay", 17],
  ["coconut_beach", "sok_san", 15],
  ["coconut_beach", "prek_svay", 16],
  ["sok_san", "prek_svay", 9]
];

export const MAX_PASSENGERS = 4;

/**
 * The box the map opens on: exactly the island, as OpenStreetMap outlines it
 * (the outline itself is in kohRong.json). [west, south, east, north]
 */
export const ISLAND_BOUNDS: [number, number, number, number] = [103.181802, 10.6509867, 103.3158883, 10.780247];

const EARTH_RADIUS_METRES = 6_371_000;
const RAD = Math.PI / 180;

export function zoneById(id: ZoneId): Zone {
  const zone = ZONES.find((z) => z.id === id);
  if (!zone) throw new Error(`Unknown zone: ${id}`);
  return zone;
}

/** Distance between two points in metres, in a straight line (haversine). */
export function distanceMetres(a: Coords, b: Coords): number {
  const dLat = (b.lat - a.lat) * RAD;
  const dLng = (b.lng - a.lng) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_METRES * Math.asin(Math.sqrt(h));
}

/** The zone a pin falls in: the nearest village whose zone reaches it. `null` when none does. */
export function zoneAt(coords: Coords): Zone | null {
  let nearest: Zone | null = null;
  let nearestDistance = Infinity;
  for (const zone of ZONES) {
    const distance = distanceMetres(zone.centre, coords);
    if (distance <= zone.radiusMetres && distance < nearestDistance) {
      nearest = zone;
      nearestDistance = distance;
    }
  }
  return nearest;
}

/** The fixed fare between two zones, or `null` when that pair has no price. */
export function fareBetween(pickupZoneId: ZoneId, dropoffZoneId: ZoneId): number | null {
  if (pickupZoneId === dropoffZoneId) return zoneById(pickupZoneId).localFare;
  const row = ZONE_FARES.find(
    ([a, b]) => (a === pickupZoneId && b === dropoffZoneId) || (a === dropoffZoneId && b === pickupZoneId)
  );
  return row ? row[2] : null;
}

/** The edge of a zone as a ring of [lng, lat] points, for drawing it on the map. */
export function zoneOutline(zone: Zone, points = 48): [number, number][] {
  const dLat = zone.radiusMetres / EARTH_RADIUS_METRES / RAD;
  const dLng = dLat / Math.cos(zone.centre.lat * RAD);
  return Array.from({ length: points + 1 }, (_, i) => {
    const angle = (i / points) * 2 * Math.PI;
    return [zone.centre.lng + dLng * Math.cos(angle), zone.centre.lat + dLat * Math.sin(angle)];
  });
}
