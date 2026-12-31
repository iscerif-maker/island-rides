import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ShowMore, usePaged } from "../../components/Paged";
import { useFormat } from "../../i18n/useFormat";
import { archiveReport, reopenReport } from "../../managers/reportManager";
import { useReportsStore } from "../../stores/reportsStore";
import { AdminPageFrame } from "./AdminParts";

const FILTERS = ["new", "archived"] as const;

/** What riders and drivers have reported about rides. Staff deal with each one by hand, then archive it. */
export function ReportsPage() {
  const { t } = useTranslation();
  const { dateTime } = useFormat();
  const reports = useReportsStore((s) => s.reports);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("new");

  const counts = { new: reports.filter((r) => !r.archived).length, archived: reports.filter((r) => r.archived).length };
  const paged = usePaged(reports.filter((r) => r.archived === (filter === "archived")));

  return (
    <AdminPageFrame title={t("admin.reports")}>
      <div className="flex gap-2">
        {FILTERS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
            className={`h-11 flex-1 rounded-full text-sm font-bold ${
              filter === key ? "bg-brand text-white" : "border border-neutral-300 bg-white text-neutral-700"
            }`}
          >
            {t(`admin.reportFilter.${key}`)} ({counts[key]})
          </button>
        ))}
      </div>

      {paged.shown.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-sm text-neutral-600">{t("admin.noReports")}</p>
      ) : (
        <ul className="space-y-2">
          {paged.shown.map((report) => (
            <li key={report.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-sm text-neutral-600">
                {t(`admin.reportBy.${report.by}`)} · {report.rideId} · {dateTime(report.createdAt)}
              </div>
              <p className="mt-1 text-base">{report.text}</p>
              <button
                type="button"
                onClick={() => (report.archived ? reopenReport(report.id) : archiveReport(report.id))}
                className="btn-quiet mt-3"
              >
                {t(report.archived ? "admin.reopenReport" : "admin.archiveReport")}
              </button>
            </li>
          ))}
        </ul>
      )}
      <ShowMore {...paged} />
    </AdminPageFrame>
  );
}
