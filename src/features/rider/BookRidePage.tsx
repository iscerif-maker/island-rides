import { useState } from "react";
import { LocateFixed, MapPin, Minus, Plus, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { MapScreen } from "../../components/MapScreen";
import { RideMap } from "../../components/RideMap";
import { MAX_PASSENGERS, zoneAt } from "../../data/zones";
import { useFormat } from "../../i18n/useFormat";
import { searchPlaces } from "../../managers/placeManager";
import { BookingError, type BookingProblem, bookRide, quoteRide } from "../../managers/rideManager";
import { saveRiderDetails } from "../../managers/riderManager";
import { useDriversStore } from "../../stores/driversStore";
import { usePlacesStore } from "../../stores/placesStore";
import { useRiderStore } from "../../stores/riderStore";
import type { Coords } from "../../types";

type Field = "pickup" | "dropoff";

/** The rider's home: drop a pickup pin and a destination pin, see the fixed fare, book. */
export function BookRidePage() {
  const { t } = useTranslation();
  const { money } = useFormat();
  const navigate = useNavigate();
  const profile = useRiderStore((s) => s.profile);
  const drivers = useDriversStore((s) => s.drivers);
  const places = usePlacesStore((s) => s.places);
  const [search, setSearch] = useState("");
  const found = searchPlaces(places, search);

  const [pins, setPins] = useState<Partial<Record<Field, Coords>>>({});
  const [placeNames, setPlaceNames] = useState<Partial<Record<Field, string>>>({});
  const [field, setField] = useState<Field>("pickup");
  const [passengers, setPassengers] = useState(1);
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState<BookingProblem | "location" | null>(null);

  const { pickup, dropoff } = pins;
  const quote = pickup && dropoff ? quoteRide(pickup, dropoff) : null;
  const shownProblem = problem ?? (quote && !quote.ok ? quote.problem : null);
  const hasDetails = profile.name.trim() !== "" && profile.phone.trim() !== "";
  // Ask for name and phone only if they were missing when the page opened, and keep the boxes while typing.
  const [askDetails] = useState(!hasDetails);

  /** `placeName` is given when the pin came from the search, so the row can show it. */
  const setPin = (target: Field, coords: Coords, placeName?: string) => {
    setProblem(null);
    setPins((current) => ({ ...current, [target]: coords }));
    setPlaceNames((current) => ({ ...current, [target]: placeName }));
    setField(target === "pickup" ? "dropoff" : "pickup");
  };

  const useMyLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => setPin("pickup", { lat: position.coords.latitude, lng: position.coords.longitude }),
      () => setProblem("location")
    );
  };

  const book = () => {
    if (!pickup || !dropoff) return;
    try {
      const ride = bookRide({ riderName: profile.name.trim(), riderPhone: profile.phone.trim(), pickup, dropoff, passengers, note });
      void navigate(`/rider/rides/${ride.id}`);
    } catch (error) {
      if (!(error instanceof BookingError)) throw error;
      setProblem(error.problem);
    }
  };

  const rows: { key: Field; label: string; prompt: string; dot: string }[] = [
    { key: "pickup", label: t("common.pickup"), prompt: t("book.choosePickup"), dot: "rounded-full bg-brand" },
    { key: "dropoff", label: t("common.dropoff"), prompt: t("book.chooseDropoff"), dot: "rounded-xs bg-neutral-900" }
  ];

  return (
    <MapScreen
      label={t("book.title")}
      map={
        <RideMap
          pickup={pickup}
          dropoff={dropoff}
          tukTuks={drivers.filter((d) => d.isOnline).map((d) => ({ id: d.id, coords: d.location }))}
          onPick={(coords) => setPin(field, coords)}
        />
      }
    >
      <h1 className="mb-3 text-xl font-extrabold">{t("book.title")}</h1>

      <div className="overflow-hidden rounded-2xl border border-neutral-200">
        {rows.map((row) => {
          const coords = pins[row.key];
          const zone = coords && zoneAt(coords);
          return (
            <button
              key={row.key}
              type="button"
              onClick={() => setField(row.key)}
              aria-pressed={field === row.key}
              className={`flex w-full items-center gap-3 border-b border-neutral-200 px-4 py-3 text-left last:border-b-0 ${
                field === row.key ? "bg-brand-soft" : "bg-white"
              }`}
            >
              <span className={`h-2.5 w-2.5 shrink-0 ${row.dot}`} aria-hidden />
              <span className="min-w-0">
                <span className="block text-xs text-neutral-500">{row.label}</span>
                <span className={`block truncate text-base ${coords ? "font-bold" : "text-neutral-500"}`}>
                  {!coords
                    ? row.prompt
                    : // The place's name, then its zone; once only when both are the same words.
                      [...new Set([placeNames[row.key], zone ? t(`zones.${zone.id}`) : t("book.outsideZones")])]
                        .filter(Boolean)
                        .join(" · ")}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {!quote?.ok && (
        <div className="mt-3 space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t(`book.search.${field}`)}
              aria-label={t(`book.search.${field}`)}
              className="field pl-10"
            />
          </div>
          {search.trim() !== "" && (
            <ul className="overflow-hidden rounded-2xl border border-neutral-200">
              {found.length === 0 && <li className="px-4 py-3 text-sm text-neutral-600">{t("book.noPlaces")}</li>}
              {found.map((place) => (
                <li key={place.id} className="border-b border-neutral-200 last:border-b-0">
                  <button
                    type="button"
                    onClick={() => {
                      setPin(field, place.coords, place.name);
                      setSearch("");
                    }}
                    className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left text-base font-semibold"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-brand" aria-hidden />
                    {place.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {field === "pickup" && (
            <button type="button" onClick={useMyLocation} className="chip">
              <LocateFixed className="h-4 w-4" aria-hidden />
              {t("book.useMyLocation")}
            </button>
          )}
        </div>
      )}

      <div aria-live="polite">
        {shownProblem && (
          <p className="mt-3 rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-900">
            {shownProblem === "location" ? t("book.locationFailed") : t(`book.problem.${shownProblem}`, { max: MAX_PASSENGERS })}
          </p>
        )}
      </div>

      {quote?.ok && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold">{t("book.passengers")}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPassengers((n) => n - 1)}
                disabled={passengers <= 1}
                aria-label={t("book.fewerPassengers")}
                className="stepper"
              >
                <Minus className="h-4 w-4" aria-hidden />
              </button>
              <span className="w-4 text-center text-base font-extrabold" aria-live="polite">
                {passengers}
              </span>
              <button
                type="button"
                onClick={() => setPassengers((n) => n + 1)}
                disabled={passengers >= MAX_PASSENGERS}
                aria-label={t("book.morePassengers")}
                className="stepper"
              >
                <Plus className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>

          <input
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={t("book.notePlaceholder")}
            aria-label={t("book.notePlaceholder")}
            className="field"
          />


          {!hasDetails && <p className="text-sm text-neutral-600">{t("book.detailsNeeded")}</p>}
          {askDetails && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                autoComplete="name"
                value={profile.name}
                onChange={(event) => saveRiderDetails({ name: event.target.value, phone: profile.phone })}
                placeholder={t("book.yourName")}
                aria-label={t("book.yourName")}
                className="field"
              />
              <input
                type="tel"
                autoComplete="tel"
                value={profile.phone}
                onChange={(event) => saveRiderDetails({ name: profile.name, phone: event.target.value })}
                placeholder={t("book.phone")}
                aria-label={t("book.phone")}
                className="field"
              />
            </div>
          )}

          {/* Always in view at the bottom of the sheet, however long the sheet gets. */}
          <div className="sticky bottom-0 -mx-4 -mb-4 space-y-2 bg-white px-4 pb-4 pt-2">
            <button type="button" onClick={book} disabled={!hasDetails} className="btn-primary w-full">
              {t("book.confirm", { price: money(quote.fare) })}
            </button>
            <p className="text-center text-xs text-neutral-600">{t("common.payDriver")}</p>
          </div>
        </div>
      )}
    </MapScreen>
  );
}
