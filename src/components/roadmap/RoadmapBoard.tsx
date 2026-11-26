import { roadmapCopy, roadmapTracks, roadmapWindow } from "@/data/roadmap";
import { layoutRoadmap } from "@/util/roadmap-layout";
import { roadmapRowStyle } from "@/util/roadmap-row-style";
import { timelineMonths, timelineOffset } from "@/util/roadmap-timeline";
import { RoadmapAxis } from "./RoadmapAxis";
import { RoadmapCard } from "./RoadmapCard";
import { RoadmapGrid } from "./RoadmapGrid";
import { RoadmapTrackLabel } from "./RoadmapTrackLabel";
import { RoadmapViewport } from "./RoadmapViewport";

const layout = layoutRoadmap(roadmapTracks, roadmapWindow);
const months = timelineMonths(roadmapWindow);
const todayOffset = timelineOffset(roadmapWindow.today, roadmapWindow);
const spotlightRow = layout.tracks
  .flatMap(({ items }) => items)
  .find(({ item }) => item.isSpotlight)?.row;

export function RoadmapBoard() {
  return (
    <div className="border-y border-white/8 bg-surface">
      <RoadmapViewport>
        <div className="min-w-[72rem]">
          <RoadmapAxis
            months={months}
            todayOffset={todayOffset}
            todayLabel={roadmapCopy.todayLabel}
          />
          <div className="relative" style={{ height: `${layout.height}rem` }}>
            {spotlightRow && (
              <div
                aria-hidden="true"
                style={roadmapRowStyle(spotlightRow, {
                  "--reveal-name": "roadmap-fade-in",
                })}
                className="roadmap-reveal absolute inset-x-0 top-[calc(var(--row-top)*1rem)] h-[calc(var(--row-height)*1rem)] border-y border-white/6 bg-white/[0.025]"
              />
            )}
            <div className="absolute inset-y-0 inset-x-gutter">
              <RoadmapGrid months={months} todayOffset={todayOffset} />
              <ol>
                {layout.tracks.map(({ track, row, items }) => (
                  <li key={track.id}>
                    <div
                      style={roadmapRowStyle(row, {
                        "--reveal-name": "roadmap-fade-in",
                      })}
                      className="roadmap-row roadmap-reveal"
                    >
                      <RoadmapTrackLabel label={track.label} />
                    </div>
                    <ol>
                      {items.map(({ item, row: itemRow }) => (
                        <li
                          key={item.id}
                          style={roadmapRowStyle(itemRow, {
                            "--roadmap-fill": item.progress,
                          })}
                          className="roadmap-row roadmap-reveal flex items-center"
                        >
                          <RoadmapCard item={item} />
                        </li>
                      ))}
                    </ol>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </RoadmapViewport>
    </div>
  );
}
