import { describe, expect, it } from "vitest";
import { countries, popularCountries, searchCountries } from "./countries";
import { getBoothEstimate, getCountryFacts } from "./country-facts";
import { isSupportedCurrency, OFFICIAL_RATE_ONLY } from "./currencies";

describe("countries", () => {
  it("includes the US and Cuba, once each", () => {
    const codes = countries.map((c) => c.code);
    expect(codes).toContain("US");
    expect(codes).toContain("CU");
    expect(new Set(codes).size).toBe(codes.length);
  });
  it("prices Romania in lei and Bulgaria in euros", () => {
    const currencyOf = (code: string) => countries.find((c) => c.code === code)?.currency;
    expect(currencyOf("RO")).toBe("RON");
    expect(currencyOf("BG")).toBe("EUR");
  });
  it("only uses currencies the rates cover", () => {
    for (const c of countries) expect(isSupportedCurrency(c.currency), c.code).toBe(true);
  });
  it("builds flags from the code and finds countries by name or currency", () => {
    expect(countries.find((c) => c.code === "CU")?.flag).toBe("🇨🇺");
    expect(popularCountries).toHaveLength(12);
    expect(searchCountries("cub")[0].code).toBe("CU");
    expect(searchCountries("cad")[0].code).toBe("CA");
  });
});

describe("country facts", () => {
  it.each(["RU", "IR", "CU"])("knows foreign cards don't work in %s", (code) => {
    expect(getCountryFacts(code).foreignCardsWork).toBe(false);
  });

  it("gives every fact an https source and a check date", () => {
    for (const { code } of countries) {
      const f = getCountryFacts(code);
      for (const fact of [f.cards, f.atm, f.rateNote]) {
        if (!fact) continue;
        expect(fact.source.url, code).toMatch(/^https:\/\//);
        expect(fact.source.checked, code).toMatch(/^\d{4}-\d\d-\d\d$/);
      }
    }
  });

  it("explains every currency whose published rate is misleading", () => {
    for (const c of countries.filter((c) => OFFICIAL_RATE_ONLY.has(c.currency))) {
      expect(getCountryFacts(c.code).rateNote, c.code).not.toBeNull();
    }
  });

  it("returns nothing, not a default, when a figure is unknown", () => {
    expect(getCountryFacts("PT").cards).toBeNull();
    expect(getBoothEstimate("US")).toBeNull();
  });
});
