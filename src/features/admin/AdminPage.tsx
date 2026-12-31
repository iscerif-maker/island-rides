import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { StatusBadge } from "../../components/RideSummary";
import { useFormat } from "../../i18n/useFormat";
import { resetDemoData } from "../../managers/rideManager";
import { useDriversStore } from "../../stores/driversStore";
import { useReportsStore } from "../../stores/reportsStore";
import { activeRideOf, isActive, useRidesStore } from "../../stores/ridesStore";

/** Staff see everything here: reports to deal with by hand, every ride, every driver. */
export function AdminPage() {
  const { t } = useTranslation();
  const { money, dateTime } = useFormat();
  const rides = useRidesStore((s) => s.rides);
  const drivers = useDriversStore((s) => s.drivers);
  const reports = useReportsStore((s) => s.reports);

  const completed = rides.filter((r) => r.status === "completed");
  const numbers = [
    { label: t("admin.kpi.rides"), value: rides.length },
    { label: t("admin.kpi.active"), value: rides.filter(isActive).length },
    { label: t("admin.kpi.fares"), value: money(completed.reduce((sum, r) => sum + r.fare, 0)) },
    { label: t("admin.kpi.driversOnline"), value: `${drivers.filter((d) => d.isOnline).length}/${drivers.length}` }
  ];
  const driverName = (driverId?: string) => drivers.find((d) => d.id === driverId)?.name ?? t("admin.noDriver");

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl space-y-5 p-4">
        <h1 className="text-xl font-extrabold">{t("admin.title")}</h1>

        <dl className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {numbers.map((n) => (
            <div key={n.label} className="rounded-2xl bg-white px-4 py-3 shadow-sm">
              <dt className="text-xs text-neutral-600">{n.label}</dt>
              <dd className="text-xl font-extrabold">{n.value}</dd>
            </div>
          ))}
        </dl>

        <Section title={`${t("admin.reports")} (${reports.length})`}>
          {reports.length === 0 ? (
            <p className="rounded-2xl bg-white p-4 text-sm text-neutral-600">{t("admin.noReports")}</p>
          ) : (
            reports.map((report) => (
              <li key={report.id} className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="text-sm text-neutral-600">
                  {t(`admin.reportBy.${report.by}`)} · {report.rideId} · {dateTime(report.createdAt)}
                </div>
                <p className="mt-1 text-base">{report.text}</p>
              </li>
            ))
          )}
        </Section>

        <Section title={t("admin.rides")}>
          {rides.map((ride) => (
            <li key={ride.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="text-base font-bold">
                  {t("common.rideRoute", { from: t(`zones.${ride.pickup.zoneId}`), to: t(`zones.${ride.dropoff.zoneId}`) })}
                </span>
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
        </Section>

        <Section title={t("admin.drivers")}>
          {drivers.map((driver) => {
            const ride = activeRideOf(driver.id, rides);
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
                  {driver.vehicle} · {t("driver.ridesToday")}: {driver.ridesToday} · {money(driver.earnedToday)}
                </div>
              </li>
            );
          })}
        </Section>

        <button
          type="button"
          onClick={() => window.confirm(t("admin.resetConfirm")) && resetDemoData()}
          className="btn-quiet w-full"
        >
          {t("admin.reset")}
        </button>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-bold text-neutral-600">{title}</h2>
      <ul className="space-y-2">{children}</ul>
    </section>
  );
}
