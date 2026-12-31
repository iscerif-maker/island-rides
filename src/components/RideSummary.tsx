import { useTranslation } from "react-i18next";
import { useFormat } from "../i18n/useFormat";
import type { Ride, RideStatus } from "../types";

const STATUS_COLOUR: Record<RideStatus, string> = {
  requested: "bg-amber-100 text-amber-900",
  driver_on_the_way: "bg-sky-100 text-sky-900",
  on_trip: "bg-brand-soft text-brand-dark",
  completed: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-neutral-200 text-neutral-700"
};

export function StatusBadge({ status }: { status: RideStatus }) {
  const { t } = useTranslation();
  return (
    <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_COLOUR[status]}`}>
      {t(`status.${status}`)}
    </span>
  );
}

/** A ride's route in words, such as "Koh Touch to Sok San". */
export function useRideRoute() {
  const { t } = useTranslation();
  return (ride: Ride) => t("common.rideRoute", { from: ride.pickup.zoneName, to: ride.dropoff.zoneName });
}

/** Where a ride goes from and to, the rider's note, how many people, and the fixed fare. */
export function RideSummary({ ride }: { ride: Ride }) {
  const { t } = useTranslation();
  const { money } = useFormat();
  const stops = [
    { label: t("common.pickup"), zoneName: ride.pickup.zoneName, dot: "rounded-full bg-brand" },
    { label: t("common.dropoff"), zoneName: ride.dropoff.zoneName, dot: "rounded-xs bg-neutral-900" }
  ];

  return (
    <div className="space-y-3">
      <dl className="space-y-1.5">
        {stops.map(({ label, zoneName, dot }) => (
          <div key={label} className="flex items-center gap-3">
            <span className={`h-2.5 w-2.5 shrink-0 ${dot}`} aria-hidden />
            <dt className="sr-only">{label}</dt>
            <dd className="text-base font-bold">{zoneName}</dd>
          </div>
        ))}
      </dl>
      {ride.note && <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-950">“{ride.note}”</p>}
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-neutral-600">
          {t("common.fare")} · {t("common.passengers", { count: ride.passengers })}
        </span>
        <span className="text-2xl font-extrabold">{money(ride.fare)}</span>
      </div>
    </div>
  );
}
