import type { CSSProperties } from "react";
import type { TimelineMonth } from "@/util/roadmap-timeline";

export function RoadmapGrid({
  months,
  todayOffset,
}: {
  months: readonly TimelineMonth[];
  todayOffset: number;
}) {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <div
        style={{ width: `${todayOffset * 100}%` }}
        className="roadmap-hatch absolute inset-y-0 left-0 border-r border-white/6"
      />
      {months.map((month) => (
        <div
          key={month.key}
          style={{ "--at": month.offset } as CSSProperties}
          className="roadmap-at inset-y-0 border-l border-white/6"
        />
      ))}
      <div
        style={{ "--at": todayOffset } as CSSProperties}
        className="roadmap-at roadmap-today-line top-0 h-48 w-3 -translate-x-1/2 bg-linear-to-b from-sweep-blue/45 via-sweep-pink/15 to-transparent blur-md"
      />
      <div
        style={{ "--at": todayOffset } as CSSProperties}
        className="roadmap-at roadmap-today-line inset-y-0 w-px bg-linear-to-b from-white via-sweep-sky/40 via-30% to-white/0"
      />
    </div>
  );
}
