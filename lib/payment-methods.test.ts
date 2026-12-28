import { describe, expect, it } from "vitest";
import { countries } from "./countries";
import { getCountryFacts } from "./country-facts";
import { getCountryPayments, networkBrands } from "./payment-methods";

describe("getCountryPayments", () => {
  it("returns null, not a generic list, for countries nobody has looked at", () => {
    expect(getCountryPayments("GR")).toBeNull();
  });

  it("prefers a checked entry over an unchecked one", () => {
    const visa = getCountryPayments("GB")!.networks.filter((n) => n.id === "visa");
    expect(visa).toHaveLength(1);
    expect(visa[0].source).toBeDefined();
  });

  it("agrees with the calculator about where foreign cards work", () => {
    for (const { code } of countries) {
      const networks = getCountryPayments(code)?.networks ?? [];
      const main = networks.filter((n) => n.id === "visa" || n.id === "mastercard");
      if (main.length === 0) continue;
      const works = main.some((n) => n.acceptance !== "unavailable");
      expect(works, code).toBe(getCountryFacts(code).foreignCardsWork);
    }
  });

  it("has a brand for every network it lists", () => {
    for (const { code } of countries)
      for (const n of getCountryPayments(code)?.networks ?? [])
        expect(networkBrands[n.id], `${code} ${n.id}`).toBeDefined();
  });
});
