// 12-month high/low ranges for major currency pairs vs USD
// These represent approximate ranges from Mar 2025 – Feb 2026
// Update monthly for accuracy

export interface RateRange {
  pair: string;
  flag: string;
  name: string;
  currency: string;
  low12m: number;
  high12m: number;
  // Whether rate going UP means USD is getting stronger (true for USD/XXX pairs)
  // or weaker (false for XXX/USD pairs like EUR/USD)
  invertedForTraveler: boolean;
}

export const rateRanges: RateRange[] = [
  {
    pair: "EUR/USD",
    flag: "🇪🇺",
    name: "Euro",
    currency: "EUR",
    low12m: 1.02,
    high12m: 1.12,
    invertedForTraveler: false,
  },
  {
    pair: "GBP/USD",
    flag: "🇬🇧",
    name: "British Pound",
    currency: "GBP",
    low12m: 1.21,
    high12m: 1.32,
    invertedForTraveler: false,
  },
  {
    pair: "USD/JPY",
    flag: "🇯🇵",
    name: "Japanese Yen",
    currency: "JPY",
    low12m: 140.0,
    high12m: 162.0,
    invertedForTraveler: true,
  },
  {
    pair: "USD/CHF",
    flag: "🇨🇭",
    name: "Swiss Franc",
    currency: "CHF",
    low12m: 0.83,
    high12m: 0.92,
    invertedForTraveler: true,
  },
  {
    pair: "USD/CAD",
    flag: "🇨🇦",
    name: "Canadian Dollar",
    currency: "CAD",
    low12m: 1.32,
    high12m: 1.40,
    invertedForTraveler: true,
  },
  {
    pair: "AUD/USD",
    flag: "🇦🇺",
    name: "Australian Dollar",
    currency: "AUD",
    low12m: 0.62,
    high12m: 0.69,
    invertedForTraveler: false,
  },
  {
    pair: "USD/THB",
    flag: "🇹🇭",
    name: "Thai Baht",
    currency: "THB",
    low12m: 33.5,
    high12m: 37.0,
    invertedForTraveler: true,
  },
  {
    pair: "USD/MXN",
    flag: "🇲🇽",
    name: "Mexican Peso",
    currency: "MXN",
    low12m: 16.5,
    high12m: 18.5,
    invertedForTraveler: true,
  },
  {
    pair: "USD/SGD",
    flag: "🇸🇬",
    name: "Singapore Dollar",
    currency: "SGD",
    low12m: 1.31,
    high12m: 1.37,
    invertedForTraveler: true,
  },
  {
    pair: "NZD/USD",
    flag: "🇳🇿",
    name: "New Zealand Dollar",
    currency: "NZD",
    low12m: 0.58,
    high12m: 0.64,
    invertedForTraveler: false,
  },
  {
    pair: "USD/SEK",
    flag: "🇸🇪",
    name: "Swedish Krona",
    currency: "SEK",
    low12m: 10.0,
    high12m: 11.2,
    invertedForTraveler: true,
  },
  {
    pair: "USD/DKK",
    flag: "🇩🇰",
    name: "Danish Krone",
    currency: "DKK",
    low12m: 6.6,
    high12m: 7.1,
    invertedForTraveler: true,
  },
];

/**
 * Calculate percentile position of current rate within 12-month range.
 * Returns 0-100 where higher = better for a USD holder buying that currency.
 *
 * For XXX/USD pairs (EUR/USD): higher rate = USD weaker = worse for USD buyer → invert
 * For USD/XXX pairs (USD/JPY): higher rate = USD stronger = better for USD buyer
 */
export function getPercentile(range: RateRange, currentRate: number): number {
  const { low12m, high12m, invertedForTraveler } = range;
  const span = high12m - low12m;
  if (span === 0) return 50;

  const rawPosition = ((currentRate - low12m) / span) * 100;
  const clamped = Math.max(0, Math.min(100, rawPosition));

  // For USD/XXX: high rate = strong USD = good for USD traveler
  // For XXX/USD: high rate = weak USD = bad for USD traveler → invert
  return invertedForTraveler ? clamped : 100 - clamped;
}
