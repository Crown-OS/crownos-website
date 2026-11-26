import type { CSSProperties } from "react";
import { AXIS_HEIGHT_REM, type RoadmapRow } from "./roadmap-layout";

export function roadmapRowStyle(
  row: RoadmapRow,
  extra?: Record<string, number | string>,
) {
  return {
    "--row-start": row.start,
    "--row-span": row.span,
    "--row-top": row.top,
    "--row-height": row.height,
    "--reveal-at": AXIS_HEIGHT_REM + row.top,
    ...extra,
  } as CSSProperties;
}
