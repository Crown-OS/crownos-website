import { add, scale, subtract, type Vector } from "./vector";

export type SpringMotion = { position: Vector; velocity: Vector };

export type SpringTuning = { response: number; dampingRatio: number };

const SUBSTEP_SECONDS = 1 / 240;

export function stepDampedSpring(
  motion: SpringMotion,
  target: Vector,
  { response, dampingRatio }: SpringTuning,
  elapsedSeconds: number,
): SpringMotion {
  const angularFrequency = (2 * Math.PI) / response;
  const stiffness = angularFrequency ** 2;
  const damping = 2 * dampingRatio * angularFrequency;
  let { position, velocity } = motion;
  for (let remaining = elapsedSeconds; remaining > 0; ) {
    const step = Math.min(SUBSTEP_SECONDS, remaining);
    const pull = scale(subtract(target, position), stiffness);
    const drag = scale(velocity, damping);
    velocity = add(velocity, scale(subtract(pull, drag), step));
    position = add(position, scale(velocity, step));
    remaining -= step;
  }
  return { position, velocity };
}
