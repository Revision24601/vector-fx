import { NextRequest, NextResponse } from "next/server";
import { isSupportedCurrency } from "@/lib/currencies";
import { getUsdHistory } from "@/lib/rate-feed";
import { FRANKFURTER, pairHistory, summarisePair, type PairSummary, type RateSource } from "@/lib/rates";
import { ratesPageCurrencies } from "@/lib/rates-page";

export interface HistoryResponse {
  base: string;
  source: RateSource;
  pairs: PairSummary[];
}

/** GET /api/rates/history?base=CAD: today against a year of daily rates. */
export async function GET(request: NextRequest) {
  const base = request.nextUrl.searchParams.get("base")?.toUpperCase() ?? "";
  if (!isSupportedCurrency(base)) {
    return NextResponse.json({ error: "Unknown currency code" }, { status: 400 });
  }

  const start = new Date();
  start.setUTCFullYear(start.getUTCFullYear() - 1);
  const today = new Date().toISOString().slice(0, 10);

  try {
    // Always the same list plus the base, so most visitors share one cached answer.
    const codes = [...new Set([...ratesPageCurrencies, base])];
    const days = (await getUsdHistory(codes, start.toISOString().slice(0, 10))).filter(
      (d) => d.date <= today
    );
    const pairs = ratesPageCurrencies
      .filter((quote) => quote !== base)
      .flatMap((quote) => summarisePair(pairHistory(days, base, quote)) ?? []);
    if (pairs.length === 0) throw new Error("No history returned");
    const body: HistoryResponse = { base, source: FRANKFURTER, pairs };
    return NextResponse.json(body);
  } catch (error) {
    console.error("Rate history failed:", error);
    return NextResponse.json({ error: "Rate history unavailable" }, { status: 503 });
  }
}
