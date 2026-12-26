import { NextRequest, NextResponse } from "next/server";

// Fallback rates (reasonably close to real mid-market) used when APIs are unreachable
const FALLBACK_RATES: Record<string, Record<string, number>> = {
  USD: { EUR: 0.9223, GBP: 0.7906, JPY: 149.32, CHF: 0.8812, CAD: 1.3587, AUD: 1.5304, NZD: 1.6398, SEK: 10.42, NOK: 10.58, DKK: 6.878, SGD: 1.3421, HKD: 7.8245, THB: 35.42, MXN: 17.14, BRL: 4.97, INR: 83.12, ZAR: 18.62, TRY: 30.24, PLN: 4.02, CZK: 22.84, HUF: 356.2 },
  EUR: { USD: 1.0842, GBP: 0.8572, JPY: 161.88, CHF: 0.9554, CAD: 1.4732, AUD: 1.6595, NZD: 1.7781, SEK: 11.30, NOK: 11.47, DKK: 7.4564, SGD: 1.4554, HKD: 8.4838, THB: 38.40, MXN: 18.58, BRL: 5.39, INR: 90.13, ZAR: 20.19, TRY: 32.79, PLN: 4.36, CZK: 24.77, HUF: 386.2 },
  GBP: { USD: 1.2651, EUR: 1.1666, JPY: 188.88, CHF: 1.1144, CAD: 1.7184, AUD: 1.9358, NZD: 2.0740, SEK: 13.18, NOK: 13.38, DKK: 8.698, SGD: 1.6978, HKD: 9.897, THB: 44.80, MXN: 21.68, BRL: 6.29, INR: 105.14, ZAR: 23.55, TRY: 38.25, PLN: 5.09, CZK: 28.90, HUF: 450.5 },
};

function getFallbackRate(from: string, to: string): number | null {
  if (from === to) return 1;
  if (FALLBACK_RATES[from]?.[to]) return FALLBACK_RATES[from][to];
  // Try inverse
  if (FALLBACK_RATES[to]?.[from]) return 1 / FALLBACK_RATES[to][from];
  // Try cross via USD
  const fromUsd = from === "USD" ? 1 : FALLBACK_RATES["USD"]?.[from] ? 1 / FALLBACK_RATES["USD"][from] : FALLBACK_RATES[from]?.["USD"];
  const toUsd = to === "USD" ? 1 : FALLBACK_RATES["USD"]?.[to];
  if (fromUsd && toUsd) return fromUsd * toUsd;
  return null;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const from = (searchParams.get("from") || "EUR").toUpperCase();
  const to = (searchParams.get("to") || "USD").toUpperCase();

  // Try open.er-api.com (free, no key)
  try {
    const res = await fetch(
      `https://open.er-api.com/v6/latest/${from}`,
      { next: { revalidate: 300 } } // Cache 5 minutes
    );
    if (res.ok) {
      const data = await res.json();
      if (data.result === "success" && data.rates?.[to]) {
        return NextResponse.json({
          from,
          to,
          rate: data.rates[to],
          source: "Open Exchange Rates",
          timestamp: data.time_last_update_utc || new Date().toISOString(),
          live: true,
        });
      }
    }
  } catch {
    // Fall through to fallback
  }

  // Fallback to hardcoded rates
  const rate = getFallbackRate(from, to);
  if (rate) {
    return NextResponse.json({
      from,
      to,
      rate,
      source: "Cached mid-market estimate",
      timestamp: new Date().toISOString(),
      live: false,
    });
  }

  return NextResponse.json(
    { error: `Rate not available for ${from}/${to}` },
    { status: 404 }
  );
}
