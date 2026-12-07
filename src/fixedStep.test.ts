import { describe, expect, it } from "vitest";
import { fixedStep } from "./fixedStep";

describe("fixedStep", () => {
  it("runs whole steps and keeps the remainder", () => {
    const seen: number[] = [];
    const advance = fixedStep(20, (dt) => seen.push(dt));
    expect(advance(30)).toBe(0);
    expect(advance(30)).toBe(1);
    expect(advance(90)).toBe(2);
    expect(seen).toEqual([0.05, 0.05, 0.05]);
  });

  it("does not replay a long stall", () => {
    const advance = fixedStep(20, () => {});
    expect(advance(10_000)).toBe(5);
    expect(advance(10)).toBe(0);
  });
});
