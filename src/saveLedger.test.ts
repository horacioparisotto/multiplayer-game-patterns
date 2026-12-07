import { describe, expect, it } from "vitest";
import { Ledger } from "./saveLedger";

const before = { gold: 10, xp: 100, items: { potion: 1 } };

describe("Ledger", () => {
  it("accepts what was earned", () => {
    const ledger = new Ledger();
    ledger.gold(5);
    ledger.xp(20);
    ledger.item("sword");
    const claimed = {
      gold: 15,
      xp: 120,
      items: { potion: 1, sword: 1 },
    };
    expect(ledger.reconcile(before, claimed)).toEqual({
      save: claimed,
      rejected: [],
    });
  });

  it("trims what does not add up and keeps the rest", () => {
    const { save, rejected } = new Ledger().reconcile(before, {
      gold: 999_999,
      xp: 100,
      items: { crown: 1, potion: 1 },
    });
    expect(save).toEqual(before);
    expect(rejected).toEqual(["item:crown", "gold"]);
  });

  it("spends each earning only once", () => {
    const ledger = new Ledger();
    ledger.gold(5);
    const first = ledger.reconcile(before, { ...before, gold: 15 });
    expect(
      ledger.reconcile(first.save, { ...before, gold: 20 }).save.gold,
    ).toBe(15);
  });
});
