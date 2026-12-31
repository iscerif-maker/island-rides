import type { CouncilPayment, CouncilSettings, Ride } from "../types";
import { toCents } from "./money";

/**
 * The council's share: a part of every completed fare goes to the island's council.
 * Drivers pay it themselves, daily, by KHQR. These are the sums; they change nothing.
 */

/** The starting settings. The riel rate is a placeholder for staff to set. */
export const SEED_COUNCIL_SETTINGS: CouncilSettings = { sharePercent: 10, khrPerUsd: 4000 };

/**
 * A day's share is due that same day. A driver who has still not paid it two days later
 * (the day itself and the day after have both gone by) is blocked until they pay.
 */
export const DAYS_UNPAID_BEFORE_BLOCK = 2;

/** The hour of the evening (24-hour clock) when a driver who has not paid that day is reminded. */
export const REMINDER_HOUR = 21;

/** The start of the local day a time falls on. */
function startOfDay(time: Date): Date {
  return new Date(time.getFullYear(), time.getMonth(), time.getDate());
}

/** The local month a time falls in, as `2026-12`. */
export function monthOf(isoTime: string): string {
  const time = new Date(isoTime);
  return `${time.getFullYear()}-${String(time.getMonth() + 1).padStart(2, "0")}`;
}

/** When a completed ride's share became due: the time it was finished. */
const finishedAt = (ride: Ride) => ride.completedAt ?? ride.createdAt;

const isCompleted = (ride: Ride) => ride.status === "completed";
const counts = (payment: CouncilPayment) => payment.status !== "rejected";
const sum = (amounts: number[]) => toCents(amounts.reduce((total, amount) => total + amount, 0));

/** A driver's day so far: the rides they finished today and the fares riders paid them for those. */
export function driverToday(driverId: string, rides: Ride[], now = new Date()): { rides: number; earned: number } {
  const today = startOfDay(now).getTime();
  const finished = rides.filter(
    (ride) => ride.driverId === driverId && isCompleted(ride) && new Date(finishedAt(ride)).getTime() >= today
  );
  return { rides: finished.length, earned: sum(finished.map((ride) => ride.fare)) };
}

export interface CouncilAccount {
  /** Fares of the driver's completed rides. */
  fares: number;
  /** The council's share of those fares. */
  share: number;
  /** What the driver has sent that staff have not rejected. */
  paid: number;
  /** Share still to pay. Never below zero. */
  owed: number;
  /** The part of `owed` that is from before today. */
  overdue: number;
  /** True when a day's share is still unpaid two days later. A blocked driver cannot take rides. */
  blocked: boolean;
  /** ISO time of the driver's latest payment that counts. */
  lastPaidAt?: string;
}

/** Where one driver stands with the council at `now`. */
export function councilAccount(
  driverId: string,
  rides: Ride[],
  payments: CouncilPayment[],
  settings: CouncilSettings,
  now = new Date()
): CouncilAccount {
  const share = (fares: number) => toCents((fares * settings.sharePercent) / 100);
  const completed = rides.filter((ride) => ride.driverId === driverId && isCompleted(ride));
  const today = startOfDay(now).getTime();
  const mine = payments.filter((payment) => payment.driverId === driverId && counts(payment));

  const fares = sum(completed.map((ride) => ride.fare));
  const faresBefore = (time: number) =>
    sum(completed.filter((ride) => new Date(finishedAt(ride)).getTime() < time).map((ride) => ride.fare));
  const faresBeforeToday = faresBefore(today);
  const blockFrom = new Date(today);
  blockFrom.setDate(blockFrom.getDate() - (DAYS_UNPAID_BEFORE_BLOCK - 1));
  const paid = sum(mine.map((payment) => payment.amountUsd));

  return {
    fares,
    share: share(fares),
    paid,
    owed: Math.max(0, toCents(share(fares) - paid)),
    overdue: Math.max(0, toCents(share(faresBeforeToday) - paid)),
    blocked: share(faresBefore(blockFrom.getTime())) > paid,
    lastPaidAt: mine.map((payment) => payment.sentAt).sort().at(-1)
  };
}

export interface CouncilMonth {
  /** The month, as `2026-12`. */
  month: string;
  fares: number;
  share: number;
  /** Payments sent in the month that staff have not rejected. */
  received: number;
}

/** Fares, the council's share and what came in, month by month, newest first. */
export function councilMonths(rides: Ride[], payments: CouncilPayment[], settings: CouncilSettings): CouncilMonth[] {
  const months = new Map<string, { fares: number; received: number }>();
  const monthFor = (month: string) => months.get(month) ?? months.set(month, { fares: 0, received: 0 }).get(month)!;

  for (const ride of rides.filter(isCompleted)) monthFor(monthOf(finishedAt(ride))).fares += ride.fare;
  for (const payment of payments.filter(counts)) monthFor(monthOf(payment.sentAt)).received += payment.amountUsd;

  return [...months.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([month, { fares, received }]) => ({
      month,
      fares: toCents(fares),
      share: toCents((fares * settings.sharePercent) / 100),
      received: toCents(received)
    }));
}

/** An amount in US dollars, whichever currency it was paid in. */
export function inUsd(amount: number, currency: CouncilPayment["currency"], settings: CouncilSettings): number {
  return toCents(currency === "KHR" ? amount / settings.khrPerUsd : amount);
}

/** True when another payment that counts already used this payment's reference number. */
export function isRepeat(payment: CouncilPayment, payments: CouncilPayment[]): boolean {
  return (
    payment.reference !== undefined &&
    payments.some((other) => other.id !== payment.id && counts(other) && other.reference === payment.reference)
  );
}
