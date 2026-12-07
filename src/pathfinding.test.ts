import { describe, expect, it } from "vitest";
import { findPath, type Blocked } from "./pathfinding";

const grid =
  (rows: string[]): Blocked =>
  (x, y) =>
    rows[y]?.[x] !== ".";

describe("findPath", () => {
  it("walks around a wall", () => {
    const path = findPath(
      [0, 0],
      [2, 0],
      grid([".#.", ".#.", "..."]),
    )!;
    expect(path[0]).toEqual([0, 0]);
    expect(path.at(-1)).toEqual([2, 0]);
    expect(path).toContainEqual([1, 2]);
  });

  it("does not cut a corner", () => {
    expect(findPath([0, 0], [1, 1], grid([".#", "#."]))).toBeNull();
  });
});
