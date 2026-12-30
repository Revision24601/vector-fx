import { describe, expect, it } from "vitest";
import {
  atmCost,
  boothCost,
  cardCost,
  compareDcc,
  compareMethods,
  dccCost,
  netRewardPct,
  pointsBackPct,
} from "./costs";

describe("single costs", () => {
  it("adds the card fee to a local-currency purchase", () => {
    expect(cardCost(100, 1.5, 2.5)).toBeCloseTo(153.75, 6);
  });

  it("adds the card fee to a converted purchase only when the card charges it", () => {
    expect(dccCost(160, 2.5, true)).toBeCloseTo(164, 6);
    expect(dccCost(160, 2.5, false)).toBe(160);
  });

  it("converts the ATM owner's fee from local currency", () => {
    // ¥220 owner's fee with a yen home currency must cost ¥220, not ¥3.50.
    expect(
      atmCost({ cash: 10000, mid: 1, ownerFee: 220, debitFeePct: 0, bankFee: 0, withdrawals: 1 })
    ).toBe(10220);
  });

  it("charges the percentage on the owner's fee and repeats flat fees per withdrawal", () => {
    // (10,000 + 250 × 2) × 0.04 × 1.025 + 5 × 2 = 430.50 + 10
    expect(
      atmCost({ cash: 10000, mid: 0.04, ownerFee: 250, debitFeePct: 2.5, bankFee: 5, withdrawals: 2 })
    ).toBeCloseTo(440.5, 6);
  });

  it("adds the booth markup", () => {
    expect(boothCost(200, 1.5, 8)).toBeCloseTo(324, 6);
  });
});

describe("compareDcc", () => {
  const base = { mid: 1.07, cardFeePct: 1, feeAppliesToDcc: false };

  it("says decline when the terminal costs more", () => {
    const r = compareDcc({ ...base, bill: 1234.5, offer: 1420 });
    expect(r.verdict).toBe("decline");
    expect(r.saving).toBeCloseTo(85.9, 1);
    expect(r.markupPct).toBeCloseTo(7.5, 1);
  });

  it("says accept, with a saving, when the terminal is cheaper", () => {
    const r = compareDcc({ ...base, cardFeePct: 3, bill: 100, offer: 107.5 });
    expect(r.verdict).toBe("accept");
    expect(r.saving).toBeCloseTo(2.71, 2);
  });

  it("doesn't assume the card fee disappears", () => {
    // Same bill, but the card also charges its fee on converted purchases.
    const r = compareDcc({ bill: 100, offer: 109, mid: 1.07, cardFeePct: 3, feeAppliesToDcc: true });
    expect(r.verdict).toBe("decline");
    expect(r.saving).toBeCloseTo((109 - 107) * 1.03, 6);
  });

  it("calls gaps under 0.5% of the bill the same", () => {
    expect(compareDcc({ ...base, cardFeePct: 0, bill: 100, offer: 107.5 }).verdict).toBe("same");
    expect(compareDcc({ ...base, cardFeePct: 0, bill: 100, offer: 106.5 }).verdict).toBe("same");
    expect(compareDcc({ ...base, cardFeePct: 0, bill: 100, offer: 107.6 }).verdict).toBe("decline");
  });

  it("flags amounts that can't belong together", () => {
    expect(compareDcc({ ...base, bill: 1, offer: 1420 }).suspicious).toBe(true);
    expect(compareDcc({ ...base, bill: 100, offer: 118 }).suspicious).toBe(false);
  });
});

describe("compareMethods", () => {
  const by = (r: ReturnType<typeof compareMethods>, m: string) => r.find((x) => x.method === m)!;

  it("ranks by total", () => {
    const r = compareMethods({ card: 102, atm: 110, booth: 108 });
    expect(by(r, "card").best).toBe(true);
    expect(by(r, "atm").extra).toBe(8);
  });

  it("never ranks a method that doesn't work", () => {
    const r = compareMethods({ card: null, atm: null, booth: 108 });
    expect(by(r, "card")).toMatchObject({ total: null, best: false });
    expect(by(r, "booth").best).toBe(true);
  });

  it("has no best when nothing can be priced", () => {
    expect(compareMethods({ card: null, atm: null, booth: null }).some((x) => x.best)).toBe(false);
  });

  it("marks near ties", () => {
    const r = compareMethods({ card: 100, atm: 100.4, booth: 108 });
    expect(by(r, "atm").nearBest).toBe(true);
    expect(by(r, "booth").nearBest).toBe(false);
  });
});

describe("pointsBackPct", () => {
  it("multiplies the points by what each is worth", () => {
    expect(pointsBackPct(5, 1)).toBe(5);
    expect(pointsBackPct(6, 0.5)).toBe(3);
    expect(pointsBackPct(1.5, 2)).toBe(3);
    expect(pointsBackPct(0, 1)).toBe(0);
  });
});

describe("netRewardPct", () => {
  it("takes the foreign fee off the reward", () => {
    expect(netRewardPct(3, 2.5)).toBeCloseTo(0.5, 6);
    expect(netRewardPct(1, 0)).toBe(1);
    expect(netRewardPct(0, 2.5)).toBe(-2.5);
  });
});
