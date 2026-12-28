import { describe, expect, it } from "vitest";
import { currencies } from "./currencies";
import { formatDate, formatLocal, formatMoney, formatPair, formatRate, quoteUnits } from "./format";

describe("formatRate", () => {
  it("never shows a real rate as zero", () => {
    expect(formatRate(0.000038464)).toBe("0.00003846");
    expect(formatRate(0.0000004938)).not.toMatch(/^0\.0*$/);
  });
  it("keeps ordinary rates readable", () => {
    expect(formatRate(1.601)).toBe("1.6010");
    expect(formatRate(163.4211)).toBe("163.42");
    expect(formatRate(26000.4)).toBe("26,000");
  });
});

describe("formatPair", () => {
  it("turns tiny rates around", () => {
    expect(formatPair("VND", "USD", 1 / 26000)).toBe("1 USD = 26,000 VND");
    expect(formatPair("EUR", "CAD", 1.601)).toBe("1 EUR = 1.6010 CAD");
  });
});

describe("money", () => {
  it("uses each currency's own symbol and decimals", () => {
    expect(formatMoney(1234.5, "CAD")).toBe("$1,234.50");
    expect(formatMoney(1235, "JPY")).toBe("¥1,235");
    expect(formatMoney(1.5, "KWD")).toContain("1.500");
  });
  it("names the currency on local amounts", () => {
    expect(formatLocal(250, "THB")).toBe("250 THB");
    expect(formatLocal(3.95, "EUR")).toBe("3.95 EUR");
  });
  it("handles every currency in the list", () => {
    for (const c of currencies) expect(formatMoney(1, c.code)).toMatch(/1/);
  });
});

it("formats dates without shifting the day", () => {
  expect(formatDate("2026-12-28")).toBe("28 Dec 2026");
});

it("quotes weak currencies in bigger units", () => {
  expect(quoteUnits(24.1)).toBe(1);
  expect(quoteUnits(0.0062)).toBe(100);
  expect(quoteUnits(0.0000532)).toBe(1000);
});
