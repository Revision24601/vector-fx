import { describe, expect, it } from "vitest";
import { parseAmount } from "./parse-amount";

describe("parseAmount", () => {
  it.each([
    ["1,234.50", 1234.5],
    ["1.234,50", 1234.5],
    ["12,50", 12.5],
    ["12.50", 12.5],
    ["1 234,50", 1234.5],
    ["1\u00a0234,50", 1234.5],
    ["1'234.50", 1234.5],
    ["1,234", 1234],
    ["1.234", 1234],
    ["1,234,567", 1234567],
    ["1.234.567,89", 1234567.89],
    ["12,34,567.50", 1234567.5],
    ["0.500", 0.5],
    ["0,5", 0.5],
    [",50", 0.5],
    ["12.", 12],
    ["500000", 500000],
    ["0", 0],
  ])("reads %s as %d", (text, value) => {
    expect(parseAmount(text)).toBe(value);
  });

  it("treats a point as the decimal mark for three-decimal currencies", () => {
    expect(parseAmount("1.234", 3)).toBe(1.234);
    expect(parseAmount("1,234", 3)).toBe(1234);
  });

  it.each(["", "abc", "12a", "-5", "1,23,4", "1.2.3", "1,2,3.4", ".", "1.234,5,6"])(
    "rejects %s",
    (text) => {
      expect(parseAmount(text)).toBeNull();
    }
  );
});
