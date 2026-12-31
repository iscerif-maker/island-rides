import { beforeEach, describe, expect, test } from "bun:test";
import { councilAccount, councilMonths, isRepeat } from "../data/councilShare";
import {
  confirmCouncilPayment,
  rejectCouncilPayment,
  saveCouncilSettings,
  sendCouncilPayment
} from "../managers/councilManager";
import { resetDemoData } from "../managers/rideManager";
import { useCouncilStore } from "../stores/councilStore";
import { useRidesStore } from "../stores/ridesStore";
import type { Ride } from "../types";
import { readReceiptText } from "../utils/receiptText";

const DRIVER = "drv-1";
const NOW = new Date(2026, 11, 31, 15, 0);
const YESTERDAY = new Date(2026, 11, 30, 10, 0).toISOString();
const TODAY = new Date(2026, 11, 31, 9, 0).toISOString();
const NOVEMBER = new Date(2026, 10, 12, 9, 0).toISOString();

const stop = { coords: { lat: 10.7, lng: 103.2 }, zoneId: "koh_touch", zoneName: "Koh Touch" };

function completedRide(id: string, fare: number, completedAt: string, driverId = DRIVER): Ride {
  return {
    id,
    riderName: "Test Rider",
    riderPhone: "855 12 000 000",
    pickup: stop,
    dropoff: stop,
    passengers: 1,
    fare,
    status: "completed",
    driverId,
    createdAt: completedAt,
    completedAt
  };
}

const screenshot = "data:image/jpeg;base64,AAAA";
const account = () => {
  const { payments, settings } = useCouncilStore.getState();
  return councilAccount(DRIVER, useRidesStore.getState().rides, payments, settings, NOW);
};
const payments = () => useCouncilStore.getState().payments;

beforeEach(() => {
  resetDemoData();
  useRidesStore.setState({
    rides: [
      completedRide("RIDE-1", 20, YESTERDAY),
      completedRide("RIDE-2", 10, TODAY),
      completedRide("RIDE-3", 50, TODAY, "drv-2"),
      { ...completedRide("RIDE-4", 99, TODAY), status: "cancelled" }
    ]
  });
});

describe("what a driver owes the council", () => {
  test("the share is 10% of the driver's completed fares only", () => {
    expect(account()).toMatchObject({ fares: 30, share: 3, paid: 0, owed: 3 });
  });

  test("only the share from before today is overdue", () => {
    expect(account().overdue).toBe(2);
  });

  test("a payment lowers what is owed, oldest days first", () => {
    expect(sendCouncilPayment(DRIVER, { amount: 2, currency: "USD", screenshot })).toBeNull();
    expect(account()).toMatchObject({ paid: 2, owed: 1, overdue: 0 });
    expect(account().lastPaidAt).toBe(payments()[0].sentAt);
  });

  test("paying more than the share never shows a negative amount owed", () => {
    sendCouncilPayment(DRIVER, { amount: 10, currency: "USD", screenshot });
    expect(account()).toMatchObject({ owed: 0, overdue: 0 });
  });

  test("a riel payment counts in dollars at the rate in the settings", () => {
    sendCouncilPayment(DRIVER, { amount: 8000, currency: "KHR", screenshot });
    expect(payments()[0]).toMatchObject({ amount: 8000, currency: "KHR", amountUsd: 2 });
    expect(account().owed).toBe(1);
  });

  test("a changed share percent changes what is owed", () => {
    expect(saveCouncilSettings({ sharePercent: 20, khrPerUsd: 4000 })).toBeNull();
    expect(account().share).toBe(6);
  });
});

describe("sending and checking payments", () => {
  test("a payment needs a screenshot and an amount above zero", () => {
    expect(sendCouncilPayment(DRIVER, { amount: 2, currency: "USD", screenshot: undefined })).toBe("screenshot");
    expect(sendCouncilPayment(DRIVER, { amount: 0, currency: "USD", screenshot })).toBe("amount");
    expect(sendCouncilPayment(DRIVER, { amount: Number.NaN, currency: "USD", screenshot })).toBe("amount");
    expect(payments()).toHaveLength(0);
  });

  test("a new payment waits for staff, newest first, with its details", () => {
    sendCouncilPayment(DRIVER, { amount: 1, currency: "USD", screenshot });
    sendCouncilPayment(DRIVER, { amount: 2, currency: "USD", screenshot, reference: " 123456 ", dateOnReceipt: "31/12/2026" });
    expect(payments().map((p) => p.id)).toEqual(["PAY-2", "PAY-1"]);
    expect(payments()[0]).toMatchObject({ status: "sent", reference: "123456", dateOnReceipt: "31/12/2026", driverId: DRIVER });
  });

  test("staff confirm a payment and it still counts", () => {
    sendCouncilPayment(DRIVER, { amount: 3, currency: "USD", screenshot });
    confirmCouncilPayment("PAY-1");
    expect(payments()[0].status).toBe("confirmed");
    expect(account().owed).toBe(0);
  });

  test("a rejected payment is kept but no longer counts", () => {
    sendCouncilPayment(DRIVER, { amount: 3, currency: "USD", screenshot });
    rejectCouncilPayment("PAY-1");
    expect(payments()).toHaveLength(1);
    expect(account()).toMatchObject({ paid: 0, owed: 3, lastPaidAt: undefined });
  });

  test("a reference used twice is flagged as a repeat, unless the other one was rejected", () => {
    sendCouncilPayment(DRIVER, { amount: 1, currency: "USD", screenshot, reference: "ABC123" });
    sendCouncilPayment(DRIVER, { amount: 1, currency: "USD", screenshot, reference: "ABC123" });
    sendCouncilPayment(DRIVER, { amount: 1, currency: "USD", screenshot });
    const [noReference, second, first] = payments();
    expect(isRepeat(second, payments())).toBe(true);
    expect(isRepeat(first, payments())).toBe(true);
    expect(isRepeat(noReference, payments())).toBe(false);
    rejectCouncilPayment(first.id);
    expect(isRepeat(second, payments())).toBe(false);
  });
});

describe("council settings", () => {
  test("the share must be 0 to 100 and the riel rate above zero", () => {
    expect(saveCouncilSettings({ sharePercent: 101, khrPerUsd: 4000 })).toBe("sharePercent");
    expect(saveCouncilSettings({ sharePercent: -1, khrPerUsd: 4000 })).toBe("sharePercent");
    expect(saveCouncilSettings({ sharePercent: 10, khrPerUsd: 0 })).toBe("khrPerUsd");
    expect(useCouncilStore.getState().settings).toEqual({ sharePercent: 10, khrPerUsd: 4000 });
  });

  test("the council's KHQR picture is saved with the settings", () => {
    expect(saveCouncilSettings({ sharePercent: 10, khrPerUsd: 4100, khqrImage: screenshot })).toBeNull();
    expect(useCouncilStore.getState().settings).toEqual({ sharePercent: 10, khrPerUsd: 4100, khqrImage: screenshot });
  });

  test("resetting the demo data removes payments and puts the settings back", () => {
    sendCouncilPayment(DRIVER, { amount: 1, currency: "USD", screenshot });
    saveCouncilSettings({ sharePercent: 15, khrPerUsd: 4100 });
    resetDemoData();
    expect(payments()).toHaveLength(0);
    expect(useCouncilStore.getState().settings).toEqual({ sharePercent: 10, khrPerUsd: 4000 });
  });
});

describe("month by month", () => {
  test("fares, share and money received are totalled per month, newest first", () => {
    useRidesStore.setState({ rides: [...useRidesStore.getState().rides, completedRide("RIDE-5", 40, NOVEMBER)] });
    sendCouncilPayment(DRIVER, { amount: 2.5, currency: "USD", screenshot });
    sendCouncilPayment("drv-2", { amount: 5, currency: "USD", screenshot });
    rejectCouncilPayment("PAY-2");
    const { payments: all, settings } = useCouncilStore.getState();
    const months = councilMonths(useRidesStore.getState().rides, all, settings);
    expect(months.map((m) => m.month).slice(-1)).toEqual(["2026-11"]);
    expect(months.at(-1)).toEqual({ month: "2026-11", fares: 40, share: 4, received: 0 });
    expect(months.find((m) => m.month === "2026-12")).toMatchObject({ fares: 80, share: 8 });
    expect(months.reduce((total, m) => total + m.received, 0)).toBe(2.5);
  });
});

describe("reading the text of a payment screenshot", () => {
  test("a dollar payment with a transaction id and a date", () => {
    const text = "Transfer successful\n-3.00 USD\nTrx. ID: 17354829103\nTransaction date: Dec 31, 2026 03:15 PM\nTo account: COUNCIL";
    expect(readReceiptText(text)).toEqual({
      amount: 3,
      currency: "USD",
      reference: "17354829103",
      dateOnReceipt: "Dec 31, 2026 03:15 PM"
    });
  });

  test("a riel payment with thousands separators and a hash", () => {
    const text = "Payment completed\nKHR 12,000\nReference No. FT26365ABCD9\nHash: a1b2c3d4\n31/12/2026 15:20";
    expect(readReceiptText(text)).toEqual({
      amount: 12000,
      currency: "KHR",
      reference: "FT26365ABCD9",
      dateOnReceipt: "31/12/2026 15:20"
    });
  });

  test("a dollar sign before the amount, and the riel sign after it", () => {
    expect(readReceiptText("You paid $2.50 to Council")).toMatchObject({ amount: 2.5, currency: "USD" });
    expect(readReceiptText("ចំនួន 8,000 ៛")).toMatchObject({ amount: 8000, currency: "KHR" });
  });

  test("the amount is the first one written next to a currency", () => {
    expect(readReceiptText("Amount 3.00 USD\nBalance 120.55 USD")).toMatchObject({ amount: 3 });
  });

  test("text with nothing to find gives nothing, and the same text always gives the same answer", () => {
    expect(readReceiptText("Hello there, nothing to see")).toEqual({});
    expect(readReceiptText("Reference: pending")).toEqual({});
    const text = "5.00 USD Ref 998877";
    expect(readReceiptText(text)).toEqual(readReceiptText(text));
  });
});
