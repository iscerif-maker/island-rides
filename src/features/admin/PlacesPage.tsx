import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { MapScreen } from "../../components/MapScreen";
import { ShowMore, usePaged } from "../../components/Paged";
import { RideMap } from "../../components/RideMap";
import { zoneIn } from "../../data/zones";
import { type PlaceProblem, addPlace, removePlace } from "../../managers/placeManager";
import { usePlacesStore } from "../../stores/placesStore";
import { useZonesStore } from "../../stores/zonesStore";
import { type Coords, PLACE_KINDS, type PlaceKind } from "../../types";

/** Staff add the businesses riders can search for: tap the spot on the map, type the name, pick its kind, add. */
export function PlacesPage() {
  const { t } = useTranslation();
  const places = usePlacesStore((s) => s.places);
  const zones = useZonesStore((s) => s.zones);
  const paged = usePaged(places);
  const [point, setPoint] = useState<Coords>();
  const [name, setName] = useState("");
  const [kind, setKind] = useState<PlaceKind>("place");
  const [problem, setProblem] = useState<PlaceProblem | null>(null);

  const shown = point ? [...places, { id: "new", name: name.trim() || t("places.newPoint"), coords: point, isNew: true }] : places;

  return (
    <MapScreen
      label={t("places.title")}
      map={
        <RideMap
          places={shown}
          onPick={(coords) => {
            setPoint(coords);
            setProblem(null);
          }}
        />
      }
    >
      <form
        className="space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          const result = addPlace(name, point, kind);
          setProblem(result);
          if (result) return;
          setName("");
          setPoint(undefined);
        }}
      >
        <h1 className="text-xl font-extrabold">{t("places.title")}</h1>
        <p className="text-sm text-neutral-600">{t("places.howTo")}</p>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t("places.name")}
          aria-label={t("places.name")}
          className="field"
        />
        <div className="flex gap-2">
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value as PlaceKind)}
            aria-label={t("places.kindLabel")}
            className="h-12 min-w-0 flex-1 rounded-2xl border border-neutral-300 bg-white px-3 text-base"
          >
            {PLACE_KINDS.map((option) => (
              <option key={option} value={option}>
                {t(`places.kind.${option}`)}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary shrink-0">
            {t("places.add")}
          </button>
        </div>
        {problem && (
          <p role="alert" className="text-sm font-semibold text-rose-800">
            {t(`places.problem.${problem}`)}
          </p>
        )}
      </form>

      <ul className="mt-4 divide-y divide-neutral-200">
        {paged.shown.map((place) => (
          <li key={place.id} className="flex items-center justify-between gap-3 py-2">
            <div className="min-w-0">
              <div className="truncate text-base font-bold">{place.name}</div>
              <div className="text-sm text-neutral-600">
                {t(`places.kind.${place.kind}`)} · {zoneIn(zones, place.coords)?.name ?? t("book.outsideZones")}
              </div>
            </div>
            <button
              type="button"
              onClick={() => removePlace(place.id)}
              aria-label={t("places.remove", { name: place.name })}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-rose-800"
            >
              <Trash2 className="h-5 w-5" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <ShowMore {...paged} />
    </MapScreen>
  );
}
