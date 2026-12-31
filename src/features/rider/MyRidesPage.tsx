import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { ShowMore, usePaged } from "../../components/Paged";
import { StatusBadge, useRideRoute } from "../../components/RideSummary";
import { useFormat } from "../../i18n/useFormat";
import { useRiderStore } from "../../stores/riderStore";
import { useRidesStore } from "../../stores/ridesStore";

/** The rides booked from this phone, newest first. */
export function MyRidesPage() {
  const { t } = useTranslation();
  const { money, dateTime } = useFormat();
  const rideRoute = useRideRoute();
  const phone = useRiderStore((s) => s.profile.phone);
  const rides = useRidesStore((s) => s.rides);
  const paged = usePaged(rides.filter((r) => r.riderPhone === phone));

  return (
    <div className="mx-auto h-full max-w-md overflow-y-auto p-4">
      <h1 className="mb-3 text-xl font-extrabold">{t("myRides.title")}</h1>
      {paged.shown.length === 0 ? (
        <div className="rounded-2xl bg-white p-6 text-center">
          <p className="mb-4 text-base text-neutral-600">{t("myRides.empty")}</p>
          <Link to="/rider" className="btn-primary">
            {t("myRides.bookFirst")}
          </Link>
        </div>
      ) : (
        <ul className="space-y-2">
          {paged.shown.map((ride) => (
            <li key={ride.id}>
              <Link to={`/rider/rides/${ride.id}`} className="block rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-base font-bold">{rideRoute(ride)}</span>
                  <StatusBadge status={ride.status} />
                </div>
                <div className="mt-1 text-sm text-neutral-600">
                  {dateTime(ride.createdAt)} · {money(ride.fare)}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <ShowMore {...paged} />
    </div>
  );
}
