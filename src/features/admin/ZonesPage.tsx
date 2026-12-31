import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { MapScreen } from "../../components/MapScreen";
import { RideMap } from "../../components/RideMap";
import { ZONE_RADIUS_LIMITS } from "../../data/zones";
import { type ZoneProblem, removeZone, saveZone } from "../../managers/zoneManager";
import { useZonesStore } from "../../stores/zonesStore";
import type { Coords, Zone } from "../../types";

const NEW_ZONE_RADIUS_KM = 1.5;

/**
 * Staff keep the village zones here. To add one: tap its centre on the map, type its name, set its
 * radius. To change one: tap it in the list, then move its centre, rename it or resize it.
 * The map shows the change before it is saved.
 */
export function ZonesPage() {
  const { t } = useTranslation();
  const zones = useZonesStore((s) => s.zones);
  /** The zone being changed; none while adding a new one. */
  const [editingId, setEditingId] = useState<string>();
  const [centre, setCentre] = useState<Coords>();
  const [name, setName] = useState("");
  const [radiusKm, setRadiusKm] = useState(NEW_ZONE_RADIUS_KM);
  const [problem, setProblem] = useState<ZoneProblem | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const startNew = () => {
    setEditingId(undefined);
    setCentre(undefined);
    setName("");
    setRadiusKm(NEW_ZONE_RADIUS_KM);
    setProblem(null);
  };
  const startEditing = (zone: Zone) => {
    setEditingId(zone.id);
    setCentre(zone.centre);
    setName(zone.name);
    setRadiusKm(zone.radiusMetres / 1000);
    setProblem(null);
    // The list is below the form, so bring the form back into view.
    formRef.current?.scrollIntoView({ block: "start" });
  };

  // What the map shows: the saved zones, with the one in the form drawn as it would be if saved.
  const others = zones.filter((zone) => zone.id !== editingId);
  const draft = centre && { id: "draft", centre, radiusMetres: radiusKm * 1000 };
  const dots = [
    ...others.map((zone) => ({ id: zone.id, name: zone.name, coords: zone.centre })),
    ...(centre ? [{ id: "draft", name: name.trim() || t("zones.newZone"), coords: centre, isNew: true }] : [])
  ];

  return (
    <MapScreen
      label={t("zones.title")}
      map={
        <RideMap
          zones={draft ? [...others, draft] : others}
          places={dots}
          onPick={(coords) => {
            setCentre(coords);
            setProblem(null);
          }}
        />
      }
    >
      <form
        ref={formRef}
        className="space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          const result = saveZone({ name, centre, radiusMetres: radiusKm * 1000 }, editingId);
          setProblem(result);
          if (!result) startNew();
        }}
      >
        <h1 className="text-xl font-extrabold">{t("zones.title")}</h1>
        <p className="text-sm text-neutral-600">{t(editingId ? "zones.howToChange" : "zones.howToAdd")}</p>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t("zones.name")}
          aria-label={t("zones.name")}
          className="field"
        />
        <label className="block">
          <span className="flex items-baseline justify-between text-sm font-bold text-neutral-700">
            {t("zones.radius")}
            <span className="text-base font-extrabold text-neutral-900">{t("zones.km", { km: radiusKm })}</span>
          </span>
          <input
            type="range"
            min={ZONE_RADIUS_LIMITS.min / 1000}
            max={5}
            step={0.1}
            value={radiusKm}
            onChange={(event) => setRadiusKm(event.target.valueAsNumber)}
            className="h-11 w-full accent-brand"
          />
        </label>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary flex-1">
            {t(editingId ? "zones.save" : "zones.add")}
          </button>
          {(editingId || centre) && (
            <button type="button" onClick={startNew} className="btn-quiet">
              {t("zones.cancel")}
            </button>
          )}
        </div>
        {problem && (
          <p role="alert" className="text-sm font-semibold text-rose-800">
            {t(`zones.problem.${problem}`)}
          </p>
        )}
      </form>

      <ul className="mt-4 divide-y divide-neutral-200">
        {zones.map((zone) => (
          <li key={zone.id} className="flex items-center justify-between gap-3 py-1">
            <button
              type="button"
              onClick={() => startEditing(zone)}
              aria-pressed={zone.id === editingId}
              className={`min-w-0 flex-1 rounded-xl px-2 py-2 text-left ${zone.id === editingId ? "bg-brand-soft" : ""}`}
            >
              <span className="block truncate text-base font-bold">{zone.name}</span>
              <span className="block text-sm text-neutral-600">{t("zones.km", { km: zone.radiusMetres / 1000 })}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!window.confirm(t("zones.removeConfirm", { name: zone.name }))) return;
                removeZone(zone.id);
                if (zone.id === editingId) startNew();
              }}
              aria-label={t("zones.remove", { name: zone.name })}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-rose-800"
            >
              <Trash2 className="h-5 w-5" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </MapScreen>
  );
}
