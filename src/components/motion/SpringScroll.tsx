"use client";

import { useEffect } from "react";
import {
  type SpringState,
  springAngularFrequency,
  stepCriticallyDampedSpring,
} from "@/util/critically-damped-spring";

const APPLE_SMOOTH_RESPONSE_SECONDS = 0.5;
const ANGULAR_FREQUENCY = springAngularFrequency(APPLE_SMOOTH_RESPONSE_SECONDS);
const MAX_FRAME_SECONDS = 1 / 30;
const REST_DISTANCE = 0.5;
const REST_VELOCITY = 1;
const LINE_HEIGHT_PIXELS = 16;

function wheelDeltaPixels(event: WheelEvent) {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE)
    return event.deltaY * LINE_HEIGHT_PIXELS;
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE)
    return event.deltaY * window.innerHeight;
  return event.deltaY;
}

function hasOwnVerticalScroll(target: EventTarget | null, deltaY: number) {
  for (
    let element = target instanceof Element ? target : null;
    element && element !== document.documentElement;
    element = element.parentElement
  ) {
    const { overflowY } = getComputedStyle(element);
    if (overflowY !== "auto" && overflowY !== "scroll") continue;
    const canScrollDown =
      element.scrollTop + element.clientHeight < element.scrollHeight - 1;
    const canScrollUp = element.scrollTop > 0;
    if ((deltaY > 0 && canScrollDown) || (deltaY < 0 && canScrollUp))
      return true;
  }
  return false;
}

export function SpringScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let spring: SpringState = { position: window.scrollY, velocity: 0 };
    let target = window.scrollY;
    let writtenPosition = window.scrollY;
    let frame = 0;
    let previousTime = 0;

    const isScrollLocked = () =>
      getComputedStyle(document.documentElement).overflowY === "hidden";

    const maxScroll = () =>
      document.documentElement.scrollHeight - window.innerHeight;

    const settle = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      spring = { position: window.scrollY, velocity: 0 };
      target = window.scrollY;
    };

    const tick = (time: number) => {
      if (Math.abs(window.scrollY - writtenPosition) > 1) return settle();
      const elapsed = Math.min(
        Math.max((time - previousTime) / 1000, 0),
        MAX_FRAME_SECONDS,
      );
      previousTime = time;
      spring = stepCriticallyDampedSpring(
        spring,
        target,
        ANGULAR_FREQUENCY,
        elapsed,
      );
      const isAtRest =
        Math.abs(spring.position - target) < REST_DISTANCE &&
        Math.abs(spring.velocity) < REST_VELOCITY;
      writtenPosition = isAtRest ? target : spring.position;
      window.scrollTo({ top: writtenPosition, behavior: "instant" });
      writtenPosition = window.scrollY;
      frame = isAtRest ? 0 : requestAnimationFrame(tick);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))
        return;
      if (!frame) {
        if (isScrollLocked()) return;
        if (hasOwnVerticalScroll(event.target, event.deltaY)) return;
        spring = { position: window.scrollY, velocity: 0 };
        target = window.scrollY;
        writtenPosition = window.scrollY;
        previousTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
      event.preventDefault();
      target = Math.min(
        Math.max(target + wheelDeltaPixels(event), 0),
        maxScroll(),
      );
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
