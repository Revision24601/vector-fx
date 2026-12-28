import { describe, expect, it } from "vitest";
import { countries } from "./countries";
import { networkBrands } from "./card-brands";
import { getCountryFacts } from "./country-facts";
import { getCountryPayments } from "./payment-methods";

describe("getCountryPayments", () => {
  it("returns null, not a generic list, for countries nobody has looked at", () => {
    expect(getCountryPayments("KH")).toBeNull();
  });

  it("prefers a checked entry over an unchecked one", () => {
    const visa = getCountryPayments("GB")!.networks.filter((n) => n.id === "visa");
    expect(visa).toHaveLength(1);
    expect(visa[0].source).toBeDefined();
  });

  it("has a source for Canada's main ways to pay", () => {
    const { networks, localMethods } = getCountryPayments("CA")!;
    for (const id of ["visa", "mastercard", "amex", "interac", "applepay"]) {
      expect(networks.find((n) => n.id === id)?.source, id).toBeDefined();
    }
    for (const method of localMethods) expect(method.source, method.name).toBeDefined();
  });

  it("shows Apple Pay once, and only as available, in the 60 countries Apple lists", () => {
    const listed = countries.filter(({ code }) => {
      const rows = getCountryPayments(code)?.networks.filter((n) => n.id === "applepay") ?? [];
      expect(rows.length, code).toBeLessThanOrEqual(1);
      return rows[0]?.source !== undefined;
    });
    expect(listed).toHaveLength(60);
    expect(getCountryPayments("GR")!.networks.map((n) => n.acceptance)).toEqual(["available"]);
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
