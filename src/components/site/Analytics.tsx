"use client";

import { useEffect } from "react";
import {
  preloadTracker,
  trackTaggedClick,
  trackTaggedMiddleClick,
} from "@/util/analytics-tracker";

const IDLE_TIMEOUT_MS = 3000;

export function Analytics() {
  useEffect(() => {
    document.addEventListener("click", trackTaggedClick, { capture: true });
    document.addEventListener("auxclick", trackTaggedMiddleClick, {
      capture: true,
    });
    const idle = window.requestIdleCallback?.(preloadTracker, {
      timeout: IDLE_TIMEOUT_MS,
    });
    if (idle === undefined) preloadTracker();
    return () => {
      document.removeEventListener("click", trackTaggedClick, {
        capture: true,
      });
      document.removeEventListener("auxclick", trackTaggedMiddleClick, {
        capture: true,
      });
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  }, []);

  return null;
}
