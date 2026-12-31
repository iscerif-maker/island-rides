import { useTranslation } from "react-i18next";
import { StatusBadge } from "../../components/RideSummary";
import { useFormat } from "../../i18n/useFormat";
import { resetDemoData } from "../../managers/rideManager";
import { useDriversStore } from "../../stores/driversStore";
import { useReportsStore } from "../../stores/reportsStore";
import { isActive, useRidesStore } from "../../stores/ridesStore";
import { AdminPageFrame, Numbers, Section } from "./AdminParts";

/** Every ride, and the reports about rides that staff deal with by hand. */
export function RidesPage() {
  const { t } = useTranslation();
  const { money, dateTime } = useFormat();
  const rides = useRidesStore((s) => s.rides);
  const drivers = useDriversStore((s) => s.drivers);
  const reports = useReportsStore((s) => s.reports);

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

      <Section title={t("admin.allRides")}>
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
