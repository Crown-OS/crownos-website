export type SpringState = { position: number; velocity: number };

export function springAngularFrequency(responseSeconds: number) {
  return (2 * Math.PI) / responseSeconds;
}

export function stepCriticallyDampedSpring(
  state: SpringState,
  target: number,
  angularFrequency: number,
  elapsedSeconds: number,
): SpringState {
  const offset = state.position - target;
  const drift = state.velocity + angularFrequency * offset;
  const decay = Math.exp(-angularFrequency * elapsedSeconds);
  const undecayedOffset = offset + drift * elapsedSeconds;
  return {
    position: target + undecayedOffset * decay,
    velocity: (drift - angularFrequency * undecayedOffset) * decay,
  };
}
