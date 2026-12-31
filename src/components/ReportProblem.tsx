import { useState } from "react";
import { Flag } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useReportsStore, type Report } from "../stores/reportsStore";

/** Lets a rider or a driver tell staff about a problem with a ride. Staff read reports by hand. */
export function ReportProblem({ rideId, by }: { rideId: string; by: Report["by"] }) {
  const { t } = useTranslation();
  const addReport = useReportsStore((s) => s.add);
  const [step, setStep] = useState<"closed" | "open" | "sent">("closed");
  const [text, setText] = useState("");

  if (step === "sent") {
    return (
      <p role="status" className="rounded-2xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
        {t("report.sent")}
      </p>
    );
  }

  if (step === "closed") {
    return (
      <button
        type="button"
        onClick={() => setStep("open")}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600 underline"
      >
        <Flag className="h-4 w-4" aria-hidden />
        {t("report.open")}
      </button>
    );
  }

  return (
    <form
      className="space-y-2 rounded-2xl bg-neutral-100 p-3"
      onSubmit={(event) => {
        event.preventDefault();
        addReport({ rideId, by, text: text.trim() });
        setStep("sent");
      }}
    >
      <label htmlFor={`report-${rideId}`} className="block text-sm font-bold">
        {t("report.label")}
      </label>
      <textarea
        id={`report-${rideId}`}
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={3}
        required
        className="w-full rounded-xl border border-neutral-300 bg-white p-2 text-base"
      />
      <div className="flex gap-2">
        <button type="submit" disabled={!text.trim()} className="btn-primary flex-1">
          {t("report.send")}
        </button>
        <button type="button" onClick={() => setStep("closed")} className="btn-quiet">
          {t("report.close")}
        </button>
      </div>
    </form>
  );
}
