/**
 * The client moves itself so it feels instant; the server only refuses what no honest client could do. A reported position
 * is accepted when it is reachable from the last accepted one in the time that passed.
 */
export type Point = { x: number; y: number };
export type Limits = {
  maxSpeed: number;
  slack: number;
  maxGapSeconds: number;
};

export class MovementGuard {
  private last = new Map<string, Point & { at: number }>();

  constructor(private readonly limits: Limits) {}

  /**
   * Returns whether the move is believed. A refused move does not
   * become the new reference.
   */
  accept(playerId: string, next: Point, nowMs: number): boolean {
    const prev = this.last.get(playerId);
    if (prev) {
      // A silent client (a tab in the background) cannot bank time
      // and then jump across the map.
      const seconds = Math.min(
        this.limits.maxGapSeconds,
        Math.max(0, (nowMs - prev.at) / 1000),
      );
      const reach =
        this.limits.maxSpeed * seconds + this.limits.slack;
      if (Math.hypot(next.x - prev.x, next.y - prev.y) > reach)
        return false;
    }
    this.last.set(playerId, { x: next.x, y: next.y, at: nowMs });
    return true;
  }

  /**
   * Call on a teleport the server itself ordered (a door, a revival),
   * and when a player leaves.
   */
  forget(playerId: string): void {
    this.last.delete(playerId);
  }
}
