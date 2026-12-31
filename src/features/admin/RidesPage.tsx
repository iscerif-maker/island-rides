import { useTranslation } from "react-i18next";
import { ShowMore, usePaged } from "../../components/Paged";
import { StatusBadge, useRideRoute } from "../../components/RideSummary";
import { useFormat } from "../../i18n/useFormat";
import { resetDemoData } from "../../managers/rideManager";
import { useDriversStore } from "../../stores/driversStore";
import { isActive, useRidesStore } from "../../stores/ridesStore";
import { AdminPageFrame, Numbers } from "./AdminParts";

/** Every ride on the island, newest first. */
export function RidesPage() {
  const { t } = useTranslation();
  const { money, dateTime } = useFormat();
  const rideRoute = useRideRoute();
  const rides = useRidesStore((s) => s.rides);
  const drivers = useDriversStore((s) => s.drivers);
  const paged = usePaged(rides);

  const completed = rides.filter((r) => r.status === "completed");
  const driverName = (driverId?: string) => drivers.find((d) => d.id === driverId)?.name ?? t("admin.noDriver");

  return (
    <AdminPageFrame title={t("admin.rides")}>
      <Numbers
        numbers={[
          { label: t("admin.kpi.rides"), value: rides.length },
          { label: t("admin.kpi.active"), value: rides.filter(isActive).length },
          { label: t("admin.kpi.fares"), value: money(completed.reduce((sum, r) => sum + r.fare, 0)) }
        ]}
      />

      <div>
        <ul className="space-y-2">
          {paged.shown.map((ride) => (
            <li key={ride.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="text-base font-bold">{rideRoute(ride)}</span>
                <StatusBadge status={ride.status} />
              </div>
              <div className="mt-1 text-sm text-neutral-600">
                {ride.id} · {dateTime(ride.createdAt)} · {money(ride.fare)}
              </div>
              <div className="text-sm text-neutral-600">
                {ride.riderName} → {driverName(ride.driverId)}
              </div>
            </li>
          ))}
        </ul>
        <ShowMore {...paged} />
      </div>

      <button
        type="button"
        onClick={() => window.confirm(t("admin.resetConfirm")) && resetDemoData()}
        className="btn-quiet w-full"
      >
        {t("admin.reset")}
      </button>
    </AdminPageFrame>
  );
}
