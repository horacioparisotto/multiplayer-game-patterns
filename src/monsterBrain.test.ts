import { describe, expect, it } from "vitest";
import { nextMood, type Senses } from "./monsterBrain";

const temper = { sight: 8, reach: 1.5, leash: 20, fleeBelow: 0.2 };
const calm: Senses = {
  distanceToTarget: null,
  distanceFromHome: 0,
  healthFraction: 1,
};

describe("nextMood", () => {
  it("notices, chases and attacks", () => {
    expect(
      nextMood("idle", { ...calm, distanceToTarget: 6 }, temper),
    ).toBe("chase");
    expect(
      nextMood("chase", { ...calm, distanceToTarget: 1 }, temper),
    ).toBe("attack");
  });

  it("runs away when nearly dead", () => {
    expect(
      nextMood(
        "attack",
        { ...calm, distanceToTarget: 1, healthFraction: 0.1 },
        temper,
      ),
    ).toBe("flee");
  });

  it("gives up past its leash and walks all the way home", () => {
    const far = {
      ...calm,
      distanceToTarget: 2,
      distanceFromHome: 25,
    };
    expect(nextMood("chase", far, temper)).toBe("return");
    expect(
      nextMood("return", { ...far, distanceFromHome: 10 }, temper),
    ).toBe("return");
    expect(nextMood("return", calm, temper)).toBe("idle");
  });
});
