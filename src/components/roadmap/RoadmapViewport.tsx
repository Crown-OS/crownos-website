"use client";

import { type ReactNode, useEffect, useRef } from "react";

const TODAY_INSET_RATIO = 0.3;

export function RoadmapViewport({ children }: { children: ReactNode }) {
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const todayMarker = viewport?.querySelector<HTMLElement>(
      "[data-roadmap-today]",
    );
    if (!viewport || !todayMarker) return;
    if (viewport.scrollWidth <= viewport.clientWidth) return;
    const markerLeft =
      todayMarker.getBoundingClientRect().left -
      viewport.getBoundingClientRect().left;
    viewport.scrollLeft = markerLeft - viewport.clientWidth * TODAY_INSET_RATIO;
  }, []);

  return (
    <div
      ref={viewportRef}
      className="roadmap-timeline overflow-x-auto overscroll-x-contain [scrollbar-color:rgb(255_255_255/0.15)_transparent] [scrollbar-width:thin]"
    >
      {children}
    </div>
  );
}
