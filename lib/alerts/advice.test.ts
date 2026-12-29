import { describe, expect, it } from "vitest";
import { getBanks } from "../bank-cards";
import { countries } from "../countries";
import { adviseAt, rankCards, readCards, type MyCard, type Visit } from "./advice";

const id = (name: string) => {
  const card = getBanks("CA").flatMap((b) => b.cards).find((c) => c.name === name);
  if (!card) throw new Error(`No card called ${name}`);
  return card.id;
};
const momentum: MyCard = { id: id("Scotia Momentum Visa Infinite +"), earns: { dining: 3, other: 1 } };
const noFee: MyCard = { id: id("Wealthsimple Visa Infinite +"), earns: { other: 1 } };
const cobalt: MyCard = { id: id("American Express Cobalt"), earns: { dining: 5, other: 1 } };
const usd: MyCard = { id: id("TD U.S. Dollar Visa"), earns: {} };
const pcCard: MyCard = { id: id("PC Mastercard"), earns: { other: 9 } };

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
  it("names the card that earns the most", () => {
    expect(adviseAt(toronto, [noFee, momentum])).toEqual({
      title: "Kyushu Izakaya",
      body: "Use your Scotia Momentum Visa Infinite +. It earns 3% at restaurants and bars.",
      path: "/dashboard/payments?country=CA",
    });
  });
  it("names a second card when the best is an Amex", () => {
    expect(adviseAt(toronto, [momentum, cobalt]).body).toBe(
      "Use your American Express Cobalt. It earns 5% at restaurants and bars. If they don't take Amex, use your Scotia Momentum Visa Infinite +."
    );
    expect(adviseAt(toronto, [cobalt]).body).toContain("Have another way to pay");
  });
  it("doesn't pretend to know better without cards or rewards", () => {
    const plain = "Pay in CAD. There's nothing to convert, so any card is fine.";
    expect(adviseAt(toronto, []).body).toBe(plain);
    expect(adviseAt(toronto, [{ ...noFee, earns: {} }]).body).toBe(plain);
  });
});

describe("abroad", () => {
  it("takes the foreign fee off the reward", () => {
    // 3% less 2.5% is 0.5%, so 1% with no fee wins.
    expect(adviseAt(japan, [momentum, noFee]).body).toBe(
      "Pay in JPY, not CAD. Use your Wealthsimple Visa Infinite +. It has no foreign fee and earns 1% at restaurants and bars."
    );
    // 5% less 2.5% is 2.5%, so the fee is worth paying.
    expect(adviseAt(japan, [noFee, cobalt]).body).toBe(
      "Pay in JPY, not CAD. Use your American Express Cobalt. It earns 5% at restaurants and bars, less a 2.5% foreign fee. If they don't take Amex, use your Wealthsimple Visa Infinite +."
    );
  });
  it("says more on the first check-in in a country", () => {
    const { body } = adviseAt({ ...japan, firstHere: true }, [noFee]);
    expect(body).toMatch(/^You're in Japan\. Pay in JPY, not CAD\./);
    expect(body).toMatch(/Japan still runs largely on cash\.$/);
    expect(adviseAt(visit("US", "United States", { firstHere: true }), []).body).toMatch(/^You're in the United States\. Pay in USD/);
  });
  it("uses a US dollar card in the US, but not in Japan", () => {
    const plain: MyCard = { ...momentum, earns: {} };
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
      const { body } = adviseAt(visit(code, name, { firstHere: true }), [cobalt, noFee]);
      expect(body.length, `${name}: ${body}`).toBeLessThan(420);
      expect(body, name).not.toMatch(/undefined|null|NaN|!/);
    }
  });
});

describe("readCards", () => {
  it("keeps good cards, without anything extra", () => {
    expect(readCards([{ ...momentum, colour: "red" }, { id: noFee.id }])).toEqual([momentum, { id: noFee.id, earns: {} }]);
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
