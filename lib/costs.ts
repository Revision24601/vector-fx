/**
 * What each way of paying costs, in the traveller's home currency.
 *
 * `mid` is the mid-market rate: how much home currency one unit of local
 * currency is worth. It stands in for the Visa or Mastercard rate, which is
 * usually close. Percentages are plain numbers: 2.5 means 2.5%.
 */

const pct = (percent: number) => 1 + percent / 100;

/** Card, paying in local currency: bill × mid × (1 + card fee). */
export function cardCost(bill: number, mid: number, cardFeePct: number): number {
  return bill * mid * pct(cardFeePct);
}

/**
 * Accepting the terminal's conversion: the amount it shows, plus the card fee
 * if the card charges it on purchases already converted abroad.
 */
export function dccCost(offer: number, cardFeePct: number, feeApplies: boolean): number {
  return feeApplies ? offer * pct(cardFeePct) : offer;
}

/**
 * ATM: (cash + owner's fee × withdrawals) × mid × (1 + debit card fee)
 *      + own bank's fee × withdrawals.
 *
 * The owner's fee is in local currency and is part of what gets withdrawn, so
 * the percentage fee applies to it too. Assumes the ATM's conversion is declined.
 */
export function atmCost(input: {
  cash: number;
  mid: number;
  ownerFee: number;
  debitFeePct: number;
  bankFee: number;
  withdrawals: number;
}): number {
  const { cash, mid, ownerFee, debitFeePct, bankFee, withdrawals } = input;
  return (cash + ownerFee * withdrawals) * mid * pct(debitFeePct) + bankFee * withdrawals;
}

/** Exchange booth: cash × mid × (1 + booth markup). */
export function boothCost(cash: number, mid: number, markupPct: number): number {
  return cash * mid * pct(markupPct);
}

/** What points give back, in percent: 5 points a dollar, worth 1 cent each, is 5%. */
export function pointsBackPct(pointsPerDollar: number, centsEach: number): number {
  return pointsPerDollar * centsEach;
}

/** What a card really gives back on a foreign purchase: its reward less its foreign fee. */
export function netRewardPct(rewardPct: number, foreignFeePct: number): number {
  return rewardPct - foreignFeePct;
}

/** Gaps smaller than this share of the bill are too close to call on a daily rate. */
export const NEAR_TIE_PCT = 0.5;

/** A terminal rate this far from the market is more likely a typing mistake. */
const SUSPICIOUS_MARKUP_PCT = 20;

export type DccVerdict = "decline" | "accept" | "same";

export interface DccResult {
  verdict: DccVerdict;
  /** Cost of paying in local currency. */
  localCost: number;
  /** Cost of accepting the terminal's conversion. */
  dccCost: number;
  /** How much the better option saves. Never negative. */
  saving: number;
  /** Terminal rate compared with mid-market. Negative when it beats the market. */
  markupPct: number;
  /** True when the two amounts don't plausibly belong together. */
  suspicious: boolean;
}

export function compareDcc(input: {
  bill: number;
  offer: number;
  mid: number;
  cardFeePct: number;
  feeAppliesToDcc: boolean;
}): DccResult {
  const { bill, offer, mid, cardFeePct, feeAppliesToDcc } = input;
  const localCost = cardCost(bill, mid, cardFeePct);
  const accepted = dccCost(offer, cardFeePct, feeAppliesToDcc);
  const gap = accepted - localCost;
  const nearTie = Math.abs(gap) < bill * mid * (NEAR_TIE_PCT / 100);
  const markupPct = (offer / (bill * mid) - 1) * 100;

  return {
    verdict: nearTie ? "same" : gap > 0 ? "decline" : "accept",
    localCost,
    dccCost: accepted,
    saving: Math.abs(gap),
    markupPct,
    suspicious: Math.abs(markupPct) > SUSPICIOUS_MARKUP_PCT,
  };
}

export type Method = "card" | "atm" | "booth";

export interface MethodResult {
  method: Method;
  /** null when it can't be used here or a needed figure is missing. */
  total: number | null;
  /** Extra cost over the cheapest option, or null when there's no total. */
  extra: number | null;
  best: boolean;
  /** Within the near-tie margin of the cheapest option. */
  nearBest: boolean;
}

/** Ranks the options that have a price. Ones that don't work are never "best". */
export function compareMethods(totals: Record<Method, number | null>): MethodResult[] {
  const priced = Object.values(totals).filter((t): t is number => t !== null);
  const cheapest = priced.length ? Math.min(...priced) : null;
  let bestTaken = false;

  return (Object.keys(totals) as Method[]).map((method) => {
    const total = totals[method];
    if (total === null || cheapest === null) {
      return { method, total: null, extra: null, best: false, nearBest: false };
    }
    const best = !bestTaken && total === cheapest;
    if (best) bestTaken = true;
    const extra = total - cheapest;
    return { method, total, extra, best, nearBest: !best && extra < cheapest * (NEAR_TIE_PCT / 100) };
  });
}
