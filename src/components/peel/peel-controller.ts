import {
  type SpringMotion,
  type SpringTuning,
  stepDampedSpring,
} from "@/util/damped-spring";
import { add, length, subtract, type Vector, vector } from "@/util/vector";
import {
  finishTip,
  hoverIntent,
  idleTip,
  isPastCompletion,
  outwardSpeed,
  type PeelMode,
  type PeelViewport,
  peelShape,
  readViewport,
  revealTip,
} from "./peel-geometry";
import { createPeelRenderer } from "./peel-renderer";

const TUNING = {
  settle: { response: 0.55, dampingRatio: 0.62 },
  follow: { response: 0.26, dampingRatio: 0.78 },
  drag: { response: 0.12, dampingRatio: 0.9 },
  complete: { response: 0.55, dampingRatio: 1 },
} satisfies Record<string, SpringTuning>;

const MAX_FRAME_SECONDS = 1 / 30;
const FLICK_SPEED = 1100;
const TAP_DISTANCE = 4;
const REST_DISTANCE = 0.3;
const REST_SPEED = 2;

export type PeelCallbacks = {
  onEngage: () => void;
  onComplete: () => void;
};

export type PeelPointer = {
  clientX: number;
  clientY: number;
  button: number;
  pointerId: number;
  target: EventTarget | null;
  currentTarget: Element;
  preventDefault: () => void;
};

export type PeelClick = Pick<
  MouseEvent,
  "button" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey" | "preventDefault"
>;

type DragSession = { grabOffset: Vector; start: Vector; travelled: number };

const prefersReducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

const isModifiedClick = (event: PeelClick) =>
  event.button !== 0 ||
  event.metaKey ||
  event.ctrlKey ||
  event.shiftKey ||
  event.altKey;

const ACTION_SELECTOR = "a[href]";

const isOnAction = ({ target }: PeelPointer) =>
  target instanceof Element && target.closest(ACTION_SELECTOR) !== null;

const pointerOf = (event: Pick<PointerEvent, "clientX" | "clientY">) =>
  vector(event.clientX, event.clientY);

const isSettled = (motion: SpringMotion, target: Vector) =>
  length(subtract(motion.position, target)) < REST_DISTANCE &&
  length(motion.velocity) < REST_SPEED;

function tuningFor(mode: PeelMode) {
  if (mode === "drag") return TUNING.drag;
  if (mode === "complete") return TUNING.complete;
  if (mode === "idle") return TUNING.settle;
  return TUNING.follow;
}

export function createPeelController(
  root: HTMLElement,
  callbacks: PeelCallbacks,
) {
  const draw = createPeelRenderer(root);
  const initialViewport = readViewport();
  let mode: PeelMode = "idle";
  let motion: SpringMotion = {
    position: vector(initialViewport.width, 0),
    velocity: vector(0, 0),
  };
  let target = idleTip(initialViewport);
  let frame = 0;
  let previousTime = 0;
  let drag: DragSession | null = null;
  let hasFocus = false;
  let hasNavigated = false;

  const setMode = (next: PeelMode) => {
    if (next !== "idle" && mode === "idle") callbacks.onEngage();
    mode = next;
    root.dataset.state = next;
  };

  const navigate = () => {
    if (hasNavigated) return;
    hasNavigated = true;
    callbacks.onComplete();
  };

  const render = (viewport: PeelViewport) => {
    const shape = peelShape(viewport, motion.position);
    draw(shape);
    if (mode === "complete" && shape.isFullyPeeled) navigate();
  };

  const tick = (time: number) => {
    const elapsed = Math.min(
      Math.max((time - previousTime) / 1000, 0),
      MAX_FRAME_SECONDS,
    );
    previousTime = time;
    motion = stepDampedSpring(motion, target, tuningFor(mode), elapsed);
    const isResting = mode !== "drag" && isSettled(motion, target);
    if (isResting) motion = { position: target, velocity: vector(0, 0) };
    render(readViewport());
    frame = isResting ? 0 : requestAnimationFrame(tick);
  };

  const animateTo = (next: Vector) => {
    target = next;
    if (frame) return;
    previousTime = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const rest = () => {
    if (mode === "drag" || mode === "complete") return;
    const viewport = readViewport();
    setMode(hasFocus ? "reveal" : "idle");
    animateTo(hasFocus ? revealTip(viewport) : idleTip(viewport));
  };

  const follow = (pointer: Vector) => {
    if (mode === "drag" || mode === "complete") return;
    const intent = hoverIntent(readViewport(), pointer);
    if (intent.mode === "idle" && hasFocus) return rest();
    setMode(intent.mode);
    animateTo(intent.tip);
  };

  const complete = () => {
    if (mode === "complete") return;
    setMode("complete");
    if (prefersReducedMotion()) return navigate();
    animateTo(finishTip(readViewport(), motion.position));
  };

  const onWindowPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    follow(pointerOf(event));
  };

  const onDocumentPointerLeave = () => rest();

  const press = (event: PeelPointer) => {
    if (mode === "complete" || event.button !== 0 || isOnAction(event)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const pointer = pointerOf(event);
    drag = {
      grabOffset: subtract(motion.position, pointer),
      start: pointer,
      travelled: 0,
    };
    setMode("drag");
  };

  const move = (event: PeelPointer) => {
    if (!drag) return;
    const pointer = pointerOf(event);
    drag.travelled = Math.max(
      drag.travelled,
      length(subtract(pointer, drag.start)),
    );
    animateTo(add(pointer, drag.grabOffset));
  };

  const release = (event: PeelPointer) => {
    if (!drag) return;
    const wasTap = drag.travelled < TAP_DISTANCE;
    drag = null;
    const viewport = readViewport();
    const isThrown =
      isPastCompletion(viewport, target) ||
      outwardSpeed(viewport, motion.position, motion.velocity) > FLICK_SPEED;
    if (wasTap || isThrown) return complete();
    setMode("reveal");
    follow(pointerOf(event));
  };

  const activate = (event: PeelClick) => {
    if (isModifiedClick(event)) return;
    event.preventDefault();
    complete();
  };

  const focus = (isFocused: boolean) => {
    hasFocus = isFocused;
    rest();
  };

  const resize = () => {
    if (mode === "drag") return;
    if (mode === "complete")
      return animateTo(finishTip(readViewport(), motion.position));
    rest();
    motion = { position: target, velocity: vector(0, 0) };
    render(readViewport());
  };

  const dispose = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", onWindowPointerMove);
    window.removeEventListener("resize", resize);
    document.documentElement.removeEventListener(
      "pointerleave",
      onDocumentPointerLeave,
    );
  };

  window.addEventListener("pointermove", onWindowPointerMove, {
    passive: true,
  });
  window.addEventListener("resize", resize);
  document.documentElement.addEventListener(
    "pointerleave",
    onDocumentPointerLeave,
  );
  root.dataset.state = mode;
  render(initialViewport);
  animateTo(target);

  return { press, move, release, activate, focus, dispose };
}

export type PeelController = ReturnType<typeof createPeelController>;
