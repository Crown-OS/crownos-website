export type Vector = { x: number; y: number };

export const vector = (x: number, y: number): Vector => ({ x, y });
export const add = (a: Vector, b: Vector) => vector(a.x + b.x, a.y + b.y);
export const subtract = (a: Vector, b: Vector) => vector(a.x - b.x, a.y - b.y);
export const scale = (a: Vector, factor: number) =>
  vector(a.x * factor, a.y * factor);
export const dot = (a: Vector, b: Vector) => a.x * b.x + a.y * b.y;
export const length = (a: Vector) => Math.hypot(a.x, a.y);
export const lerp = (a: Vector, b: Vector, amount: number) =>
  add(a, scale(subtract(b, a), amount));
