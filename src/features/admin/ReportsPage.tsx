import { useTranslation } from "react-i18next";
import { useFormat } from "../../i18n/useFormat";
import { useReportsStore } from "../../stores/reportsStore";
import { AdminPageFrame } from "./AdminParts";

/** What riders and drivers have reported about rides. Staff deal with each one by hand. */
export function ReportsPage() {
  const { t } = useTranslation();
  const { dateTime } = useFormat();
  const reports = useReportsStore((s) => s.reports);

  return (
    <AdminPageFrame title={`${t("admin.reports")} (${reports.length})`}>
      {reports.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-sm text-neutral-600">{t("admin.noReports")}</p>
      ) : (
        <ul className="space-y-2">
          {reports.map((report) => (
            <li key={report.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-sm text-neutral-600">
                {t(`admin.reportBy.${report.by}`)} · {report.rideId} · {dateTime(report.createdAt)}
              </div>
              <p className="mt-1 text-base">{report.text}</p>
            </li>
          ))}
        </ul>
      )}
    </AdminPageFrame>
  );
}
