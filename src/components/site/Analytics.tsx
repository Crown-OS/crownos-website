"use client";

import { useEffect } from "react";
import { loadTracker, trackTaggedClick } from "@/util/analytics-tracker";

const IDLE_TIMEOUT_MS = 3000;

export function Analytics() {
  useEffect(() => {
    document.addEventListener("click", trackTaggedClick, { capture: true });
    const start = () => void loadTracker();
    const idle = window.requestIdleCallback?.(start, {
      timeout: IDLE_TIMEOUT_MS,
    });
    if (idle === undefined) start();
    return () => {
      document.removeEventListener("click", trackTaggedClick, {
        capture: true,
      });
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  }, []);

  return null;
}
