import { describe, expect, it } from "vitest";
import { crossRate, latestChange, pairHistory, shareOfDaysBeaten, summarisePair, type HistoryDay, type UsdRates } from "./rates";

const rates: UsdRates = {
  USD: { perUsd: 1, date: "2026-12-28" },
  CAD: { perUsd: 1.4, date: "2026-12-28" },
  IRR: { perUsd: 2_034_062, date: "2026-12-26" },
  AED: { perUsd: 3.6725, date: "2026-12-29" },
};
const today = "2026-12-28";

describe("crossRate", () => {
  it("keeps the digits of very small rates", () => {
    // Rounding to six decimals would give 0.000001, about 45% too high.
    expect(crossRate(rates, "IRR", "CAD", today)!.rate).toBeCloseTo(6.883e-7, 10);
  });
  it("reports the older date and never a future one", () => {
    expect(crossRate(rates, "IRR", "CAD", today)!.asOf).toBe("2026-12-26");
    expect(crossRate({ AED: rates.AED, USD: { perUsd: 1, date: "2026-12-29" } }, "AED", "USD", today)!.asOf).toBe(today);
  });
  it("returns null, not a guess, when a rate is missing", () => {
    expect(crossRate(rates, "EUR", "CAD", today)).toBeNull();
  });
});

describe("history", () => {
  const days: HistoryDay[] = [
    { date: "2026-12-26", perUsd: { CAD: 1.4, THB: 28 } },
    { date: "2026-12-27", perUsd: { CAD: 1.4 } },
    { date: "2026-12-28", perUsd: { CAD: 1.25, THB: 30 } },
  ];
  it("prices the quote in the chosen base and skips days without data", () => {
    const { points } = pairHistory(days, "CAD", "THB");
    expect(points.map((p) => p.date)).toEqual(["2026-12-26", "2026-12-28"]);
    expect(points[0].rate).toBeCloseTo(20);
    expect(points[1].rate).toBeCloseTo(24);
  });
  it("works with USD on either side", () => {
    expect(pairHistory(days, "USD", "THB").points[0].rate).toBe(28);
    expect(pairHistory(days, "CAD", "USD").points[2].rate).toBeCloseTo(0.8);
  });
});

describe("shareOfDaysBeaten", () => {
  const year = Array.from({ length: 300 }, (_, i) => i);
  it("counts days, not where the rate sits between the high and the low", () => {
    // One spike to 1000: 150 is only 15% of the way up the range, but beats 150 of 301 days.
    expect(shareOfDaysBeaten([...year, 1000, 150])).toBeCloseTo((150 / 301) * 100, 6);
  });
  it("doesn't count ties as wins", () => {
    expect(shareOfDaysBeaten(Array(300).fill(5))).toBe(0);
  });
  it("stays silent without enough history", () => {
    expect(shareOfDaysBeaten([1, 2, 3])).toBeNull();
  });
});

it("measures the change between the last two days", () => {
  expect(latestChange([1, 100, 101])).toBeCloseTo(1);
  expect(latestChange([1])).toBeNull();
});

it("summarises a year without losing today's rate", () => {
  const points = Array.from({ length: 366 }, (_, i) => ({ date: `day ${i}`, rate: i + 1 }));
  const s = summarisePair({ quote: "THB", points })!;
  expect(s.latest).toBe(366);
  expect(s.previousDate).toBe("day 364");
  expect(s.daysBeatenPct).toBe(100);
  expect(s.chart.length).toBeLessThanOrEqual(100);
  expect(s.chart[s.chart.length - 1]).toBe(366);
  expect(summarisePair({ quote: "THB", points: [] })).toBeNull();
});
