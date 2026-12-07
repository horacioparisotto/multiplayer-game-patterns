import { describe, expect, it } from "vitest";
import { MovementGuard } from "./movementGuard";

const guard = () =>
  new MovementGuard({ maxSpeed: 100, slack: 10, maxGapSeconds: 2 });

describe("MovementGuard", () => {
  it("accepts what can be walked and refuses a jump", () => {
    const g = guard();
    g.accept("a", { x: 0, y: 0 }, 0);
    expect(g.accept("a", { x: 100, y: 0 }, 1000)).toBe(true);
    expect(g.accept("a", { x: 900, y: 0 }, 1100)).toBe(false);
    expect(g.accept("a", { x: 105, y: 0 }, 1100)).toBe(true);
  });

  it("does not let silence buy distance", () => {
    const g = guard();
    g.accept("a", { x: 0, y: 0 }, 0);
    expect(g.accept("a", { x: 5000, y: 0 }, 60_000)).toBe(false);
  });

  it("starts over after a server-side teleport", () => {
    const g = guard();
    g.accept("a", { x: 0, y: 0 }, 0);
    g.forget("a");
    expect(g.accept("a", { x: 5000, y: 0 }, 10)).toBe(true);
  });
});
