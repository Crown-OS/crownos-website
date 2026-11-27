import {
  add,
  dot,
  length,
  lerp,
  scale,
  subtract,
  type Vector,
  vector,
} from "@/util/vector";

export type PeelMode = "idle" | "approach" | "reveal" | "drag" | "complete";

export type PeelViewport = { width: number; height: number };

export type PeelShape = {
  tip: Vector;
  tipIndex: number;
  foldMidpoint: Vector;
  foldNormal: Vector;
  reach: number;
  removed: Vector[];
  flap: Vector[];
  isFullyPeeled: boolean;
};

const COMPACT_WIDTH = 640;
const COMPLETION_SHARE = 0.22;
const FINISH_OVERSHOOT = 160;
const EDGE_INSET = 1;
const MIN_REACH = 0.5;
const POINTER_TILT = 0.4;
const MIN_DIRECTION_COMPONENT = 0.25;
const REVEAL_ZONE_SHARE = 1.1;
const APPROACH_REACH_SHARE = 0.7;

const SIZES = {
  regular: { idle: 52, reveal: 200, approachZone: 460 },
  compact: { idle: 40, reveal: 170, approachZone: 0 },
} as const;

const DIAGONAL = vector(-Math.SQRT1_2, Math.SQRT1_2);

export function readViewport(): PeelViewport {
  const { clientWidth, clientHeight } = document.documentElement;
  return { width: clientWidth, height: clientHeight };
}

const sizesFor = ({ width }: PeelViewport) =>
  width < COMPACT_WIDTH ? SIZES.compact : SIZES.regular;

const cornerOf = ({ width }: PeelViewport) => vector(width, 0);

const viewportCorners = ({ width, height }: PeelViewport) => [
  vector(0, 0),
  vector(width, 0),
  vector(width, height),
  vector(0, height),
];

const unit = (value: Vector, fallback = DIAGONAL) => {
  const size = length(value);
  return size < MIN_REACH ? fallback : scale(value, 1 / size);
};

function towardPointer(viewport: PeelViewport, pointer?: Vector) {
  if (!pointer) return DIAGONAL;
  const pointerDirection = unit(subtract(pointer, cornerOf(viewport)));
  const tilted = unit(lerp(DIAGONAL, pointerDirection, POINTER_TILT));
  return unit(
    vector(
      Math.min(tilted.x, -MIN_DIRECTION_COMPONENT),
      Math.max(tilted.y, MIN_DIRECTION_COMPONENT),
    ),
  );
}

export function tipAt(viewport: PeelViewport, size: number, pointer?: Vector) {
  return add(
    cornerOf(viewport),
    scale(towardPointer(viewport, pointer), size * Math.SQRT2),
  );
}

export const idleTip = (viewport: PeelViewport) =>
  tipAt(viewport, sizesFor(viewport).idle);

export const revealTip = (viewport: PeelViewport, pointer?: Vector) =>
  tipAt(viewport, sizesFor(viewport).reveal, pointer);

const cornerDistance = (viewport: PeelViewport, pointer: Vector) =>
  viewport.width - pointer.x + pointer.y;

export function hoverIntent(viewport: PeelViewport, pointer: Vector) {
  const { idle, reveal, approachZone } = sizesFor(viewport);
  const distance = cornerDistance(viewport, pointer);
  const revealZone = reveal * REVEAL_ZONE_SHARE;
  if (distance <= revealZone)
    return { mode: "reveal" as const, tip: revealTip(viewport, pointer) };
  if (distance >= approachZone)
    return { mode: "idle" as const, tip: idleTip(viewport) };
  const closeness = 1 - (distance - revealZone) / (approachZone - revealZone);
  const size = idle + (reveal * APPROACH_REACH_SHARE - idle) * closeness ** 2;
  return { mode: "approach" as const, tip: tipAt(viewport, size, pointer) };
}

export function clampTip(viewport: PeelViewport, tip: Vector) {
  return vector(
    Math.min(tip.x, viewport.width - EDGE_INSET),
    Math.max(tip.y, EDGE_INSET),
  );
}

export function finishTip(viewport: PeelViewport, tip: Vector) {
  const corner = cornerOf(viewport);
  const direction = unit(subtract(tip, corner));
  const farthest = Math.max(
    ...viewportCorners(viewport).map((point) =>
      dot(subtract(point, corner), direction),
    ),
  );
  return add(corner, scale(direction, farthest * 2 + FINISH_OVERSHOOT));
}

export function isPastCompletion(viewport: PeelViewport, tip: Vector) {
  const reach = length(subtract(tip, cornerOf(viewport)));
  return reach > (viewport.width + viewport.height) * COMPLETION_SHARE;
}

export function outwardSpeed(
  viewport: PeelViewport,
  tip: Vector,
  velocity: Vector,
) {
  return dot(velocity, unit(subtract(tip, cornerOf(viewport))));
}

function clipPolygon(points: Vector[], distance: (point: Vector) => number) {
  return points.flatMap((current, index) => {
    const next = points[(index + 1) % points.length];
    const currentDistance = distance(current);
    const nextDistance = distance(next);
    const kept = currentDistance <= 0 ? [current] : [];
    if (currentDistance <= 0 === nextDistance <= 0) return kept;
    const share = currentDistance / (currentDistance - nextDistance);
    return [...kept, add(current, scale(subtract(next, current), share))];
  });
}

export function peelShape(viewport: PeelViewport, rawTip: Vector): PeelShape {
  const tip = clampTip(viewport, rawTip);
  const corner = cornerOf(viewport);
  const foldNormal = unit(subtract(tip, corner));
  const reach = length(subtract(tip, corner));
  const foldMidpoint = add(corner, scale(foldNormal, reach / 2));
  const signedDistance = (point: Vector) =>
    dot(subtract(point, foldMidpoint), foldNormal);
  const corners = viewportCorners(viewport);
  const removed = reach < MIN_REACH ? [] : clipPolygon(corners, signedDistance);
  const flap = removed.map((point) =>
    subtract(point, scale(foldNormal, 2 * signedDistance(point))),
  );
  return {
    tip,
    tipIndex: removed.findIndex(
      (point) => point.x === corner.x && point.y === corner.y,
    ),
    foldMidpoint,
    foldNormal,
    reach,
    removed,
    flap,
    isFullyPeeled: corners.every((point) => signedDistance(point) <= 0),
  };
}
