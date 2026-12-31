import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ShowMore, usePaged } from "../../components/Paged";
import { councilAccount, councilMonths, isRepeat, monthOf } from "../../data/councilShare";
import { useFormat } from "../../i18n/useFormat";
import {
  type SettingsProblem,
  confirmCouncilPayment,
  rejectCouncilPayment,
  saveCouncilSettings
} from "../../managers/councilManager";
import { useCouncilStore } from "../../stores/councilStore";
import { useDriversStore } from "../../stores/driversStore";
import { useRidesStore } from "../../stores/ridesStore";
import type { CouncilPayment } from "../../types";
import { smallCopyOf } from "../../utils/screenshot";
import { AdminPageFrame, Numbers } from "./AdminParts";

const STATUS_COLOUR: Record<CouncilPayment["status"], string> = {
  sent: "bg-amber-100 text-amber-900",
  confirmed: "bg-emerald-100 text-emerald-900",
  rejected: "bg-neutral-200 text-neutral-700"
};

/** The council's share of fares: who has paid, who owes, what came in each month, and the settings. */
export function CouncilPage() {
  const { t } = useTranslation();
  const { money, dateTime, monthName } = useFormat();
  const rides = useRidesStore((s) => s.rides);
  const drivers = useDriversStore((s) => s.drivers);
  const payments = useCouncilStore((s) => s.payments);
  const settings = useCouncilStore((s) => s.settings);
  const paged = usePaged(payments);

  const accounts = drivers.map((driver) => ({ driver, account: councilAccount(driver.id, rides, payments, settings) }));
  const months = councilMonths(rides, payments, settings);
  const thisMonth = months.find((m) => m.month === monthOf(new Date().toISOString()));
  const driverName = (driverId: string) => drivers.find((d) => d.id === driverId)?.name ?? driverId;

  return (
    <AdminPageFrame title={t("council.adminTitle")}>
      <Numbers
        numbers={[
          { label: t("council.kpi.fares"), value: money(thisMonth?.fares ?? 0) },
          { label: t("council.kpi.share", { percent: settings.sharePercent }), value: money(thisMonth?.share ?? 0) },
          { label: t("council.kpi.received"), value: money(thisMonth?.received ?? 0) },
          { label: t("council.kpi.owed"), value: money(accounts.reduce((total, { account }) => total + account.owed, 0)) }
        ]}
      />

      <Part title={t("council.drivers")}>
        <ul className="space-y-2">
          {accounts.map(({ driver, account }) => (
            <li key={driver.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="text-base font-bold">{driver.name}</span>
                <span className={`text-base font-extrabold ${account.overdue > 0 ? "text-rose-800" : ""}`}>
                  {account.owed > 0 ? t("council.owes", { amount: money(account.owed) }) : t("council.paidUp")}
                </span>
              </div>
              {account.overdue > 0 && (
                <div className="text-sm font-semibold text-rose-800">{t("council.overdue", { amount: money(account.overdue) })}</div>
              )}
              <div className="mt-1 text-sm text-neutral-600">
                {t("council.account", { fares: money(account.fares), share: money(account.share), paid: money(account.paid) })}
              </div>
              <div className="text-sm text-neutral-600">
                {account.lastPaidAt ? t("council.lastPaid", { when: dateTime(account.lastPaidAt) }) : t("council.neverPaid")}
              </div>
            </li>
          ))}
        </ul>
      </Part>

      <Part title={`${t("council.payments")} (${payments.length})`}>
        {payments.length === 0 ? (
          <p className="rounded-2xl bg-white p-4 text-sm text-neutral-600">{t("council.noPayments")}</p>
        ) : (
          <ul className="space-y-2">
            {paged.shown.map((payment) => (
              <li key={payment.id} className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-base font-bold">
                    {driverName(payment.driverId)} · {payment.amount.toLocaleString()} {payment.currency}
                  </span>
                  <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_COLOUR[payment.status]}`}>
                    {t(`council.status.${payment.status}`)}
                  </span>
                </div>
                <div className="mt-1 text-sm text-neutral-600">
                  {payment.id} · {dateTime(payment.sentAt)}
                  {payment.currency !== "USD" && ` · ${money(payment.amountUsd)}`}
                </div>
                <div className="text-sm text-neutral-600">
                  {payment.reference ? t("council.reference", { reference: payment.reference }) : t("council.noReference")}
                  {payment.dateOnReceipt && ` · ${payment.dateOnReceipt}`}
                </div>
                {isRepeat(payment, payments) && (
                  <div className="text-sm font-semibold text-rose-800">{t("council.repeat")}</div>
                )}
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm font-bold text-brand-dark">{t("council.showScreenshot")}</summary>
                  <img src={payment.screenshot} alt={t("council.screenshot")} className="mt-2 max-h-96 rounded-xl border border-neutral-200" />
                </details>
                <div className="mt-3 flex gap-2">
                  {payment.status !== "confirmed" && (
                    <button type="button" onClick={() => confirmCouncilPayment(payment.id)} className="btn-primary flex-1">
                      {t("council.confirm")}
                    </button>
                  )}
                  {payment.status !== "rejected" && (
                    <button type="button" onClick={() => rejectCouncilPayment(payment.id)} className="btn-danger flex-1">
                      {t("council.reject")}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <ShowMore {...paged} />
      </Part>

      <Part title={t("council.byMonth")}>
        {months.length === 0 ? (
          <p className="rounded-2xl bg-white p-4 text-sm text-neutral-600">{t("council.noMonths")}</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-neutral-600">
                  <th scope="col" className="px-4 py-2 font-bold">{t("council.month")}</th>
                  <th scope="col" className="px-2 py-2 text-right font-bold">{t("council.kpi.fares")}</th>
                  <th scope="col" className="px-2 py-2 text-right font-bold">{t("council.shareShort")}</th>
                  <th scope="col" className="px-4 py-2 text-right font-bold">{t("council.kpi.received")}</th>
                </tr>
              </thead>
              <tbody>
                {months.map((m) => (
                  <tr key={m.month} className="border-t border-neutral-200">
                    <th scope="row" className="px-4 py-2 text-left font-bold">{monthName(m.month)}</th>
                    <td className="px-2 py-2 text-right">{money(m.fares)}</td>
                    <td className="px-2 py-2 text-right">{money(m.share)}</td>
                    <td className="px-4 py-2 text-right font-bold">{money(m.received)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Part>

      <Settings key={JSON.stringify([settings.sharePercent, settings.khrPerUsd])} />
    </AdminPageFrame>
  );
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-bold text-neutral-600">{title}</h2>
      {children}
    </section>
  );
}

/** The share, the riel rate and the council's KHQR picture. */
function Settings() {
  const { t } = useTranslation();
  const settings = useCouncilStore((s) => s.settings);
  const [sharePercent, setSharePercent] = useState(settings.sharePercent);
  const [khrPerUsd, setKhrPerUsd] = useState(settings.khrPerUsd);
  const [problem, setProblem] = useState<SettingsProblem | null>(null);
  const [saved, setSaved] = useState(false);

  const save = (khqrImage = settings.khqrImage) => {
    const result = saveCouncilSettings({ sharePercent, khrPerUsd, khqrImage });
    setProblem(result);
    setSaved(!result);
  };

  return (
    <Part title={t("council.settings")}>
      <form
        className="space-y-3 rounded-2xl bg-white p-4 shadow-sm"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-sm font-bold text-neutral-700">
            {t("council.sharePercent")}
            <input
              type="number"
              min={0}
              max={100}
              step="any"
              value={Number.isNaN(sharePercent) ? "" : sharePercent}
              onChange={(event) => setSharePercent(event.target.valueAsNumber)}
              className="field mt-1"
            />
          </label>
          <label className="block text-sm font-bold text-neutral-700">
            {t("council.khrPerUsd")}
            <input
              type="number"
              min={1}
              step="any"
              value={Number.isNaN(khrPerUsd) ? "" : khrPerUsd}
              onChange={(event) => setKhrPerUsd(event.target.valueAsNumber)}
              className="field mt-1"
            />
          </label>
        </div>
        <button type="submit" className="btn-primary w-full">
          {t("council.saveSettings")}
        </button>
        {problem && (
          <p role="alert" className="text-sm font-semibold text-rose-800">
            {t(`council.settingsProblem.${problem}`)}
          </p>
        )}
        {saved && (
          <p role="status" className="text-sm font-semibold text-emerald-900">
            {t("council.settingsSaved")}
          </p>
        )}

        <div className="border-t border-neutral-200 pt-3">
          <p className="text-sm font-bold text-neutral-700">{t("council.khqr")}</p>
          {settings.khqrImage ? (
            <img src={settings.khqrImage} alt={t("council.khqr")} className="mt-2 w-full max-w-48 rounded-xl border border-neutral-200" />
          ) : (
            <p className="mt-1 text-sm text-neutral-600">{t("council.noKhqr")}</p>
          )}
          <label className="btn-quiet mt-2 w-full cursor-pointer">
            {t(settings.khqrImage ? "council.changeKhqr" : "council.addKhqr")}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) save(await smallCopyOf(file, 600));
              }}
            />
          </label>
        </div>
      </form>
    </Part>
  );
}
