import { describe, expect, it } from "vitest";
import { cleanName, parseDetail, parseDollars, parsePercent } from "./collect-ca-cards";

describe("reading the government card list", () => {
  it.each([
    ["2.5000% of value", 2.5],
    ["No fee", 0],
    ["$2.50 per transaction", null],
    ["Varies", null],
    [undefined, null],
  ])("reads the foreign fee %s", (text, fee) => expect(parsePercent(text)).toBe(fee));

  it.each([
    ["$120.00", 120],
    ["$1,299.00", 1299],
    ["No fee", 0],
    ["No annual fee", 0],
    ["Contact us", null],
    [undefined, null],
  ])("reads the annual fee %s", (text, fee) => expect(parseDollars(text)).toBe(fee));

  it("drops trademark signs and Quebec notes", () => {
    expect(cleanName("RBC Avion® Visa Infinite‡ Privilege")).toBe("RBC Avion Visa Infinite Privilege");
    expect(cleanName("BMO Blue Rewards Mastercard (Non-Quebec)")).toBe("BMO Blue Rewards Mastercard");
  });

  it("reads a card's page", () => {
    const page = `
      <h2>TD Cash Back Visa* Card</h2>
      <dl><dt>Product web page</dt><dd><a href="#">www.td.com/cashback</a></dd>
      <dt>Name of bank or credit union</dt><dd>The Toronto&#45;Dominion Bank</dd>
      <dt>Currency</dt><dd>CAD</dd>
      <dt>Annual fee</dt><dd><b>First card:</b> $29.00 <b>Second card:</b> No fee</dd>
      <dt>Foreign conversion fee</dt><dd>2.5000% of value</dd></dl>`;
    expect(parseDetail(page)).toEqual({
      issuer: "The Toronto-Dominion Bank",
      name: "TD Cash Back Visa Card",
      foreignFeePct: 2.5,
      annualFee: 29,
      currency: "CAD",
      url: "https://www.td.com/cashback",
    });
  });
});
