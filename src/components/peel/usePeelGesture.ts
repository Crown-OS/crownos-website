"use client";

import { type MouseEvent, type PointerEvent, useEffect, useRef } from "react";
import {
  createPeelController,
  type PeelCallbacks,
  type PeelController,
} from "./peel-controller";

export function usePeelGesture(callbacks: PeelCallbacks) {
  const rootRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<PeelController | null>(null);
  const callbacksRef = useRef(callbacks);

  useEffect(() => {
    callbacksRef.current = callbacks;
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const controller = createPeelController(root, {
      onEngage: () => callbacksRef.current.onEngage(),
      onComplete: () => callbacksRef.current.onComplete(),
    });
    controllerRef.current = controller;
    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  const grabHandlers = {
    onPointerDown: (event: PointerEvent<Element>) =>
      controllerRef.current?.press(event),
    onPointerMove: (event: PointerEvent<Element>) =>
      controllerRef.current?.move(event),
    onPointerUp: (event: PointerEvent<Element>) =>
      controllerRef.current?.release(event),
    onPointerCancel: (event: PointerEvent<Element>) =>
      controllerRef.current?.release(event),
  };

  const actionHandlers = {
    onClick: (event: MouseEvent<HTMLAnchorElement>) =>
      controllerRef.current?.activate(event),
    onFocus: () => controllerRef.current?.focus(true),
    onBlur: () => controllerRef.current?.focus(false),
  };

  return { rootRef, grabHandlers, actionHandlers };
}
