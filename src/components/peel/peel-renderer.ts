import { add, length, scale, subtract, type Vector } from "@/util/vector";
import type { PeelShape } from "./peel-geometry";

const TIP_ROUNDING_SHARE = 0.22;
const TIP_ROUNDING_MAX = 72;
const SHADE_LENGTH_SHARE = 0.3;
const SHADE_MAX_LENGTH = 140;

const pixel = (value: number) => value.toFixed(1);
const point = ({ x, y }: Vector) => `${pixel(x)} ${pixel(y)}`;

const toClipPath = (points: Vector[]) =>
  points.length
    ? `polygon(${points.map(({ x, y }) => `${pixel(x)}px ${pixel(y)}px`).join(",")})`
    : "inset(0 0 100% 100%)";

function easeToward(from: Vector, to: Vector, distance: number) {
  const offset = subtract(to, from);
  const span = length(offset);
  return add(from, scale(offset, Math.min(distance, span / 2) / span));
}

function roundedPath(points: Vector[], roundIndex: number, radius: number) {
  if (points.length < 3) return "";
  const commands = points.map((vertex, index) => {
    if (index !== roundIndex) return `L${point(vertex)}`;
    const previous = points[(index - 1 + points.length) % points.length];
    const next = points[(index + 1) % points.length];
    const entry = easeToward(vertex, previous, radius);
    const exit = easeToward(vertex, next, radius);
    return `L${point(entry)}Q${point(vertex)} ${point(exit)}`;
  });
  return `M${commands.join("").slice(1)}Z`;
}

function setGradientLine(gradient: Element, from: Vector, to: Vector) {
  gradient.setAttribute("x1", pixel(from.x));
  gradient.setAttribute("y1", pixel(from.y));
  gradient.setAttribute("x2", pixel(to.x));
  gradient.setAttribute("y2", pixel(to.y));
}

function requirePart<T extends Element>(root: HTMLElement, name: string) {
  const part = root.querySelector<T>(`[data-curl="${name}"]`);
  if (!part) throw new Error(`Page curl is missing its "${name}" part`);
  return part;
}

export function createPeelRenderer(root: HTMLElement) {
  const under = requirePart<HTMLElement>(root, "under");
  const shade = requirePart<SVGPolygonElement>(root, "shade");
  const flap = requirePart<SVGPathElement>(root, "flap");
  const shadeGradient = requirePart(root, "shade-gradient");
  const flapGradient = requirePart(root, "flap-gradient");

  return (shape: PeelShape) => {
    under.style.clipPath = toClipPath(shape.removed);
    shade.setAttribute(
      "points",
      shape.removed.map((vertex) => point(vertex)).join(","),
    );
    const radius = Math.min(shape.reach * TIP_ROUNDING_SHARE, TIP_ROUNDING_MAX);
    flap.setAttribute("d", roundedPath(shape.flap, shape.tipIndex, radius));
    setGradientLine(flapGradient, shape.foldMidpoint, shape.tip);
    const shadeLength = Math.min(
      shape.reach * SHADE_LENGTH_SHARE,
      SHADE_MAX_LENGTH,
    );
    setGradientLine(
      shadeGradient,
      shape.foldMidpoint,
      add(shape.foldMidpoint, scale(shape.foldNormal, -shadeLength)),
    );
  };
}
