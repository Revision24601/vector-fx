import { NextRequest, NextResponse } from "next/server";
import { isSupportedCurrency } from "@/lib/currencies";
import { getUsdRates } from "@/lib/rate-feed";
import { crossRate, type PairRate } from "@/lib/rates";

/** GET /api/rates?from=EUR&to=CAD */
export async function GET(request: NextRequest) {
  const from = request.nextUrl.searchParams.get("from")?.toUpperCase() ?? "";
  const to = request.nextUrl.searchParams.get("to")?.toUpperCase() ?? "";
  if (!isSupportedCurrency(from) || !isSupportedCurrency(to)) {
    return NextResponse.json({ error: "Unknown currency code" }, { status: 400 });
  }

  const feed = await getUsdRates();
  const today = new Date().toISOString().slice(0, 10);
  const pair = feed && crossRate(feed.rates, from, to, today);
  if (!pair) {
    return NextResponse.json({ error: "Rate unavailable" }, { status: 503 });
  }

  const body: PairRate = { from, to, ...pair, source: feed.source };
  return NextResponse.json(body);
}
