import { describe, expect, it } from "vitest";
import { changeHomeCurrency, parseSaved, resolveSettings } from "./settings";

describe("settings", () => {
  it("starts with CAD, 2.5% and the card fee applying to conversions", () => {
    expect(resolveSettings({})).toMatchObject({
      homeCurrency: "CAD",
      cardFeePct: 2.5,
      feeAppliesToDcc: true,
    });
  });
  it("uses 3% for US cards", () => {
    expect(resolveSettings({ homeCurrency: "USD" }).cardFeePct).toBe(3);
  });
  it("keeps a 0% card at 0%", () => {
    expect(resolveSettings({ cardFeePct: 0 }).cardFeePct).toBe(0);
  });
  it("drops the old fees when the home currency changes", () => {
    const next = changeHomeCurrency({ cardFeePct: 0, bankAtmFee: 5, feeAppliesToDcc: false }, "JPY");
    expect(resolveSettings(next)).toMatchObject({ cardFeePct: 2.5, bankAtmFee: 0, feeAppliesToDcc: false });
  });
  it.each([null, "", "not json", "null", "[]", '{"homeCurrency":"ZZZ","cardFeePct":-1}'])(
    "survives stored value %s",
    (json) => {
      expect(resolveSettings(parseSaved(json))).toEqual(resolveSettings({}));
    }
  );
});
