import { useState } from "react";
import { LocateFixed, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";
import { MapScreen } from "../../components/MapScreen";
import { ReportProblem } from "../../components/ReportProblem";
import { RideMap } from "../../components/RideMap";
import { RideSummary } from "../../components/RideSummary";
import { useFormat } from "../../i18n/useFormat";
import { setDriverOnline, shareDriverLocation, switchDriver } from "../../managers/driverManager";
import { acceptRide, completeRide, releaseRide, reportBreakdown, startTrip } from "../../managers/rideManager";
import { councilAccount, driverToday } from "../../data/councilShare";
import { useCouncilStore } from "../../stores/councilStore";
import { useDriversStore } from "../../stores/driversStore";
import { activeRideOf, useRidesStore } from "../../stores/ridesStore";
import type { Driver, Ride } from "../../types";
import { CouncilShare } from "./CouncilShare";

/** The driver's one screen: go online, take a request, then one big button per step of the ride. */
export function DriverPage() {
  const { t } = useTranslation();
  const drivers = useDriversStore((s) => s.drivers);
  const currentDriverId = useDriversStore((s) => s.currentDriverId);
  const rides = useRidesStore((s) => s.rides);
  const driver = drivers.find((d) => d.id === currentDriverId) ?? drivers[0];
  const ride = activeRideOf(driver.id, rides);
  const requests = rides.filter((r) => r.status === "requested");
  // A driver switched off for unpaid council share sees no requests and cannot go online.
  const council = useCouncilStore();
  const blocked = councilAccount(driver.id, rides, council.payments, council.settings).blocked;

  return (
    <MapScreen
      label={t(driver.isOnline ? "driver.online" : "driver.offline")}
      map={
        <RideMap
          pickup={ride?.pickup.coords}
          dropoff={ride?.dropoff.coords}
          tukTuks={[{ id: driver.id, coords: driver.location, mine: true }]}
        />
      }
    >
      {ride ? (
        <CurrentRide ride={ride} />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-xl font-extrabold">{t(driver.isOnline ? "driver.online" : "driver.offline")}</h1>
            <button
              type="button"
              onClick={() => setDriverOnline(driver.id, !driver.isOnline)}
              disabled={blocked && !driver.isOnline}
              className={`${driver.isOnline ? "btn-quiet" : "btn-primary"} disabled:opacity-50`}
            >
              {t(driver.isOnline ? "driver.goOffline" : "driver.goOnline")}
            </button>
          </div>
          {driver.isOnline && !blocked && <Requests requests={requests} driverId={driver.id} />}
          <CouncilShare key={driver.id} driverId={driver.id} />
          <Today driver={driver} rides={rides} />
          <label className="flex items-center justify-between gap-3 text-sm text-neutral-600">
            {t("driver.drivingAs")}
            <select
              value={driver.id}
              onChange={(event) => switchDriver(event.target.value)}
              className="h-10 rounded-full border border-neutral-300 bg-white px-3 text-sm font-bold text-neutral-900"
            >
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </MapScreen>
  );
}

/** The driver's day so far, and a button to put their real position on the map. */
function Today({ driver, rides }: { driver: Driver; rides: Ride[] }) {
  const { t } = useTranslation();
  const { money } = useFormat();
  const today = driverToday(driver.id, rides);
  const [locationFailed, setLocationFailed] = useState(false);

  const shareLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationFailed(false);
        shareDriverLocation(driver.id, { lat: position.coords.latitude, lng: position.coords.longitude });
      },
      () => setLocationFailed(true)
    );
  };

  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-neutral-100 px-4 py-3">
          <dt className="text-xs text-neutral-600">{t("driver.ridesToday")}</dt>
          <dd className="text-xl font-extrabold">{today.rides}</dd>
        </div>
        <div className="rounded-2xl bg-neutral-100 px-4 py-3">
          <dt className="text-xs text-neutral-600">{t("driver.earnedToday")}</dt>
          <dd className="text-xl font-extrabold">{money(today.earned)}</dd>
        </div>
      </dl>
      <button type="button" onClick={shareLocation} className="chip">
        <LocateFixed className="h-4 w-4" aria-hidden />
        {t("driver.shareLocation")}
      </button>
      {locationFailed && (
        <p role="alert" className="text-sm font-semibold text-rose-800">
          {t("driver.locationFailed")}
        </p>
      )}
    </div>
  );
}

function Requests({ requests, driverId }: { requests: Ride[]; driverId: string }) {
  const { t } = useTranslation();
  return (
    <section aria-live="polite" aria-label={t("driver.requests")}>
      {requests.length === 0 ? (
        <p className="rounded-2xl bg-neutral-100 p-4 text-sm text-neutral-600">{t("driver.noRequests")}</p>
      ) : (
        <ul className="space-y-3">
          {requests.map((request) => (
            <li key={request.id} className="space-y-3 rounded-2xl border border-neutral-200 p-4">
              {request.hadBreakdown && <p className="text-sm font-bold text-amber-800">{t("driver.rescue")}</p>}
              <RideSummary ride={request} />
              <button type="button" onClick={() => acceptRide(request.id, driverId)} className="btn-primary w-full">
                {t("driver.accept")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function CurrentRide({ ride }: { ride: Ride }) {
  const { t } = useTranslation();
  const { money } = useFormat();
  const onTrip = ride.status === "on_trip";

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold" aria-live="polite">
        {t(onTrip ? "driver.onTrip" : "driver.goToPickup")}
      </h1>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 p-3">
        <div className="min-w-0">
          <div className="text-base font-extrabold">{ride.riderName}</div>
          <div className="text-sm text-neutral-600">{ride.id}</div>
        </div>
        <a
          href={`tel:+${ride.riderPhone.replace(/\D/g, "")}`}
          aria-label={t("common.call", { name: ride.riderName })}
          className="icon-button"
        >
          <Phone className="h-5 w-5" aria-hidden />
        </a>
      </div>

      <RideSummary ride={ride} />
      <p className="text-sm text-neutral-600">{t("driver.collect", { price: money(ride.fare) })}</p>

      <button type="button" onClick={() => (onTrip ? completeRide(ride.id) : startTrip(ride.id))} className="btn-primary w-full">
        {t(onTrip ? "driver.finish" : "driver.startTrip")}
      </button>

      <div className="flex gap-2">
        {!onTrip && (
          <button type="button" onClick={() => releaseRide(ride.id)} className="btn-quiet flex-1">
            {t("driver.giveBack")}
          </button>
        )}
        <button
          type="button"
          onClick={() => window.confirm(t("driver.breakdownConfirm")) && reportBreakdown(ride.id)}
          className="btn-danger flex-1"
        >
          {t("driver.breakdown")}
        </button>
      </div>
      <ReportProblem rideId={ride.id} by="driver" />
    </div>
  );
}
