import { useCallback, useEffect, useRef, useState } from "react";
import { easeCubicInOut, easeCubicOut } from "d3-ease";
import { pointer, select } from "d3-selection";
// Adds `.transition()` to D3 selections, which glides the map between views.
import "d3-transition";
import { type ZoomBehavior, type ZoomTransform, zoom, zoomIdentity, zoomTransform } from "d3-zoom";
import { Layers, LocateFixed, Minus, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  DRAWING_BOX,
  type DrawingPoint,
  ISLAND_BOX,
  ISLAND_PATH,
  UNITS_PER_METRE,
  fromDrawing,
  isOnDrawing,
  toDrawing
} from "../data/islandDrawing";
import { usePlacesStore } from "../stores/placesStore";
import { useZonesStore } from "../stores/zonesStore";
import { type Coords, PLACE_KINDS, type Place, type PlaceKind, type Zone } from "../types";

const BRAND = "#0f766e";
const KIND_COLOUR: Record<PlaceKind, string> = {
  place: BRAND,
  attraction: "#b45309",
  restaurant: "#be123c",
  bar: "#6d28d9"
};

/** The layers a person can show or hide. The sea and the land always show. */
type LayerId = "zones" | PlaceKind;
const LAYERS: LayerId[] = ["zones", ...PLACE_KINDS];

type Padding = { top: number; right: number; bottom: number; left: number };
/** Room left around the island. More at the bottom, where the sheet's edge sits. */
const ISLAND_PADDING: Padding = { top: 24, left: 24, right: 24, bottom: 44 };
const PINS_PADDING: Padding = { top: 80, left: 60, right: 60, bottom: 50 };

/** Screen pixels per drawing unit at which one kilometre is this many pixels wide. */
const scaleFor = (pixelsPerKilometre: number) => pixelsPerKilometre / (1000 * UNITS_PER_METRE);
/** The closest the map homes in by itself, on two pins or on the phone's location. */
const CLOSE_UP = scaleFor(220);
/** From this scale on, every place shows its name; further out, a name shows on hover or tap. */
const NAMES_FROM = scaleFor(90);
const MAX_SCALE = scaleFor(3000);

/**
 * How the map moves, as map apps do it. A zoom step (a button or the mouse wheel) starts fast and
 * settles gently. A move to a new place (both pins, the phone's location) eases in and out.
 * A finger's drag or pinch follows the finger with no easing. Times are in milliseconds.
 */
const STEP_MS = 300;
const GLIDE_MS = 500;

/** How far, in screen pixels, a mouse or finger may be from a dot and still count as on it. */
const REACH = 14;

type ZoneShape = Pick<Zone, "id" | "centre" | "radiusMetres"> & { name?: string };

interface RideMapProps {
  pickup?: Coords;
  dropoff?: Coords;
  tukTuks?: { id: string; coords: Coords; mine?: boolean }[];
  /** A place or zone staff are adding or moving, not saved yet. It is drawn as a named pin. */
  newPin?: { name: string; coords: Coords };
  /** When given, a tap on a saved place calls this with the place; otherwise the tap only names it. */
  onPickPlace?: (place: Place) => void;
  /** The zones to shade. Left out, the saved zones are shown; the zones screen gives its unsaved changes. */
  zones?: ZoneShape[];
  /** When given, a tap on the map calls this with the point tapped. */
  onPick?: (coords: Coords) => void;
  /**
   * When given, the map asks for the phone's location as it opens, homes in on it, shows it as
   * a blue dot and calls this with it. With no location the map simply stays on the island.
   */
  onLocate?: (coords: Coords) => void;
}

/**
 * The map of the island, drawn by the app itself in layers: sea, land, zones, then one layer per
 * kind of place, with the pins and tuk tuks on top. It drags, pinches and zooms like any map,
 * downloads nothing and draws no routes.
 */
export function RideMap({ pickup, dropoff, tukTuks = [], newPin, zones, onPick, onPickPlace, onLocate }: RideMapProps) {
  const { t } = useTranslation();
  const places = usePlacesStore((s) => s.places);
  const savedZones = useZonesStore((s) => s.zones);
  const shownZones = zones ?? savedZones;

  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown>>(null);
  const [view, setView] = useState<ZoomTransform>(zoomIdentity);
  const [size, setSize] = useState<{ width: number; height: number }>();
  /** True once the person has dragged or zoomed the map, or the map has homed in on their location. */
  const movedRef = useRef(false);
  const [me, setMe] = useState<Coords>();
  const [hidden, setHidden] = useState<ReadonlySet<LayerId>>(new Set());
  const [layersOpen, setLayersOpen] = useState(false);
  /** The saved place under the mouse or the last tap; its name shows in a small bubble. */
  const [named, setNamed] = useState<Place | null>(null);

  // Dragging, pinching and the mouse wheel are D3's zoom behaviour; this component only draws.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    /** The scale the mouse wheel is heading for while the map is still gliding there. */
    let wheelTarget: number | undefined;
    const behaviour = zoom<SVGSVGElement, unknown>()
      .translateExtent(DRAWING_BOX)
      .on("zoom", (event: { transform: ZoomTransform; sourceEvent: unknown }) => {
        if (event.sourceEvent) {
          movedRef.current = true;
          wheelTarget = undefined;
        }
        setView(event.transform);
      });
    zoomRef.current = behaviour;
    select(svg)
      .call(behaviour)
      .on("dblclick.zoom", null)
      // The mouse wheel glides to each new scale and settles, as map apps do, in place of
      // D3's own wheel step, which jumps. The amount per notch is D3's default.
      .on(
        "wheel.zoom",
        (event: WheelEvent) => {
          event.preventDefault();
          movedRef.current = true;
          const [closest, furthest] = behaviour.scaleExtent();
          const step = -event.deltaY * (event.deltaMode === 1 ? 0.05 : event.deltaMode ? 1 : 0.002) * (event.ctrlKey ? 10 : 1);
          wheelTarget = Math.min(furthest, Math.max(closest, (wheelTarget ?? zoomTransform(svg).k) * 2 ** step));
          select(svg)
            .transition()
            .duration(STEP_MS)
            .ease(easeCubicOut)
            .call(behaviour.scaleTo, wheelTarget, pointer(event, svg))
            .on("end", () => (wheelTarget = undefined));
        },
        { passive: false }
      );
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    );
    observer.observe(svg);
    return () => {
      observer.disconnect();
      select(svg).on(".zoom", null);
    };
  }, []);

  /** Moves the map so a box on the drawing fills the screen, inside the padding; gliding there when `glide` is set. */
  const show = useCallback(
    (box: [DrawingPoint, DrawingPoint], padding: Padding, closest = MAX_SCALE, glide = false) => {
      const svg = svgRef.current;
      const behaviour = zoomRef.current;
      if (!svg || !behaviour || !size) return;
      const [[x0, y0], [x1, y1]] = box;
      const roomX = size.width - padding.left - padding.right;
      const roomY = size.height - padding.top - padding.bottom;
      const scale = Math.min(roomX / Math.max(x1 - x0, 1), roomY / Math.max(y1 - y0, 1), closest);
      const x = padding.left + (roomX - (x1 - x0) * scale) / 2 - x0 * scale;
      const y = padding.top + (roomY - (y1 - y0) * scale) / 2 - y0 * scale;
      const view = zoomIdentity.translate(x, y).scale(scale);
      if (glide) select(svg).transition().duration(GLIDE_MS).ease(easeCubicInOut).call(behaviour.transform, view);
      else select(svg).call(behaviour.transform, view);
    },
    [size]
  );

  // The map cannot be zoomed out much past the whole island.
  useEffect(() => {
    if (!size) return;
    const wholeIsland = Math.min(size.width / ISLAND_BOX[1][0], size.height / ISLAND_BOX[1][1]);
    zoomRef.current?.scaleExtent([wholeIsland * 0.6, MAX_SCALE]);
  }, [size]);

  // Keep the right thing in view: both pins once there are two, otherwise the whole island until
  // the person moves the map. Runs again when the sheet grows or shrinks and the map changes size.
  useEffect(() => {
    if (pickup && dropoff) {
      const [a, b] = [toDrawing(pickup), toDrawing(dropoff)];
      show(
        [
          [Math.min(a[0], b[0]), Math.min(a[1], b[1])],
          [Math.max(a[0], b[0]), Math.max(a[1], b[1])]
        ],
        PINS_PADDING,
        CLOSE_UP,
        true
      );
    } else if (!movedRef.current) {
      show(ISLAND_BOX, ISLAND_PADDING);
    }
  }, [pickup, dropoff, show]);

  // The phone's location: asked for as the map opens, and again from the locate button.
  const onLocateRef = useRef(onLocate);
  onLocateRef.current = onLocate;
  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = { lat: position.coords.latitude, lng: position.coords.longitude };
        setMe(coords);
        onLocateRef.current?.(coords);
      },
      () => undefined,
      { enableHighAccuracy: true }
    );
  }, []);
  const wantsLocation = onLocate !== undefined;
  useEffect(() => {
    if (wantsLocation) locate();
  }, [wantsLocation, locate]);
  // Home in on the phone, unless it is nowhere near the island.
  useEffect(() => {
    if (!me || !isOnDrawing(me)) return;
    movedRef.current = true;
    const point = toDrawing(me);
    show([point, point], ISLAND_PADDING, CLOSE_UP, true);
  }, [me, show]);

  const onScreen = (coords: Coords) => view.apply(toDrawing(coords));
  const visiblePlaces = places.filter((place) => !hidden.has(place.kind));

  /** The saved place whose dot is under, or a finger's width from, a point on the screen, if any. */
  const placeAt = (event: { clientX: number; clientY: number }): { point: DrawingPoint; place: Place | null } => {
    const frame = svgRef.current?.getBoundingClientRect();
    const point: DrawingPoint = [event.clientX - (frame?.left ?? 0), event.clientY - (frame?.top ?? 0)];
    const place =
      visiblePlaces.find((candidate) => {
        const [x, y] = onScreen(candidate.coords);
        return Math.abs(x - point[0]) <= REACH && Math.abs(y - point[1]) <= REACH;
      }) ?? null;
    return { point, place };
  };

  const zoomBy = (factor: number) => {
    if (!svgRef.current || !zoomRef.current) return;
    movedRef.current = true;
    select(svgRef.current).transition().duration(STEP_MS).ease(easeCubicOut).call(zoomRef.current.scaleBy, factor);
  };

  const toggleLayer = (layer: LayerId) =>
    setHidden((current) => {
      const next = new Set(current);
      if (!next.delete(layer)) next.add(layer);
      return next;
    });

  const layerName = (layer: LayerId) => t(layer === "zones" ? "map.zones" : `places.kind.${layer}`);

  return (
    <div role="region" aria-label={t("map.label")} className="relative h-full w-full overflow-hidden bg-[#bfe3ef]">
      <svg
        ref={svgRef}
        className="h-full w-full touch-none select-none"
        style={{ cursor: named ? "pointer" : onPick ? "crosshair" : "grab" }}
        onPointerMove={(event) => {
          if (event.pointerType === "mouse") setNamed(placeAt(event).place);
        }}
        onClick={(event) => {
          // A tap on a saved place names it (a phone has no hover) and, on the booking screen,
          // chooses it; a tap anywhere else picks that point.
          const { point, place } = placeAt(event);
          setNamed(onPickPlace ? null : place);
          if (place) onPickPlace?.(place);
          else onPick?.(fromDrawing(view.invert(point)));
        }}
      >
        <g transform={view.toString()}>
          <g id="layer-land">
            <path d={ISLAND_PATH} fill="#eef4e4" stroke={BRAND} strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>
          {!hidden.has("zones") && (
            <g id="layer-zones">
              {shownZones.map((zone) => {
                const [cx, cy] = toDrawing(zone.centre);
                return (
                  <circle
                    key={zone.id}
                    cx={cx}
                    cy={cy}
                    r={zone.radiusMetres * UNITS_PER_METRE}
                    fill={BRAND}
                    fillOpacity={0.08}
                    stroke={BRAND}
                    strokeOpacity={0.5}
                    strokeWidth={1.5}
                    strokeDasharray="6 4"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </g>
          )}
        </g>

        {/* Names and dots keep their size on the screen however far the map is zoomed. */}
        {!hidden.has("zones") && (
          <g id="layer-zone-names" className="pointer-events-none">
            {shownZones.map((zone) => {
              const [x, y] = onScreen(zone.centre);
              const edge = zone.radiusMetres * UNITS_PER_METRE * view.k;
              return (
                zone.name && (
                  <text key={zone.id} x={x} y={y - edge - 5} textAnchor="middle" className="fill-brand-dark text-[11px] font-bold uppercase tracking-wide" opacity={0.75}>
                    {zone.name}
                  </text>
                )
              );
            })}
          </g>
        )}
        {PLACE_KINDS.filter((kind) => !hidden.has(kind)).map((kind) => (
          <g key={kind} id={`layer-${kind}`} className="pointer-events-none">
            {visiblePlaces
              .filter((place) => place.kind === kind)
              .map((place) => {
                const [x, y] = onScreen(place.coords);
                return (
                  <g key={place.id}>
                    <circle cx={x} cy={y} r={5} fill={KIND_COLOUR[kind]} stroke="#ffffff" strokeWidth={2} />
                    {view.k >= NAMES_FROM && named?.id !== place.id && (
                      <text x={x} y={y - 9} textAnchor="middle" className="fill-neutral-900 text-xs font-bold" stroke="#ffffff" strokeWidth={3} paintOrder="stroke">
                        {place.name}
                      </text>
                    )}
                  </g>
                );
              })}
          </g>
        ))}
      </svg>

      {/* Live things sit on top of the drawing: the tuk tuks, the pins and the phone's own position. */}
      {tukTuks.map((tukTuk) => (
        <Marker key={tukTuk.id} at={onScreen(tukTuk.coords)} anchor="centre">
          <div
            role="img"
            aria-label={t("map.tukTuk")}
            className={`flex items-center justify-center rounded-full bg-white shadow-md ${
              tukTuk.mine ? "h-10 w-10 border-2 border-accent text-xl" : "h-7 w-7 text-sm opacity-90"
            }`}
          >
            🛺
          </div>
        </Marker>
      ))}
      {me && isOnDrawing(me) && (
        <Marker at={onScreen(me)} anchor="centre">
          <div role="img" aria-label={t("map.me")} className="h-4 w-4 rounded-full border-2 border-white bg-sky-600 shadow ring-4 ring-sky-600/25" />
        </Marker>
      )}
      {named && (
        <Marker at={onScreen(named.coords)} anchor="bottom">
          <span className="mb-2.5 block whitespace-nowrap rounded-full bg-white px-3 py-1 text-sm font-bold text-neutral-900 shadow-md">{named.name}</span>
        </Marker>
      )}
      {newPin && (
        <Marker at={onScreen(newPin.coords)} anchor="bottom">
          <Pin label={newPin.name} colour="bg-neutral-900" round />
        </Marker>
      )}
      {pickup && (
        <Marker at={onScreen(pickup)} anchor="bottom">
          <Pin label={t("map.pickup")} colour="bg-brand" round />
        </Marker>
      )}
      {dropoff && (
        <Marker at={onScreen(dropoff)} anchor="bottom">
          <Pin label={t("map.dropoff")} colour="bg-neutral-900" />
        </Marker>
      )}

      <div className="absolute right-3 top-3 flex flex-col gap-2">
        <MapButton label={t("map.zoomIn")} onClick={() => zoomBy(1.6)}>
          <Plus className="h-5 w-5" aria-hidden />
        </MapButton>
        <MapButton label={t("map.zoomOut")} onClick={() => zoomBy(1 / 1.6)}>
          <Minus className="h-5 w-5" aria-hidden />
        </MapButton>
        {onLocate && (
          <MapButton label={t("map.locate")} onClick={locate}>
            <LocateFixed className="h-5 w-5" aria-hidden />
          </MapButton>
        )}
      </div>

      <div className="absolute left-3 top-3">
        <MapButton label={t("map.layers")} onClick={() => setLayersOpen(!layersOpen)} pressed={layersOpen}>
          <Layers className="h-5 w-5" aria-hidden />
        </MapButton>
        {layersOpen && (
          <fieldset className="mt-2 space-y-1 rounded-2xl bg-white p-3 text-sm font-semibold text-neutral-900 shadow-md">
            <legend className="sr-only">{t("map.layers")}</legend>
            {LAYERS.map((layer) => (
              <label key={layer} className="flex min-h-8 items-center gap-2">
                <input type="checkbox" checked={!hidden.has(layer)} onChange={() => toggleLayer(layer)} className="h-4 w-4 accent-brand" />
                {layer !== "zones" && <span className="h-2.5 w-2.5 rounded-full" style={{ background: KIND_COLOUR[layer] }} aria-hidden />}
                {layerName(layer)}
              </label>
            ))}
          </fieldset>
        )}
      </div>

      <p className="pointer-events-none absolute bottom-5 right-2 rounded bg-white/70 px-1.5 text-[10px] text-neutral-700">© OpenStreetMap</p>
    </div>
  );
}

/** Something placed at a point on the screen, over the drawing. Taps pass through it to the map. */
function Marker({ at: [x, y], anchor, children }: { at: DrawingPoint; anchor: "centre" | "bottom"; children: React.ReactNode }) {
  return (
    <div
      className="pointer-events-none absolute left-0 top-0"
      style={{ transform: `translate(${x}px, ${y}px) translate(-50%, ${anchor === "bottom" ? "-100%" : "-50%"})` }}
    >
      {children}
    </div>
  );
}

function MapButton({ label, onClick, pressed, children }: { label: string; onClick: () => void; pressed?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-neutral-900 shadow-md active:bg-neutral-100"
    >
      {children}
    </button>
  );
}

function Pin({ label, colour, round }: { label: string; colour: string; round?: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <span className={`${colour} whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold text-white shadow`}>{label}</span>
      <span className={`${colour} h-3 w-0.5`} />
      <span className={`${colour} h-3 w-3 border-2 border-white shadow ${round ? "rounded-full" : "rounded-xs"}`} />
    </div>
  );
}
