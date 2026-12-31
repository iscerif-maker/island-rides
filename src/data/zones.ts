import type { Coords, Zone } from "../types";

/**
 * Village zones: a centre and a radius each. A ride is priced only by the zone of its pickup
 * and the zone of its destination; nothing is measured on the map's roads.
 *
 * Staff add, move, resize and remove zones in the app (Admin, Zones). These are only the
 * starting zones. Their centres are from OpenStreetMap (© OpenStreetMap contributors) and
 * most of their sizes are placeholders.
 */
export const SEED_ZONES: Zone[] = [
  { id: "koh_touch", name: "Koh Touch", centre: { lat: 10.6656309, lng: 103.2744234 }, radiusMetres: 2000 },
  { id: "long_set", name: "Long Set (4K Beach)", centre: { lat: 10.67973, lng: 103.2817709 }, radiusMetres: 2000 },
  { id: "coconut_beach", name: "Coconut Beach", centre: { lat: 10.7050845, lng: 103.3132485 }, radiusMetres: 2500 },
  { id: "sok_san", name: "Sok San", centre: { lat: 10.708376, lng: 103.2300718 }, radiusMetres: 1500 },
  { id: "prek_svay", name: "Prek Svay", centre: { lat: 10.7617187, lng: 103.2475865 }, radiusMetres: 2500 }
];

export const MAX_PASSENGERS = 4;

/** The smallest and largest a zone may be, in metres. */
export const ZONE_RADIUS_LIMITS = { min: 100, max: 10_000 };

/**
 * The box the map opens on: exactly the island, as OpenStreetMap outlines it
 * (the outline itself is in kohRong.json). [west, south, east, north]
 */
export const ISLAND_BOUNDS: [number, number, number, number] = [103.181802, 10.6509867, 103.3158883, 10.780247];

const EARTH_RADIUS_METRES = 6_371_000;
const RAD = Math.PI / 180;

/** Distance between two points in metres, in a straight line (haversine). */
export function distanceMetres(a: Coords, b: Coords): number {
  const dLat = (b.lat - a.lat) * RAD;
  const dLng = (b.lng - a.lng) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_METRES * Math.asin(Math.sqrt(h));
}

/** The zone a pin falls in: the nearest centre whose zone reaches it. `null` when none does. */
export function zoneIn(zones: Zone[], coords: Coords): Zone | null {
  let nearest: Zone | null = null;
  let nearestDistance = Infinity;
  for (const zone of zones) {
    const distance = distanceMetres(zone.centre, coords);
    if (distance <= zone.radiusMetres && distance < nearestDistance) {
      nearest = zone;
      nearestDistance = distance;
    }
  }
  return nearest;
}

/** The edge of a zone as a ring of [lng, lat] points, for drawing it on the map. */
export function zoneOutline(zone: Pick<Zone, "centre" | "radiusMetres">, points = 48): [number, number][] {
  const dLat = zone.radiusMetres / EARTH_RADIUS_METRES / RAD;
  const dLng = dLat / Math.cos(zone.centre.lat * RAD);
  return Array.from({ length: points + 1 }, (_, i) => {
    const angle = (i / points) * 2 * Math.PI;
    return [zone.centre.lng + dLng * Math.cos(angle), zone.centre.lat + dLat * Math.sin(angle)];
  });
}
