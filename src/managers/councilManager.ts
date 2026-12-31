import { councilAccount, inUsd } from "../data/councilShare";
import { useCouncilStore } from "../stores/councilStore";
import { useRidesStore } from "../stores/ridesStore";
import type { CouncilSettings, Currency } from "../types";

/** The rules for the council's share: drivers send in payments, staff confirm or reject them. */

export type PaymentProblem = "amount";

export interface PaymentDraft {
  amount: number;
  currency: Currency;
  reference?: string;
  dateOnReceipt?: string;
}

/** True when the driver has left a day's share unpaid for two days. They cannot take rides until they pay. */
export function isDriverBlocked(driverId: string, now = new Date()): boolean {
  const { payments, settings } = useCouncilStore.getState();
  return councilAccount(driverId, useRidesStore.getState().rides, payments, settings, now).blocked;
}

/** A driver sends in the details of a payment. Returns what is missing, or `null` when sent. */
export function sendCouncilPayment(driverId: string, draft: PaymentDraft): PaymentProblem | null {
  if (!Number.isFinite(draft.amount) || draft.amount <= 0) return "amount";
  const { add, settings } = useCouncilStore.getState();
  add({
    driverId,
    amount: draft.amount,
    currency: draft.currency,
    amountUsd: inUsd(draft.amount, draft.currency, settings),
    reference: draft.reference?.trim() || undefined,
    dateOnReceipt: draft.dateOnReceipt?.trim() || undefined
  });
  return null;
}

/** Staff have checked the council's bank account and the money is there. */
export function confirmCouncilPayment(paymentId: string) {
  useCouncilStore.getState().setStatus(paymentId, "confirmed");
}

/** Staff do not accept the payment. It is kept, but no longer counts as paid. */
export function rejectCouncilPayment(paymentId: string) {
  useCouncilStore.getState().setStatus(paymentId, "rejected");
}

export type SettingsProblem = "sharePercent" | "khrPerUsd";

/** Staff change the share, the riel rate or the council's KHQR picture. Returns what is wrong, or `null` when saved. */
export function saveCouncilSettings(settings: CouncilSettings): SettingsProblem | null {
  if (!Number.isFinite(settings.sharePercent) || settings.sharePercent < 0 || settings.sharePercent > 100) return "sharePercent";
  if (!Number.isFinite(settings.khrPerUsd) || settings.khrPerUsd <= 0) return "khrPerUsd";
  useCouncilStore.getState().setSettings(settings);
  return null;
}
