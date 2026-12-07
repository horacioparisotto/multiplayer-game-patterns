/**
 * A fixed-step simulation. Timers are never exact, so the world does not advance by "whatever time passed": it advances in
 * whole steps of the same size, and the remainder waits for the next call. The same inputs then give the same world.
 */
export function fixedStep(
  hz: number,
  step: (dtSeconds: number) => void,
  maxStepsPerCall = 5,
) {
  const stepMs = 1000 / hz;
  let pending = 0;

  return function advance(elapsedMs: number): number {
    pending += Math.max(0, elapsedMs);
    let steps = 0;
    while (pending >= stepMs && steps < maxStepsPerCall) {
      step(stepMs / 1000);
      pending -= stepMs;
      steps++;
    }
    // After a long stall, drop the backlog instead of replaying it: a
    // server that tries to catch up never does.
    if (steps === maxStepsPerCall) pending %= stepMs;
    return steps;
  };
}
