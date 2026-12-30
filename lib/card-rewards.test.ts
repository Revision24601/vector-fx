import { describe, expect, it } from "vitest";
import { backOn } from "./alerts/advice";
import { placeKinds } from "./alerts/check-in";
import { getBanks } from "./bank-cards";
import { cardRewards, rewardsOf, unknownRewards } from "./card-rewards";

const all = getBanks("CA").flatMap((bank) => bank.cards.map((card) => ({ bank, card })));
const known = all.flatMap(({ card }) => {
  const rewards = rewardsOf(card.id);
  return rewards ? [{ name: card.name, id: card.id, rewards }] : [];
});

describe("card rewards", () => {
  it("covers every card, except the ones we couldn't confirm", () => {
    const missing = all.filter(({ card }) => !rewardsOf(card.id)).map(({ card }) => card.name);
    expect(all).toHaveLength(160);
    expect(missing.sort()).toEqual([...unknownRewards].sort());
  });

  it("has no entry for a card or bank that isn't on the list", () => {
    const names = new Set(all.map(({ bank, card }) => `${bank.id}: ${card.name}`));
    const entries = Object.entries(cardRewards).flatMap(([bank, cards]) =>
      Object.keys(cards).map((name) => `${bank}: ${name}`)
    );
    expect(entries.filter((entry) => !names.has(entry))).toEqual([]);
  });

  it.each(known)("$name has a source, a date and believable rates", ({ id, rewards }) => {
    for (const source of [rewards.source, rewards.points?.source]) {
      if (!source) continue;
      expect(source.name).not.toBe("");
      expect(source.url).toMatch(/^https?:\/\/[^\s]+\.[^\s]+$/);
      expect(source.checked).toMatch(/^2026-12-\d\d$/);
    }
    // A bonus below the everyday rate, or worth over 10%, would be a typing mistake.
    for (const [kind, rate] of Object.entries(rewards.earns)) {
      expect(rate, kind).toBeGreaterThanOrEqual(kind === "other" ? 0 : rewards.earns.other);
    }
    for (const currency of ["CAD", "USD", "JPY"]) {
      for (const kind of placeKinds) {
        const { pct } = backOn({ id, earns: {} }, kind, currency);
        expect(pct, `${kind} in ${currency}`).toBeGreaterThanOrEqual(0);
        expect(pct, `${kind} in ${currency}`).toBeLessThanOrEqual(10);
      }
    }
  });

  it.each(known)("$name only limits bonuses it has", ({ rewards: { earns, canadaOnly } }) => {
    const bonuses = Object.keys(earns).filter((kind) => kind !== "other");
    if (canadaOnly === true) expect(bonuses).not.toHaveLength(0);
    else expect(bonuses).toEqual(expect.arrayContaining(canadaOnly ?? []));
  });

  it("says what points are worth, and where that comes from", () => {
    const basis = (name: string) => rewardsOf(all.find(({ card }) => card.name === name)!.card.id)!.points!;
    expect(basis("BMO eclipse Visa Infinite")).toMatchObject({ basis: "150 points get you $1 of travel" });
    expect(basis("BMO eclipse Visa Infinite").cents).toBeCloseTo(0.667, 3);
    expect(basis("American Express Cobalt")).toMatchObject({
      cents: 1,
      basis: "1,000 points get you $10 as a statement credit",
    });
    expect(basis("TD Aeroplan Visa Infinite").basis).toMatch(/estimate/);
  });

  it("writes every note as plain sentences", () => {
    for (const { name, rewards } of known) {
      for (const note of [rewards.note, rewards.points?.note]) {
        if (note) expect(note, name).toMatch(/^[A-Z0-9].*[^!]\.$/);
      }
    }
  });
});
