import { useState } from "react";
import { MessageCircle, Phone, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";
import { MapScreen } from "../../components/MapScreen";
import { ReportProblem } from "../../components/ReportProblem";
import { RideMap } from "../../components/RideMap";
import { RideSummary } from "../../components/RideSummary";
import { cancelRide, rateRide } from "../../managers/rideManager";
import { useDriversStore } from "../../stores/driversStore";
import { isActive, useRidesStore } from "../../stores/ridesStore";
import type { Driver, Ride } from "../../types";

/** The rider follows one ride here: who is coming, what to pay, and how it went. */
export function RideTrackerPage() {
  const { t } = useTranslation();
  const { rideId } = useParams();
  const ride = useRidesStore((s) => s.rides.find((r) => r.id === rideId));
  const driver = useDriversStore((s) => s.drivers.find((d) => d.id === ride?.driverId));

  if (!ride) {
    return (
      <div className="p-6 text-center">
        <p className="mb-4 text-base">{t("track.notFound")}</p>
        <Link to="/rider" className="btn-primary">
          {t("track.bookAnother")}
        </Link>
      </div>
    );
  }

  const canCancel = ride.status === "requested" || ride.status === "driver_on_the_way";

  return (
    <MapScreen
      label={t(`status.${ride.status}`)}
      map={
        <RideMap
          pickup={ride.pickup.coords}
          dropoff={ride.dropoff.coords}
          tukTuks={driver && isActive(ride) ? [{ id: driver.id, coords: driver.location, mine: true }] : []}
        />
      }
    >
      <div className="space-y-4">
        <div aria-live="polite">
          <p className="text-xs font-semibold text-neutral-500">{ride.id}</p>
          <h1 className="text-xl font-extrabold">{t(`track.headline.${ride.status}`)}</h1>
          {ride.status === "requested" && ride.hadBreakdown && (
            <p className="mt-1 text-sm text-amber-800">{t("track.breakdown")}</p>
          )}
        </div>

        {driver && <DriverCard driver={driver} showContact={isActive(ride)} />}

        <RideSummary ride={ride} />
        {isActive(ride) && <p className="text-sm text-neutral-600">{t("common.payDriver")}</p>}

        {ride.status === "completed" && driver && <Rating ride={ride} driverName={driver.name} />}

        {canCancel && (
          <button type="button" onClick={() => cancelRide(ride.id)} className="btn-danger w-full">
            {t("track.cancel")}
          </button>
        )}
        {!isActive(ride) && (
          <Link to="/rider" className="btn-primary w-full">
            {t("track.bookAnother")}
          </Link>
        )}
        {ride.driverId && <ReportProblem rideId={ride.id} by="rider" />}
      </div>
    </MapScreen>
  );
}

function DriverCard({ driver, showContact }: { driver: Driver; showContact: boolean }) {
  const { t } = useTranslation();
  const digits = driver.phone.replace(/\D/g, "");
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 p-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xl" aria-hidden>
          🛺
        </span>
        <div className="min-w-0">
          <div className="text-base font-extrabold">{driver.name}</div>
          <div className="truncate text-sm text-neutral-600">{driver.vehicle}</div>
        </div>
      </div>
      {showContact && (
        <div className="flex shrink-0 gap-2">
          <a href={`tel:+${digits}`} aria-label={t("common.call", { name: driver.name })} className="icon-button">
            <Phone className="h-5 w-5" aria-hidden />
          </a>
          <a
            href={`https://wa.me/${digits}`}
            target="_blank"
            rel="noreferrer"
            aria-label={t("common.whatsapp", { name: driver.name })}
            className="icon-button"
          >
            <MessageCircle className="h-5 w-5" aria-hidden />
          </a>
        </div>
      )}
    </div>
  );
}

function Rating({ ride, driverName }: { ride: Ride; driverName: string }) {
  const { t } = useTranslation();
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState("");

  if (ride.rating) {
    return (
      <p className="rounded-2xl bg-neutral-100 p-3 text-sm font-semibold">
        {t("track.rated", { count: ride.rating.stars })}
      </p>
    );
  }

  return (
    <form
      className="space-y-2 rounded-2xl bg-neutral-100 p-3"
      onSubmit={(event) => {
        event.preventDefault();
        rateRide(ride.id, stars, review);
      }}
    >
      <p className="text-sm font-bold">{t("track.rateTitle", { name: driverName })}</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setStars(n)}
            aria-label={t("track.stars", { count: n })}
            aria-pressed={stars === n}
            className="p-1"
          >
            <Star className={`h-8 w-8 ${n <= stars ? "fill-accent text-accent" : "text-neutral-300"}`} aria-hidden />
          </button>
        ))}
      </div>
      <textarea
        value={review}
        onChange={(event) => setReview(event.target.value)}
        rows={2}
        placeholder={t("track.reviewPlaceholder")}
        aria-label={t("track.review")}
        className="field"
      />
      <button type="submit" disabled={stars === 0} className="btn-primary w-full">
        {t("track.sendRating")}
      </button>
    </form>
  );
}
