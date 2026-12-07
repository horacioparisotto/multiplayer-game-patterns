/**
 * A* on a tile grid, eight directions, without cutting corners: a creature must not slip diagonally between two walls.
 * The search is capped so one unreachable target cannot eat a server tick.
 */
export type Tile = readonly [x: number, y: number];
export type Blocked = (x: number, y: number) => boolean;

const STEPS: Tile[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const estimate = ([ax, ay]: Tile, [bx, by]: Tile): number => {
  const dx = Math.abs(ax - bx);
  const dy = Math.abs(ay - by);
  return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
};

export function findPath(
  start: Tile,
  goal: Tile,
  blocked: Blocked,
  maxExpanded = 2000,
): Tile[] | null {
  type Node = {
    tile: Tile;
    cost: number;
    score: number;
    from: Node | null;
  };
  const key = ([x, y]: Tile) => `${x},${y}`;
  const open: Node[] = [
    {
      tile: start,
      cost: 0,
      score: estimate(start, goal),
      from: null,
    },
  ];
  const best = new Map<string, number>([[key(start), 0]]);

  for (
    let expanded = 0;
    open.length > 0 && expanded < maxExpanded;
    expanded++
  ) {
    // A linear scan is enough at this size; a binary heap is the next
    // step if maps grow.
    let at = 0;
    for (let i = 1; i < open.length; i++)
      if (open[i]!.score < open[at]!.score) at = i;
    const node = open.splice(at, 1)[0]!;
    const [x, y] = node.tile;

    if (x === goal[0] && y === goal[1]) {
      const path: Tile[] = [];
      for (let n: Node | null = node; n; n = n.from)
        path.unshift(n.tile);
      return path;
    }
    for (const [dx, dy] of STEPS) {
      const next: Tile = [x + dx, y + dy];
      if (blocked(next[0], next[1])) continue;
      if (dx && dy && (blocked(x + dx, y) || blocked(x, y + dy)))
        continue;
      const cost = node.cost + (dx && dy ? Math.SQRT2 : 1);
      if (cost >= (best.get(key(next)) ?? Infinity)) continue;
      best.set(key(next), cost);
      open.push({
        tile: next,
        cost,
        score: cost + estimate(next, goal),
        from: node,
      });
    }
  }
  return null;
}
