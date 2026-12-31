import { useState } from "react";
import { useTranslation } from "react-i18next";
import { councilAccount } from "../../data/councilShare";
import { useFormat } from "../../i18n/useFormat";
import { type PaymentProblem, sendCouncilPayment } from "../../managers/councilManager";
import { useCouncilStore } from "../../stores/councilStore";
import { useRidesStore } from "../../stores/ridesStore";
import type { Currency } from "../../types";
import { readReceiptText } from "../../utils/receiptText";
import { readTextIn, smallCopyOf } from "../../utils/screenshot";

/** What the driver has picked and what the app read from it, before it is sent. */
interface Draft {
  screenshot: string;
  amount: string;
  currency: Currency;
  reference?: string;
  dateOnReceipt?: string;
}

/**
 * The driver's part of the council's share, in three steps: see what is owed, pay the council's
 * KHQR in their own bank app, send a screenshot of the payment.
 */
export function CouncilShare({ driverId }: { driverId: string }) {
  const { t } = useTranslation();
  const { money } = useFormat();
  const rides = useRidesStore((s) => s.rides);
  const payments = useCouncilStore((s) => s.payments);
  const settings = useCouncilStore((s) => s.settings);
  const account = councilAccount(driverId, rides, payments, settings);

  const [open, setOpen] = useState(false);
  const [reading, setReading] = useState(false);
  const [draft, setDraft] = useState<Draft>();
  const [problem, setProblem] = useState<PaymentProblem | "unreadable" | null>(null);
  const [sent, setSent] = useState(false);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setReading(true);
    setProblem(null);
    setSent(false);
    try {
      const screenshot = await smallCopyOf(file);
      // The picture is kept even when its text cannot be read; the driver then types the amount.
      const details = await readTextIn(file).then(readReceiptText, () => ({}) as ReturnType<typeof readReceiptText>);
      setDraft({
        screenshot,
        amount: details.amount?.toString() ?? "",
        currency: details.currency ?? "USD",
        reference: details.reference,
        dateOnReceipt: details.dateOnReceipt
      });
    } catch {
      setProblem("unreadable");
    } finally {
      setReading(false);
    }
  };

  const send = () => {
    if (!draft) return;
    const result = sendCouncilPayment(driverId, { ...draft, amount: Number(draft.amount) });
    setProblem(result);
    if (result) return;
    setDraft(undefined);
    setSent(true);
  };

  return (
    <section className="space-y-3 rounded-2xl border border-neutral-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-neutral-600">{t("council.title")}</h2>
          <p className={`text-xl font-extrabold ${account.overdue > 0 ? "text-rose-800" : ""}`}>
            {account.owed > 0 ? t("council.youOwe", { amount: money(account.owed) }) : t("council.allPaid")}
          </p>
          {account.overdue > 0 && (
            <p className="text-sm font-semibold text-rose-800">{t("council.overdue", { amount: money(account.overdue) })}</p>
          )}
        </div>
        {!open && (
          <button type="button" onClick={() => setOpen(true)} className="btn-primary shrink-0">
            {t("council.pay")}
          </button>
        )}
      </div>

      {open && (
        <div className="space-y-3">
          <p className="text-sm text-neutral-600">{t("council.steps", { percent: settings.sharePercent })}</p>
          {settings.khqrImage ? (
            <img src={settings.khqrImage} alt={t("council.khqr")} className="mx-auto w-full max-w-64 rounded-2xl border border-neutral-200" />
          ) : (
            <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-950">{t("council.noKhqr")}</p>
          )}

          <label className="btn-quiet w-full cursor-pointer">
            {t(reading ? "council.reading" : "council.pickScreenshot")}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={reading}
              onChange={(event) => {
                void pick(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>

          {draft && (
            <form
              className="space-y-2"
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
            >
              <img src={draft.screenshot} alt={t("council.screenshot")} className="mx-auto max-h-56 rounded-xl border border-neutral-200" />
              <p className="text-sm text-neutral-600">{t(draft.amount ? "council.checkAmount" : "council.typeAmount")}</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={draft.amount}
                  onChange={(event) => setDraft({ ...draft, amount: event.target.value })}
                  aria-label={t("council.amount")}
                  placeholder={t("council.amount")}
                  className="field"
                />
                <select
                  value={draft.currency}
                  onChange={(event) => setDraft({ ...draft, currency: event.target.value as Currency })}
                  aria-label={t("council.currency")}
                  className="h-12 rounded-2xl border border-neutral-300 bg-white px-3 text-base font-bold"
                >
                  <option value="USD">USD</option>
                  <option value="KHR">KHR</option>
                </select>
              </div>
              {draft.reference && <p className="text-sm text-neutral-600">{t("council.reference", { reference: draft.reference })}</p>}
              <button type="submit" className="btn-primary w-full">
                {t("council.send")}
              </button>
            </form>
          )}

          {problem && (
            <p role="alert" className="text-sm font-semibold text-rose-800">
              {t(`council.problem.${problem}`)}
            </p>
          )}
          {sent && (
            <p role="status" className="rounded-2xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
              {t("council.sent")}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
