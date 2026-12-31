import type { Coords } from "../types";
import kohRong from "./kohRong.json";
import { ISLAND_BOUNDS, distanceMetres } from "./zones";

/**
 * The island as a flat drawing. The app draws its own map of Koh Rong instead of downloading
 * one, so it opens at once and works with no connection.
 *
 * Places on the island are turned into points on the drawing with a simple flat projection,
 * which is accurate over an area this small. The outline is from OpenStreetMap
 * (© OpenStreetMap contributors).
 */

export type DrawingPoint = [x: number, y: number];

const [WEST, SOUTH, EAST, NORTH] = ISLAND_BOUNDS;
const UNITS_PER_DEGREE = 10_000;
/** A degree of longitude is shorter than a degree of latitude by this much at the island. */
const NARROWING = Math.cos((((SOUTH + NORTH) / 2) * Math.PI) / 180);

export function toDrawing({ lat, lng }: Coords): DrawingPoint {
  return [(lng - WEST) * NARROWING * UNITS_PER_DEGREE, (NORTH - lat) * UNITS_PER_DEGREE];
}

export function fromDrawing([x, y]: DrawingPoint): Coords {
  return { lat: NORTH - y / UNITS_PER_DEGREE, lng: WEST + x / (NARROWING * UNITS_PER_DEGREE) };
}

/** How many drawing units one metre on the ground is. */
export const UNITS_PER_METRE = UNITS_PER_DEGREE / distanceMetres({ lat: SOUTH, lng: WEST }, { lat: SOUTH + 1, lng: WEST });

/** The box the island fills on the drawing. */
export const ISLAND_BOX: [DrawingPoint, DrawingPoint] = [[0, 0], toDrawing({ lat: SOUTH, lng: EAST })];

/** How far past the island, in drawing units, the map may be dragged: about five kilometres of sea. */
const SEA = 5000 * UNITS_PER_METRE;
export const DRAWING_BOX: [DrawingPoint, DrawingPoint] = [
  [-SEA, -SEA],
  [ISLAND_BOX[1][0] + SEA, ISLAND_BOX[1][1] + SEA]
];

/** True when a point is on the drawing, so the map can show it. */
export function isOnDrawing(coords: Coords): boolean {
  const [x, y] = toDrawing(coords);
  return x >= DRAWING_BOX[0][0] && x <= DRAWING_BOX[1][0] && y >= DRAWING_BOX[0][1] && y <= DRAWING_BOX[1][1];
}

/** The island's coast as an SVG path. */
export const ISLAND_PATH = (kohRong.coordinates as number[][][])
  .map(
    (ring) =>
      `${ring
        .map(([lng, lat], index) => {
          const [x, y] = toDrawing({ lat, lng });
          return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join("")}Z`
  )
  .join("");
