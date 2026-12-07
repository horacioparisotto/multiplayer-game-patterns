/**
 * A save sent by a browser is a claim, not a fact. The server writes down what it saw the player earn and accepts a save only
 * up to "what was saved before, plus what was earned since". What does not add up is trimmed, and the rest is kept.
 */
export type Save = {
  gold: number;
  xp: number;
  items: Record<string, number>;
};
export type Checked = { save: Save; rejected: string[] };

const whole = (n: unknown): number =>
  typeof n === "number" && Number.isFinite(n) && n > 0
    ? Math.floor(n)
    : 0;

export class Ledger {
  private earned: Save = { gold: 0, xp: 0, items: {} };

  gold(amount: number): void {
    this.earned.gold += whole(amount);
  }

  xp(amount: number): void {
    this.earned.xp += whole(amount);
  }

  item(id: string, count = 1): void {
    this.earned.items[id] =
      (this.earned.items[id] ?? 0) + whole(count);
  }

  /**
   * Check a claimed save against the previous one, then start a new
   * page of the ledger.
   */
  reconcile(previous: Save, claimed: Save): Checked {
    const rejected: string[] = [];
    const upTo = (name: string, asked: number, allowed: number) => {
      if (whole(asked) > allowed) rejected.push(name);
      return Math.min(whole(asked), allowed);
    };

    const items: Record<string, number> = {};
    for (const [id, count] of Object.entries(claimed.items)) {
      const kept = upTo(
        `item:${id}`,
        count,
        (previous.items[id] ?? 0) + (this.earned.items[id] ?? 0),
      );
      if (kept > 0) items[id] = kept;
    }
    const save = {
      gold: upTo(
        "gold",
        claimed.gold,
        previous.gold + this.earned.gold,
      ),
      xp: upTo("xp", claimed.xp, previous.xp + this.earned.xp),
      items,
    };
    this.earned = { gold: 0, xp: 0, items: {} };
    return { save, rejected };
  }
}
