import type { Currency } from "../types";

/**
 * Picks the payment details out of the text read from a bank app's screenshot.
 * Fixed rules only, so the same text always gives the same answer. Anything not found is left out.
 */
export interface ReceiptDetails {
  amount?: number;
  currency?: Currency;
  /** The bank's reference or transaction number. */
  reference?: string;
  /** The date as written on the screenshot. */
  dateOnReceipt?: string;
}

const NUMBER = String.raw`\d[\d,]*(?:\.\d{1,2})?`;
const CURRENCY = String.raw`USD|KHR|\$|៛`;
const AMOUNT_THEN_CURRENCY = new RegExp(String.raw`(${NUMBER})\s*(${CURRENCY})`, "i");
const CURRENCY_THEN_AMOUNT = new RegExp(String.raw`(${CURRENCY})\s*-?\s*(${NUMBER})`, "i");

const REFERENCE = new RegExp(
  String.raw`(?:trx\.?\s*id|transaction\s*(?:id|no\.?|number)|ref(?:erence)?\.?\s*(?:id|no\.?|number)?|hash)\s*[:#.]*\s*([A-Za-z0-9]{6,})`,
  "i"
);

const MONTH = "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec";
const TIME = String.raw`(?:[,\s]+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?)?`;
const DATE = new RegExp(
  String.raw`(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{2}-\d{2}|(?:${MONTH})[a-z]*\.?\s+\d{1,2},?\s+\d{4}|\d{1,2}\s+(?:${MONTH})[a-z]*\.?,?\s+\d{4})${TIME}`,
  "i"
);

const currencyOf = (sign: string): Currency => (/KHR|៛/i.test(sign) ? "KHR" : "USD");

export function readReceiptText(text: string): ReceiptDetails {
  const details: ReceiptDetails = {};

  // The amount is the first number written next to a currency, whichever comes first in the text.
  const before = AMOUNT_THEN_CURRENCY.exec(text);
  const after = CURRENCY_THEN_AMOUNT.exec(text);
  const first = before && (!after || before.index <= after.index) ? { number: before[1], sign: before[2] } : after && { number: after[2], sign: after[1] };
  if (first) {
    const amount = Number(first.number.replaceAll(",", ""));
    if (amount > 0) {
      details.amount = amount;
      details.currency = currencyOf(first.sign);
    }
  }

  const reference = REFERENCE.exec(text);
  // A reference number has digits in it; this skips a plain word after the label.
  if (reference && /\d/.test(reference[1])) details.reference = reference[1];

  const date = DATE.exec(text);
  if (date) details.dateOnReceipt = date[0].replace(/\s+/g, " ").trim();

  return details;
}
