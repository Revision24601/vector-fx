import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { codeIsSet, codeMatches, newPass, passIsGood, PASS_SECONDS } from "./auth";

const NOW = 1_800_000_000;
beforeEach(() => vi.stubEnv("ALERTS_CODE", "correct horse battery"));
afterEach(() => vi.unstubAllEnvs());

describe("the setup code", () => {
  it("lets only the right one in", () => {
    expect(codeMatches("correct horse battery")).toBe(true);
    expect(codeMatches("  correct horse battery\n")).toBe(true);
    expect(codeMatches("correct horse batter")).toBe(false);
    expect(codeMatches("")).toBe(false);
  });
  it.each([undefined, "", "short"])("lets nobody in when it's %j", (code) => {
    vi.stubEnv("ALERTS_CODE", code);
    expect(codeIsSet()).toBe(false);
    expect(codeMatches(code ?? "")).toBe(false);
    expect(passIsGood("9999999999.abc", NOW)).toBe(false);
  });
});

describe("the pass", () => {
  it("lasts a year", () => {
    const pass = newPass(NOW);
    expect(passIsGood(pass, NOW)).toBe(true);
    expect(passIsGood(pass, NOW + PASS_SECONDS - 1)).toBe(true);
    expect(passIsGood(pass, NOW + PASS_SECONDS)).toBe(false);
  });
  it("stops working when the code changes", () => {
    const pass = newPass(NOW);
    vi.stubEnv("ALERTS_CODE", "a different code");
    expect(passIsGood(pass, NOW)).toBe(false);
  });
  it("can't be stretched or made up", () => {
    const [until, signature] = newPass(NOW).split(".");
    expect(passIsGood(`${Number(until) + 1}.${signature}`, NOW)).toBe(false);
    for (const bad of [undefined, "", ".", `${until}.`, `${until}`, `${until}.AAAA`, `${until}.${signature}.x`, `NaN.${signature}`]) {
      expect(passIsGood(bad, NOW), String(bad)).toBe(false);
    }
  });
});
