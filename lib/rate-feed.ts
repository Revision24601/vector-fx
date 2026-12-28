import { currencies } from "./currencies";
import {
  EXCHANGE_RATE_API,
  FRANKFURTER,
  type HistoryDay,
  type RateSource,
  type UsdRates,
} from "./rates";

/** Server only. Next caches each response for an hour; both feeds update daily. */
const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 6000;

const quotes = currencies
  .map((c) => c.code.toLowerCase())
  .filter((c) => c !== "usd")
  .sort()
  .join(",");

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res.json();
}

interface FrankfurterRow {
  date: string;
  quote: string;
  rate: number;
}

async function frankfurter(): Promise<UsdRates> {
  const rows = (await getJson(
    `https://api.frankfurter.dev/v2/rates?base=usd&quotes=${quotes}`
  )) as FrankfurterRow[];
  const rates: UsdRates = {};
  let newest = "";
  for (const { quote, rate, date } of rows) {
    rates[quote] = { perUsd: rate, date };
    if (date > newest) newest = date;
  }
  if (!newest) throw new Error("Frankfurter returned no rates");
  rates.USD = { perUsd: 1, date: newest };
  return rates;
}

async function exchangeRateApi(): Promise<UsdRates> {
  const data = (await getJson("https://open.er-api.com/v6/latest/USD")) as {
    result: string;
    time_last_update_unix: number;
    rates: Record<string, number>;
  };
  if (data.result !== "success") throw new Error("ExchangeRate-API returned an error");
  const date = new Date(data.time_last_update_unix * 1000).toISOString().slice(0, 10);
  return Object.fromEntries(
    Object.entries(data.rates).map(([code, perUsd]) => [code, { perUsd, date }])
  );
}

/** Frankfurter first, ExchangeRate-API if it's down, null if both are. */
export async function getUsdRates(): Promise<{ rates: UsdRates; source: RateSource } | null> {
  try {
    return { rates: await frankfurter(), source: FRANKFURTER };
  } catch (error) {
    console.error("Frankfurter failed, trying ExchangeRate-API:", error);
  }
  try {
    return { rates: await exchangeRateApi(), source: EXCHANGE_RATE_API };
  } catch (error) {
    console.error("ExchangeRate-API failed too:", error);
    return null;
  }
}

/** A year of daily rates per USD for the given currencies, oldest first. */
export async function getUsdHistory(codes: string[], from: string): Promise<HistoryDay[]> {
  const list = codes
    .filter((c) => c !== "USD")
    .map((c) => c.toLowerCase())
    .sort()
    .join(",");
  const rows = (await getJson(
    `https://api.frankfurter.dev/v2/rates?from=${from}&base=usd&quotes=${list}`
  )) as FrankfurterRow[];
  const days = new Map<string, HistoryDay>();
  for (const { date, quote, rate } of rows) {
    const day = days.get(date) ?? { date, perUsd: {} };
    day.perUsd[quote] = rate;
    days.set(date, day);
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}
