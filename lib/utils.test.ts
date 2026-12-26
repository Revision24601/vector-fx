import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

// Smoke test: proves the test runner and the "@/..." import alias work.
describe("cn", () => {
  it("drops falsy values and lets the last conflicting class win", () => {
    expect(cn("p-2", false, undefined, "p-4")).toBe("p-4");
  });
});
