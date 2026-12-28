import { describe, expect, it } from "vitest";
import { annualFeeOn, corrections, getBanks, replacedIssuers, tidyName } from "./bank-cards";
import { bankBrands } from "./card-brands";
import list from "./data/ca-cards.json";

const banks = getBanks("CA");
const all = banks.flatMap((bank) => bank.cards.map((card) => ({ bank, card })));
const find = (bankId: string, name: string) =>
  banks.find((b) => b.id === bankId)!.cards.find((c) => c.name === name)!;

describe("Canadian bank cards", () => {
  it("gives every bank a look and at least one card", () => {
    for (const bank of banks) {
      expect(bankBrands[bank.id], bank.id).toBeDefined();
      expect(bank.cards.length, bank.id).toBeGreaterThan(0);
    }
  });

  it("sources every card", () => {
    for (const { bank, card } of all) {
      const label = `${bank.name}: ${card.name}`;
      expect(card.source.url, label).toMatch(/^https:\/\//);
      expect(card.source.checked, label).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(card.url, label).toMatch(/^https?:\/\/[^ ]+$/);
    }
  });

  it("keeps fees believable, and explains the ones it can't confirm", () => {
    for (const { bank, card } of all) {
      const label = `${bank.name}: ${card.name}`;
      if (card.foreignFeePct === null) expect(card.note, label).toBeTruthy();
      else expect(card.foreignFeePct >= 0 && card.foreignFeePct <= 4, label).toBe(true);
      if (card.annualFee === null) expect(card.note, label).toBeTruthy();
      else expect(card.annualFee >= 0 && card.annualFee < 1000, label).toBe(true);
    }
  });

  it("never lists a card twice, or a business or prepaid one", () => {
    for (const bank of banks) {
      const names = bank.cards.map((c) => c.name);
      expect(new Set(names).size, `${bank.name}: ${names.join(", ")}`).toBe(names.length);
      const ids = bank.cards.map((c) => c.id);
      expect(new Set(ids).size, bank.name).toBe(ids.length);
    }
    for (const { card } of all) expect(card.name).not.toMatch(/business|prepaid/i);
  });

  it("uses every issuer in the government list, so a new one can't go missing", () => {
    const issuers = new Set(list.cards.map((c) => c.issuer));
    const used = new Set(list.cards.filter((c) => all.some((a) => a.card.id === c.id)).map((c) => c.issuer));
    for (const issuer of issuers) {
      expect(used.has(issuer) || replacedIssuers.includes(issuer), issuer).toBe(true);
    }
  });

  it("applies every correction, so a renamed card can't quietly lose one", () => {
    const names = new Set(all.map(({ card }) => card.name));
    for (const name of Object.keys(corrections)) expect(names.has(name), name).toBe(true);
  });

  it("knows which cards have no foreign fee", () => {
    const free = all.filter(({ card }) => card.foreignFeePct === 0).map(({ card }) => card.name);
    expect(free.sort()).toEqual([
      "BMO eclipse Visa Infinite Privilege",
      "Capital One Quicksilver World Elite Mastercard",
      "Capital One Quicksilver World Mastercard",
      "Home Trust Preferred Visa",
      "Rogers Red World Legend Mastercard",
      "Scotiabank Gold American Express",
      "Scotiabank Passport Visa Infinite +",
      "Scotiabank Passport Visa Infinite Privilege",
      "Scotiabank Platinum American Express",
      "Wealthsimple Visa Infinite +",
      "Wealthsimple Visa Infinite Privilege",
    ]);
  });

  it("has nothing for countries we don't cover", () => {
    expect(getBanks("TH")).toEqual([]);
  });
});

describe("annualFeeOn", () => {
  const card = find("amex", "American Express Aeroplan");
  it("shows today's fee and the announced change", () => {
    expect(annualFeeOn(card, "2027-01-11")).toEqual({
      fee: 120,
      next: { amount: 150, from: "2027-01-12" },
    });
  });
  it("switches on the day", () => {
    expect(annualFeeOn(card, "2027-01-12")).toEqual({ fee: 150, next: undefined });
  });
});

describe("tidyName", () => {
  it.each([
    ["CIBC Aventura VISA Infinite Card", "CIBC Aventura Visa Infinite"],
    ["CIBC Select VISA Card (Low Rate)", "CIBC Select Visa (Low Rate)"],
    ["CIBC Dividend VISA Card for Students", "CIBC Dividend Visa for Students"],
    ["BMO Blue Rewards Mastercard (Quebec)", "BMO Blue Rewards Mastercard"],
    ["American Express Aeroplan Reserve Card (Charge Card)", "American Express Aeroplan Reserve"],
    ["Tangerine Money-Back Credit Card", "Tangerine Money-Back"],
    ["The Platinum Card", "The Platinum Card"],
    ["World Elite Mastercard National Bank", "World Elite Mastercard"],
    ["ECHO Cashback MasterCard", "ECHO Cashback Mastercard"],
  ])("%s", (from, to) => expect(tidyName(from)).toBe(to));
});
