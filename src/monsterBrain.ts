/**
 * Monster behaviour as a pure function: the current mood and what the monster can sense go in, the next mood comes out.
 * No timers, no sockets and no sprites, so every rule can be tested in a line.
 */
export type Mood = "idle" | "chase" | "attack" | "flee" | "return";

export type Senses = {
  distanceToTarget: number | null;
  distanceFromHome: number;
  healthFraction: number;
};

export type Temper = {
  sight: number;
  reach: number;
  leash: number;
  fleeBelow: number;
};

export function nextMood(mood: Mood, s: Senses, t: Temper): Mood {
  // Going home is a commitment: without it a monster at the edge of
  // its leash flickers between chasing and returning.
  if (mood === "return")
    return s.distanceFromHome < 1 ? "idle" : "return";
  if (s.distanceFromHome > t.leash) return "return";
  if (s.distanceToTarget === null || s.distanceToTarget > t.sight)
    return mood === "idle" ? "idle" : "return";
  if (s.healthFraction < t.fleeBelow) return "flee";
  return s.distanceToTarget <= t.reach ? "attack" : "chase";
}
