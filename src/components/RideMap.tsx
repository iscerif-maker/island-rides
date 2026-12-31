import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import type { Polygon } from "geojson";
import type { GeolocateControl as GeolocateControlInstance } from "maplibre-gl";
import { GeolocateControl, Layer, Map, Marker, NavigationControl, Source, type MapRef } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
// MapLibre's own setup step for Vite: the map is told where its worker file is.
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import kohRong from "../data/kohRong.json";
import { ISLAND_BOUNDS, ZONES, zoneOutline } from "../data/zones";
import type { Coords } from "../types";

// A free OpenStreetMap style from OpenFreeMap. No key is needed.
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const BRAND = "#0f766e";

/** The map cannot be dragged or zoomed out past this box, so nobody gets lost at sea. */
const AROUND_ISLAND: [number, number, number, number] = [
  ISLAND_BOUNDS[0] - 0.15,
  ISLAND_BOUNDS[1] - 0.15,
  ISLAND_BOUNDS[2] + 0.15,
  ISLAND_BOUNDS[3] + 0.15
];

const ISLAND_GEOJSON = { type: "Feature" as const, properties: {}, geometry: kohRong as Polygon };

const ZONES_GEOJSON = {
  type: "FeatureCollection" as const,
  features: ZONES.map((zone) => ({
    type: "Feature" as const,
    properties: { id: zone.id },
    geometry: { type: "Polygon" as const, coordinates: [zoneOutline(zone)] }
  }))
};

const placesGeoJson = (places: { coords: Coords; name: string }[]) => ({
  type: "FeatureCollection" as const,
  features: places.map((place) => ({
    type: "Feature" as const,
    properties: { name: place.name },
    geometry: { type: "Point" as const, coordinates: [place.coords.lng, place.coords.lat] }
  }))
});

interface RideMapProps {
  pickup?: Coords;
  dropoff?: Coords;
  tukTuks?: { id: string; coords: Coords; mine?: boolean }[];
  /** Named places to show as dots with their names. The one marked `isNew` is drawn as a pin. */
  places?: { id: string; coords: Coords; name: string; isNew?: boolean }[];
  /** When given, a tap on the map calls this with the point tapped. */
  onPick?: (coords: Coords) => void;
  /**
   * When given, the map asks for the phone's location as it opens, homes in on it, shows it as
   * a blue dot and calls this with it. With no location the map simply stays on the island.
   */
  onLocate?: (coords: Coords) => void;
}

/** The real map of the island, with the village zones shaded and pins on top. It draws no routes. */
export function RideMap({ pickup, dropoff, tukTuks = [], places = [], onPick, onLocate }: RideMapProps) {
  const { t } = useTranslation();
  const mapRef = useRef<MapRef>(null);
  const locateRef = useRef<GeolocateControlInstance>(null);

  // Keep both pins in view. Runs again when the sheet grows or shrinks and the map changes size.
  const showBothPins = useCallback(() => {
    if (!pickup || !dropoff) return;
    mapRef.current?.fitBounds(
      [
        [Math.min(pickup.lng, dropoff.lng), Math.min(pickup.lat, dropoff.lat)],
        [Math.max(pickup.lng, dropoff.lng), Math.max(pickup.lat, dropoff.lat)]
      ],
      { padding: { top: 80, bottom: 50, left: 60, right: 60 }, maxZoom: 13, duration: 600 }
    );
  }, [pickup, dropoff]);
  useEffect(showBothPins, [showBothPins]);

  return (
    <div role="region" aria-label={t("map.label")} className="h-full w-full">
      <Map
        ref={mapRef}
        mapStyle={MAP_STYLE}
        workerUrl={workerUrl}
        attributionControl={{ compact: true }}
        initialViewState={{ bounds: ISLAND_BOUNDS, fitBoundsOptions: { padding: 28 } }}
        maxBounds={AROUND_ISLAND}
        onLoad={() => {
          showBothPins();
          locateRef.current?.trigger();
        }}
        onResize={showBothPins}
        cursor={onPick ? "crosshair" : "grab"}
        onClick={onPick && ((event) => onPick({ lat: event.lngLat.lat, lng: event.lngLat.lng }))}
      >
        <NavigationControl position="top-right" showCompass={false} />
        {onLocate && (
          <GeolocateControl
            ref={locateRef}
            position="top-right"
            positionOptions={{ enableHighAccuracy: true }}
            fitBoundsOptions={{ maxZoom: 15 }}
            onGeolocate={(event) => onLocate({ lat: event.coords.latitude, lng: event.coords.longitude })}
          />
        )}

        {/* The island's outline is part of the app, so it shows at once, before the map tiles arrive. */}
        <Source id="island" type="geojson" data={ISLAND_GEOJSON}>
          <Layer id="island-edge" type="line" paint={{ "line-color": BRAND, "line-width": 1.5 }} />
        </Source>

        <Source id="zones" type="geojson" data={ZONES_GEOJSON}>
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
        <Source id="places" type="geojson" data={placesGeoJson(places.filter((place) => !place.isNew))}>
          <Layer
            id="places-dot"
            type="circle"
            paint={{ "circle-radius": 5, "circle-color": BRAND, "circle-stroke-color": "#ffffff", "circle-stroke-width": 2 }}
          />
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
