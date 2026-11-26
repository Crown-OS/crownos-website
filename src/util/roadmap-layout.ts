import type { RoadmapItem, RoadmapTrack, RoadmapWindow } from "@/data/roadmap";
import { timelineOffset } from "./roadmap-timeline";

export const AXIS_HEIGHT_REM = 3;
const BOARD_PADDING_REM = 1.25;
const TRACK_ROW_REM = 2.75;
const ITEM_ROW_REM = 3.75;

export type RoadmapRow = {
  start: number;
  span: number;
  top: number;
  height: number;
};

export type PlacedItem = { item: RoadmapItem; row: RoadmapRow };

export type PlacedTrack = {
  track: RoadmapTrack;
  row: RoadmapRow;
  items: PlacedItem[];
};

export type RoadmapLayout = {
  height: number;
  tracks: PlacedTrack[];
};

export function layoutRoadmap(
  tracks: readonly RoadmapTrack[],
  window: RoadmapWindow,
): RoadmapLayout {
  const placedTracks: PlacedTrack[] = [];
  let top = BOARD_PADDING_REM;

  for (const track of tracks) {
    const trackStart = Math.min(
      ...track.items.map((item) => timelineOffset(item.start, window)),
    );
    const trackEnd = Math.max(
      ...track.items.map((item) => timelineOffset(item.end, window)),
    );
    const trackRow = {
      start: trackStart,
      span: trackEnd - trackStart,
      top,
      height: TRACK_ROW_REM,
    };
    top += TRACK_ROW_REM;

    const items = track.items.map((item) => {
      const start = timelineOffset(item.start, window);
      const row = {
        start,
        span: timelineOffset(item.end, window) - start,
        top,
        height: ITEM_ROW_REM,
      };
      top += ITEM_ROW_REM;
      return { item, row };
    });
    placedTracks.push({ track, row: trackRow, items });
  }

  return {
    height: top + BOARD_PADDING_REM,
    tracks: placedTracks,
  };
}
