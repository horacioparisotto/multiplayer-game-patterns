/**
 * The bridge between a game loop and a UI framework. The loop writes as often as it likes; a subscriber is only called when
 * the slice it selected really changed, so a health bar does not re-render sixty times a second.
 */
export function createBridge<State extends object>(initial: State) {
  let state = initial;
  const listeners = new Set<() => void>();

  return {
    get: (): State => state,
    set(patch: Partial<State>): void {
      state = { ...state, ...patch };
      listeners.forEach((notify) => notify());
    },
    watch<Slice>(
      select: (s: State) => Slice,
      onChange: (slice: Slice) => void,
    ): () => void {
      let seen = select(state);
      const notify = () => {
        const next = select(state);
        if (Object.is(next, seen)) return;
        seen = next;
        onChange(next);
      };
      listeners.add(notify);
      return () => void listeners.delete(notify);
    },
  };
}
