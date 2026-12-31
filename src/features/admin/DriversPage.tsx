import { useTranslation } from "react-i18next";
import { driverToday } from "../../data/councilShare";
import { useFormat } from "../../i18n/useFormat";
import { useDriversStore } from "../../stores/driversStore";
import { activeRideOf, useRidesStore } from "../../stores/ridesStore";
import { AdminPageFrame, Numbers } from "./AdminParts";
import { InviteDrivers } from "./InviteDrivers";

/** Every driver: who is online, who is on a ride, and their day so far. */
export function DriversPage() {
  const { t } = useTranslation();
  const { money } = useFormat();
  const drivers = useDriversStore((s) => s.drivers);
  const rides = useRidesStore((s) => s.rides);

  return (
    <AdminPageFrame title={t("admin.drivers")}>
      <Numbers
        numbers={[
          { label: t("admin.kpi.driversOnline"), value: `${drivers.filter((d) => d.isOnline).length}/${drivers.length}` },
          { label: t("admin.kpi.driversOnRide"), value: drivers.filter((d) => activeRideOf(d.id, rides)).length }
        ]}
      />

      <InviteDrivers />

      <ul className="space-y-2">
        {drivers.map((driver) => {
          const ride = activeRideOf(driver.id, rides);
          const today = driverToday(driver.id, rides);
          return (
            <li key={driver.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="text-base font-bold">{driver.name}</span>
                <span className="text-sm font-semibold text-neutral-600">
                  {ride
                    ? t("admin.driverOnRide", { ride: ride.id })
                    : t(driver.isOnline ? "admin.driverFree" : "admin.driverOffline")}
                </span>
              </div>
              <div className="mt-1 text-sm text-neutral-600">
                {[driver.vehicle, driver.phone, driver.email].filter(Boolean).join(" · ")}
              </div>
              <div className="text-sm text-neutral-600">
                {t("driver.ridesToday")}: {today.rides} · {money(today.earned)}
              </div>
            </li>
          );
        })}
      </ul>
    </AdminPageFrame>
  );
}
