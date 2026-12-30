import { describe, expect, it } from "vitest";
import { getBanks } from "../bank-cards";
import { countries } from "../countries";
import { adviseAt, backLines, backOn, percent, rankCards, readCards, type MyCard, type Visit } from "./advice";
import type { PlaceKind } from "./check-in";

/** A card as it's saved when the owner has only picked it. */
const pick = (name: string, earns: MyCard["earns"] = {}): MyCard => {
  const card = getBanks("CA").flatMap((b) => b.cards).find((c) => c.name === name);
  if (!card) throw new Error(`No card called ${name}`);
  return { id: card.id, earns };
};
const momentum = pick("Scotia Momentum Visa Infinite +"); // 4% groceries, 2% gas and transit, 1% other
const noFee = pick("Wealthsimple Visa Infinite +"); // 2% in Canada, nothing abroad, no foreign fee
const passport = pick("Scotiabank Passport Visa Infinite +"); // 2 points on dining, no foreign fee
const firstClass = pick("TD First Class Travel Visa Infinite"); // 6 points at half a cent, anywhere
const cobalt = pick("American Express Cobalt"); // 5 points on dining, only in Canada
const usd = pick("TD U.S. Dollar Visa");
const pcCard = pick("PC Mastercard"); // foreign fee not checked

const visit = (code: string | null, name: string | null, more: Partial<Visit> = {}): Visit => ({
  place: "Kyushu Izakaya",
  kind: "dining",
  where: { code, name },
  firstHere: false,
  ...more,
});
const toronto = visit("CA", "Canada");
const japan = visit("JP", "Japan");

describe("at home", () => {
  it("names the card that earns the most, without anyone typing its rewards", () => {
    expect(adviseAt({ ...toronto, kind: "groceries" }, [noFee, momentum])).toEqual({
      title: "Kyushu Izakaya",
      body: "Use your Scotia Momentum Visa Infinite +. It earns 4% on groceries.",
      path: "/dashboard/payments?country=CA",
    });
    expect(adviseAt(toronto, [momentum, noFee]).body).toBe(
      "Use your Wealthsimple Visa Infinite +. It earns 2% at restaurants and bars."
    );
  });
  it("says points are only a rough figure, and names a second card for an Amex", () => {
    expect(adviseAt(toronto, [momentum, cobalt]).body).toBe(
      "Use your American Express Cobalt. It earns about 5% in points at restaurants and bars. If they don't take Amex, use your Scotia Momentum Visa Infinite +."
    );
    expect(adviseAt(toronto, [cobalt]).body).toContain("Have another way to pay");
  });
  it("doesn't pretend to know better without cards or rewards", () => {
    const plain = "Pay in CAD. There's nothing to convert, so any card is fine.";
    expect(adviseAt(toronto, []).body).toBe(plain);
    expect(adviseAt(toronto, [pick("TD Low Rate Visa")]).body).toBe(plain);
  });
});

describe("abroad", () => {
  it("doesn't count a bonus that only applies in Canada", () => {
    // Cobalt's 5% becomes 1%, less a 2.5% fee. No reward and no fee beats that.
    expect(adviseAt(japan, [cobalt, noFee]).body).toBe(
      "Pay in JPY, not CAD. Use your Wealthsimple Visa Infinite +. It has no foreign fee."
    );
  });
  it("takes the foreign fee off the reward", () => {
    // 3% less 2.5% is 0.5%, so the fee is worth paying over nothing.
    expect(adviseAt(japan, [noFee, firstClass]).body).toBe(
      "Pay in JPY, not CAD. Use your TD First Class Travel Visa Infinite. It earns about 3% in points at restaurants and bars, less a 2.5% foreign fee."
    );
    // But 2% with no fee is better still.
    expect(adviseAt(japan, [noFee, firstClass, passport]).body).toBe(
      "Pay in JPY, not CAD. Use your Scotiabank Passport Visa Infinite +. It has no foreign fee and earns about 2% in points at restaurants and bars."
    );
  });
  it("says more on the first check-in in a country", () => {
    const { body } = adviseAt({ ...japan, firstHere: true }, [noFee]);
    expect(body).toMatch(/^You're in Japan\. Pay in JPY, not CAD\./);
    expect(body).toMatch(/Japan still runs largely on cash\.$/);
    expect(adviseAt(visit("US", "United States", { firstHere: true }), []).body).toMatch(/^You're in the United States\. Pay in USD/);
  });
  it("uses a US dollar card in the US, but not in Japan", () => {
    const plain = pick("TD Low Rate Visa");
    expect(rankCards([plain, usd], "other", "USD")[0].card.name).toBe("TD U.S. Dollar Visa");
    expect(rankCards([plain, usd], "other", "JPY")[0].fee).toBe(2.5);
  });
  it("puts a card with an unconfirmed fee last, and says so", () => {
    expect(rankCards([pcCard, momentum], "dining", "JPY").map((c) => c.card.name)[1]).toBe("PC Mastercard");
    expect(adviseAt(japan, [pcCard]).body).toContain("We couldn't confirm its foreign fee.");
    expect(rankCards([pcCard, { ...pcCard }], "dining", "JPY")).toHaveLength(2);
  });
  it("still says which currency without any cards", () => {
    expect(adviseAt(japan, []).body).toBe("Pay in JPY, not CAD.");
  });
  it.each(["CU", "IR", "RU"])("says to pay cash where foreign cards don't work: %s", (code) => {
    const { body } = adviseAt(visit(code, null), [noFee, momentum]);
    expect(body).toBe("Cards from other countries don't work here. Pay cash.");
  });
  it("is honest about places it doesn't cover or can't read", () => {
    expect(adviseAt(visit("FJ", "Fiji"), [noFee])).toMatchObject({
      body: expect.stringMatching(/^We don't cover Fiji yet\. Pay in the local currency, not CAD\. Use your Wealthsimple/),
      path: "/alerts",
    });
    expect(adviseAt(visit(null, null), [noFee]).body).toContain("couldn't tell which country");
  });
  it("ignores a card that has left the list", () => {
    expect(adviseAt(japan, [{ id: "gone", earns: {} }]).body).toBe("Pay in JPY, not CAD.");
  });
  it("has something short to say in every country", () => {
    for (const { code, name } of countries) {
      const { body } = adviseAt(visit(code, name, { firstHere: true }), [cobalt, firstClass]);
      expect(body.length, `${name}: ${body}`).toBeLessThan(420);
      expect(body, name).not.toMatch(/undefined|null|NaN|!/);
    }
  });
});

describe("backOn", () => {
  const pct = (card: MyCard, kind: PlaceKind, currency: string | null) => backOn(card, kind, currency).pct;

  it("turns points into percent, and marks them as rough", () => {
    expect(backOn(cobalt, "dining", "CAD")).toEqual({ pct: 5, points: 5 });
    expect(backOn(firstClass, "dining", "CAD")).toEqual({ pct: 3, points: 6 });
    expect(backOn(momentum, "groceries", "CAD")).toEqual({ pct: 4, points: null });
  });
  it("uses the everyday rate where a card has no bonus", () => {
    expect(pct(momentum, "travel", "CAD")).toBe(1);
    expect(pct(cobalt, "dining", "JPY")).toBe(1);
    expect(pct(cobalt, "dining", null)).toBe(1);
  });
  it("stops only the bonuses that stop at the border", () => {
    const dividend = pick("CIBC Dividend Visa Infinite");
    expect(pct(dividend, "groceries", "JPY")).toBe(4);
    expect(pct(dividend, "transit", "CAD")).toBe(2);
    expect(pct(dividend, "transit", "JPY")).toBe(1);
  });
  it("knows the cards that pay differently in other currencies", () => {
    expect(pct(noFee, "dining", "CAD")).toBe(2);
    expect(pct(noFee, "dining", "USD")).toBe(0);
    const rogers = pick("Rogers Red World Elite Mastercard");
    expect([pct(rogers, "other", "CAD"), pct(rogers, "other", "USD"), pct(rogers, "other", "EUR")]).toEqual([1.5, 3, 1.5]);
  });
  it("puts what the owner typed first, wherever that rate applies", () => {
    expect(backOn(pick("American Express Cobalt", { dining: 10 }), "dining", "CAD")).toEqual({ pct: 10, points: null });
    // Their dining rate stops at the border, but their everyday one doesn't.
    expect(pct(pick("American Express Cobalt", { dining: 10, other: 2 }), "dining", "JPY")).toBe(2);
    // Tangerine lets you choose the categories, and they count abroad too.
    const tangerine = pick("Tangerine Money-Back", { dining: 2 });
    expect([pct(tangerine, "dining", "JPY"), pct(tangerine, "gas", "JPY")]).toEqual([2, 0.5]);
    expect(pct(pick("Wealthsimple Visa Infinite +", { other: 3 }), "dining", "JPY")).toBe(0);
  });
  it("counts a card we couldn't confirm as nothing, until the owner says", () => {
    expect(pct(pick("Home Trust Secured Visa"), "dining", "CAD")).toBe(0);
    expect(pct(pick("Home Trust Secured Visa", { other: 1 }), "dining", "CAD")).toBe(1);
  });
});

describe("backLines", () => {
  it("groups places that earn the same, best first", () => {
    expect(backLines(cobalt, "CAD")).toEqual([
      { pct: 5, points: 5, kinds: ["dining", "groceries"] },
      { pct: 2, points: 2, kinds: ["gas", "transit"] },
      { pct: 1, points: 1, kinds: ["other"] },
    ]);
    expect(backLines(cobalt, "JPY")).toEqual([{ pct: 1, points: 1, kinds: ["other"] }]);
  });
});

it("writes percentages without needless decimals", () => {
  expect([5, 2.5, 1.25, 3.3333, 1.9999999999999998, 0].map((value) => percent(value))).toEqual(["5%", "2.5%", "1.25%", "3.33%", "2%", "0%"]);
  // A cash back rate is exact, and an alert only rounds points.
  expect(adviseAt({ ...toronto, kind: "other" }, [pick("SimplyCash")]).body).toContain("It earns 1.25% here.");
  expect(adviseAt({ ...toronto, kind: "groceries" }, [pick("BMO eclipse Visa Infinite")]).body).toContain("It earns about 3.3% in points on groceries.");
});

describe("readCards", () => {
  it("keeps good cards, without anything extra", () => {
    const changed = pick("Scotia Momentum Visa Infinite +", { dining: 3, other: 1 });
    expect(readCards([{ ...changed, colour: "red" }, { id: noFee.id }])).toEqual([changed, noFee]);
    expect(readCards([])).toEqual([]);
  });
  it.each([
    ["not a list", { id: noFee.id }],
    ["an unknown card", [{ id: "x", earns: {} }]],
    ["the same card twice", [noFee, noFee]],
    ["a silly reward", [{ id: noFee.id, earns: { gas: 500 } }]],
    ["words for a reward", [{ id: noFee.id, earns: { gas: "3" } }]],
    ["nothing in the list", [null]],
  ])("refuses %s", (_, input) => expect(readCards(input)).toBeNull());
});
