import type { Coords } from "../types";

/**
 * The village zones.
 *
 * EDIT HERE: most zone sizes below are placeholders.
 * A ride is priced only by the zone of its pickup and the zone of its destination
 * (the prices are in fares.ts and are changed in the app). Nothing is measured on the map's roads.
 *
 * Zone names are in the language files (`zones.<id>`).
 * Zone centres are from OpenStreetMap (© OpenStreetMap contributors).
 */
export const ZONES = [
  { id: "koh_touch", centre: { lat: 10.6656309, lng: 103.2744234 }, radiusMetres: 2000 },
  { id: "long_set", centre: { lat: 10.67973, lng: 103.2817709 }, radiusMetres: 2000 },
  { id: "coconut_beach", centre: { lat: 10.7050845, lng: 103.3132485 }, radiusMetres: 2500 },
  { id: "sok_san", centre: { lat: 10.708376, lng: 103.2300718 }, radiusMetres: 1500 },
  { id: "prek_svay", centre: { lat: 10.7617187, lng: 103.2475865 }, radiusMetres: 2500 }
] as const satisfies readonly { id: string; centre: Coords; radiusMetres: number }[];

export type Zone = (typeof ZONES)[number];
export type ZoneId = Zone["id"];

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

/** The edge of a zone as a ring of [lng, lat] points, for drawing it on the map. */
export function zoneOutline(zone: Zone, points = 48): [number, number][] {
  const dLat = zone.radiusMetres / EARTH_RADIUS_METRES / RAD;
  const dLng = dLat / Math.cos(zone.centre.lat * RAD);
  return Array.from({ length: points + 1 }, (_, i) => {
    const angle = (i / points) * 2 * Math.PI;
    return [zone.centre.lng + dLng * Math.cos(angle), zone.centre.lat + dLat * Math.sin(angle)];
  });
}
