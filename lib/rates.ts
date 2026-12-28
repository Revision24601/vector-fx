/** Units of each currency per 1 USD, with the date each one was published. */
export type UsdRates = Record<string, { perUsd: number; date: string }>;

export interface RateSource {
  name: string;
  url: string;
}

export interface PairRate {
  from: string;
  to: string;
  /** How much `to` one unit of `from` is worth. */
  rate: number;
  /** Date of the older of the two published rates, YYYY-MM-DD. */
  asOf: string;
  source: RateSource;
}

export const FRANKFURTER: RateSource = { name: "Frankfurter", url: "https://frankfurter.dev" };
export const EXCHANGE_RATE_API: RateSource = {
  name: "Rates By Exchange Rate API",
  url: "https://www.exchangerate-api.com",
};

/**
 * Rate between two currencies through the US dollar.
 *
 * Both sides are quoted per dollar, so a rial or a dong keeps all its digits.
 * Asking a feed for "1 IRR in CAD" directly returns a heavily rounded number.
 */
export function crossRate(
  rates: UsdRates,
  from: string,
  to: string,
  today: string
): { rate: number; asOf: string } | null {
  const a = rates[from];
  const b = rates[to];
  if (!a || !b || !(a.perUsd > 0) || !(b.perUsd > 0)) return null;
  const older = a.date < b.date ? a.date : b.date;
  // Some sources date a rate ahead. Never claim a rate from the future.
  return { rate: b.perUsd / a.perUsd, asOf: older < today ? older : today };
}

/** One day of history: units of each currency per 1 USD. */
export interface HistoryDay {
  date: string;
  perUsd: Record<string, number>;
}

export interface PairHistory {
  quote: string;
  /** Units of `quote` that one unit of the base buys, oldest first. */
  points: { date: string; rate: number }[];
}

export function pairHistory(days: HistoryDay[], base: string, quote: string): PairHistory {
  const points = days.flatMap(({ date, perUsd }) => {
    const b = base === "USD" ? 1 : perUsd[base];
    const q = quote === "USD" ? 1 : perUsd[quote];
    return b > 0 && q > 0 ? [{ date, rate: q / b }] : [];
  });
  return { quote, points };
}

/**
 * Share of the earlier days in the series that the latest rate beats, 0 to 100.
 * "Beats" means one unit of your currency buys strictly more. Null under
 * 200 days of history, because "the past year" would not be true.
 */
export function shareOfDaysBeaten(rates: number[]): number | null {
  const earlier = rates.slice(0, -1);
  if (earlier.length < 200) return null;
  const latest = rates[rates.length - 1];
  return (earlier.filter((r) => r < latest).length / earlier.length) * 100;
}

/** Percent change between the last two values, or null without two. */
export function latestChange(rates: number[]): number | null {
  if (rates.length < 2) return null;
  const [before, latest] = rates.slice(-2);
  return (latest / before - 1) * 100;
}

/** What the rates page shows for one currency. */
export interface PairSummary {
  quote: string;
  /** Units of `quote` that one unit of the base buys. */
  latest: number;
  latestDate: string;
  /** Percent change since `previousDate`, the published day before. */
  change: number | null;
  previousDate: string | null;
  daysBeatenPct: number | null;
  firstDate: string;
  /** About 100 real daily rates across the year, for the small chart. */
  chart: number[];
}

/** Boils a year of rates down before it goes to a phone on roaming data. */
export function summarisePair({ quote, points }: PairHistory): PairSummary | null {
  const last = points[points.length - 1];
  if (!last) return null;
  const rates = points.map((p) => p.rate);
  const step = Math.max(1, Math.ceil(rates.length / 100));
  // Counted back from the end, so the chart always finishes on today's rate.
  const chart = rates.filter((_, i) => (rates.length - 1 - i) % step === 0);
  return {
    quote,
    latest: last.rate,
    latestDate: last.date,
    change: latestChange(rates),
    previousDate: points[points.length - 2]?.date ?? null,
    daysBeatenPct: shareOfDaysBeaten(rates),
    firstDate: points[0].date,
    chart: chart.map((r) => Number(r.toPrecision(5))),
  };
}
