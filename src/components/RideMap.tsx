import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Polygon } from "geojson";
import type { GeolocateControl as GeolocateControlInstance } from "maplibre-gl";
import {
  GeolocateControl,
  Layer,
  Map,
  Marker,
  NavigationControl,
  Popup,
  Source,
  type MapLayerMouseEvent,
  type MapRef
} from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
// MapLibre's own setup step for Vite: the map is told where its worker file is.
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import kohRong from "../data/kohRong.json";
import { ISLAND_BOUNDS, zoneOutline } from "../data/zones";
import { useZonesStore } from "../stores/zonesStore";
import type { Coords, Zone } from "../types";

// A free OpenStreetMap style from OpenFreeMap. No key is needed.
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const BRAND = "#0f766e";

/** Room left around the island. More at the bottom, where the sheet's edge and the map credit sit. */
const ISLAND_PADDING = { top: 24, left: 24, right: 24, bottom: 60 };

/** The map cannot be dragged or zoomed out past this box, so nobody gets lost at sea. */
const AROUND_ISLAND: [number, number, number, number] = [
  ISLAND_BOUNDS[0] - 0.15,
  ISLAND_BOUNDS[1] - 0.15,
  ISLAND_BOUNDS[2] + 0.15,
  ISLAND_BOUNDS[3] + 0.15
];

const ISLAND_GEOJSON = { type: "Feature" as const, properties: {}, geometry: kohRong as Polygon };

type ZoneShape = Pick<Zone, "id" | "centre" | "radiusMetres">;

const zonesGeoJson = (zones: ZoneShape[]) => ({
  type: "FeatureCollection" as const,
  features: zones.map((zone) => ({
    type: "Feature" as const,
    properties: { id: zone.id },
    geometry: { type: "Polygon" as const, coordinates: [zoneOutline(zone)] }
  }))
});

const placesGeoJson = (places: { coords: Coords; name: string }[]) => ({
  type: "FeatureCollection" as const,
  features: places.map((place) => ({
    type: "Feature" as const,
    properties: { name: place.name },
    geometry: { type: "Point" as const, coordinates: [place.coords.lng, place.coords.lat] }
  }))
});

/** How far, in screen pixels, a mouse or finger may be from a dot and still count as on it. */
const REACH = 14;

/** The saved place whose dot is under, or a finger's width from, a mouse or tap event, if any. */
function placeUnder(event: MapLayerMouseEvent): { name: string; coords: Coords } | null {
  // The dots are not on the map until its style has loaded, which is slow on a weak connection.
  if (!event.target.getLayer("places-dot")) return null;
  const { x, y } = event.point;
  const [feature] = event.target.queryRenderedFeatures(
    [
      [x - REACH, y - REACH],
      [x + REACH, y + REACH]
    ],
    { layers: ["places-dot"] }
  );
  if (feature?.geometry.type !== "Point") return null;
  const [lng, lat] = feature.geometry.coordinates;
  return { name: String(feature.properties.name), coords: { lat, lng } };
}

interface RideMapProps {
  pickup?: Coords;
  dropoff?: Coords;
  tukTuks?: { id: string; coords: Coords; mine?: boolean }[];
  /** Named places to show as dots with their names. The one marked `isNew` is drawn as a pin. */
  places?: { id: string; coords: Coords; name: string; isNew?: boolean }[];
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

/** The real map of the island, with the village zones shaded and pins on top. It draws no routes. */
export function RideMap({ pickup, dropoff, tukTuks = [], places = [], zones, onPick, onLocate }: RideMapProps) {
  const { t } = useTranslation();
  const savedZones = useZonesStore((s) => s.zones);
  const shadedZones = useMemo(() => zonesGeoJson(zones ?? savedZones), [zones, savedZones]);
  const mapRef = useRef<MapRef>(null);
  const locateRef = useRef<GeolocateControlInstance>(null);
  /** The saved place under the mouse or the last tap; its name shows in a small bubble. */
  const [namedPlace, setNamedPlace] = useState<{ name: string; coords: Coords } | null>(null);

  const savedPlaces = useMemo(() => placesGeoJson(places.filter((place) => !place.isNew)), [places]);

  /** True once the person has dragged or zoomed the map, or the map has homed in on their location. */
  const movedRef = useRef(false);

  // Keep the right thing in view: both pins once there are two, otherwise the whole island until
  // the person moves the map. Runs again when the sheet grows or shrinks and the map changes size.
  const showBothPins = useCallback(() => {
    if (pickup && dropoff) {
      mapRef.current?.fitBounds(
        [
          [Math.min(pickup.lng, dropoff.lng), Math.min(pickup.lat, dropoff.lat)],
          [Math.max(pickup.lng, dropoff.lng), Math.max(pickup.lat, dropoff.lat)]
        ],
        { padding: { top: 80, bottom: 50, left: 60, right: 60 }, maxZoom: 13, duration: 600 }
      );
    } else if (!movedRef.current) {
      mapRef.current?.fitBounds(ISLAND_BOUNDS, { padding: ISLAND_PADDING, duration: 0 });
    }
  }, [pickup, dropoff]);
  useEffect(showBothPins, [showBothPins]);

  return (
    <div role="region" aria-label={t("map.label")} className="h-full w-full">
      <Map
        ref={mapRef}
        mapStyle={MAP_STYLE}
        workerUrl={workerUrl}
        attributionControl={{ compact: true }}
        initialViewState={{ bounds: ISLAND_BOUNDS, fitBoundsOptions: { padding: ISLAND_PADDING } }}
        maxBounds={AROUND_ISLAND}
        onLoad={() => {
          showBothPins();
          locateRef.current?.trigger();
        }}
        onResize={showBothPins}
        onMoveStart={(event) => {
          if (event.originalEvent) movedRef.current = true;
        }}
        cursor={namedPlace ? "pointer" : onPick ? "crosshair" : "grab"}
        onMouseMove={(event) => setNamedPlace(placeUnder(event))}
        onClick={(event) => {
          // A tap on a saved place names it (a phone has no hover); a tap anywhere else picks that point.
          const place = placeUnder(event);
          setNamedPlace(place);
          if (!place) onPick?.({ lat: event.lngLat.lat, lng: event.lngLat.lng });
        }}
      >
        {namedPlace && (
          <Popup longitude={namedPlace.coords.lng} latitude={namedPlace.coords.lat} anchor="bottom" offset={10} closeButton={false} closeOnClick={false}
            className="place-bubble"
          >
            <span className="text-sm font-bold text-neutral-900">{namedPlace.name}</span>
          </Popup>
        )}

        <NavigationControl position="top-right" showCompass={false} />
        {onLocate && (
          <GeolocateControl
            ref={locateRef}
            position="top-right"
            positionOptions={{ enableHighAccuracy: true }}
            fitBoundsOptions={{ maxZoom: 15 }}
            onGeolocate={(event) => {
              movedRef.current = true;
              onLocate({ lat: event.coords.latitude, lng: event.coords.longitude });
            }}
          />
        )}

        {/* The island's outline is part of the app, so it shows at once, before the map tiles arrive. */}
        <Source id="island" type="geojson" data={ISLAND_GEOJSON}>
          <Layer id="island-edge" type="line" paint={{ "line-color": BRAND, "line-width": 1.5 }} />
        </Source>

        <Source id="zones" type="geojson" data={shadedZones}>
          <Layer id="zones-fill" type="fill" paint={{ "fill-color": BRAND, "fill-opacity": 0.08 }} />
          <Layer id="zones-edge" type="line" paint={{ "line-color": BRAND, "line-opacity": 0.5, "line-width": 1.5, "line-dasharray": [3, 2] }} />
        </Source>

        {tukTuks.map((tukTuk) => (
          <Marker key={tukTuk.id} longitude={tukTuk.coords.lng} latitude={tukTuk.coords.lat}>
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

        {/* Saved places: every dot always shows; a name shows above its dot wherever it fits
            without covering another name, so more names appear as the map is zoomed in. */}
        <Source id="places" type="geojson" data={savedPlaces}>
          <Layer
            id="places-dot"
            type="circle"
            paint={{ "circle-radius": 5, "circle-color": BRAND, "circle-stroke-color": "#ffffff", "circle-stroke-width": 2 }}
          />
        </Source>
        {/* The names have a source of their own, so the dots do not wait for the map's fonts. */}
        <Source id="place-names" type="geojson" data={savedPlaces}>
          <Layer
            id="places-name"
            type="symbol"
            layout={{
              "text-field": ["get", "name"],
              "text-font": ["Noto Sans Bold"],
              "text-size": 12,
              "text-anchor": "bottom",
              "text-offset": [0, -0.7],
              "text-max-width": 9
            }}
            paint={{ "text-color": "#134e4a", "text-halo-color": "#ffffff", "text-halo-width": 2 }}
          />
        </Source>

        {places
          .filter((place) => place.isNew)
          .map((place) => (
            <Marker key={place.id} longitude={place.coords.lng} latitude={place.coords.lat} anchor="bottom">
              <Pin label={place.name} colour="bg-neutral-900" round />
            </Marker>
          ))}

        {pickup && (
          <Marker longitude={pickup.lng} latitude={pickup.lat} anchor="bottom">
            <Pin label={t("map.pickup")} colour="bg-brand" round />
          </Marker>
        )}
        {dropoff && (
          <Marker longitude={dropoff.lng} latitude={dropoff.lat} anchor="bottom">
            <Pin label={t("map.dropoff")} colour="bg-neutral-900" />
          </Marker>
        )}
      </Map>
    </div>
  );
}

function Pin({ label, colour, round }: { label: string; colour: string; round?: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <span className={`${colour} rounded-full px-2 py-0.5 text-[11px] font-bold text-white shadow`}>{label}</span>
      <span className={`${colour} h-3 w-0.5`} />
      <span className={`${colour} h-3 w-3 border-2 border-white shadow ${round ? "rounded-full" : "rounded-xs"}`} />
    </div>
  );
}
