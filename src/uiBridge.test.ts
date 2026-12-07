import { describe, expect, it } from "vitest";
import { createBridge } from "./uiBridge";

describe("createBridge", () => {
  it("calls a watcher only when its slice changes", () => {
    const bridge = createBridge({ hp: 100, x: 0 });
    const seen: number[] = [];
    const stop = bridge.watch(
      (s) => s.hp,
      (hp) => seen.push(hp),
    );
    for (let x = 1; x <= 60; x++) bridge.set({ x });
    bridge.set({ hp: 90 });
    stop();
    bridge.set({ hp: 80 });
    expect(seen).toEqual([90]);
  });
});
