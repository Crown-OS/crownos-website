import type { CSSProperties } from "react";
import type { TimelineMonth } from "@/util/roadmap-timeline";

const atStyle = (offset: number) => ({ "--at": offset }) as CSSProperties;

export function RoadmapAxis({
  months,
  todayOffset,
  todayLabel,
}: {
  months: readonly TimelineMonth[];
  todayOffset: number;
  todayLabel: string;
}) {
  return (
    <div className="relative z-10 h-12 border-b border-white/8">
      <div className="absolute inset-y-0 inset-x-gutter">
        {months.map((month) => (
          <div
            key={month.key}
            style={{ ...atStyle(month.offset), width: `${month.span * 100}%` }}
            className={`roadmap-at inset-y-0 grid place-items-center border-l border-white/6 text-[0.8125rem] leading-none font-medium tracking-normal ${month.isCurrent ? "text-white" : "text-white/35"}`}
          >
            {month.label}
          </div>
        ))}
        <span
          aria-hidden="true"
          style={atStyle(todayOffset)}
          className="roadmap-at roadmap-today-glow top-full h-6 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full"
        />
        <span
          data-roadmap-today
          style={atStyle(todayOffset)}
          className="roadmap-at top-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-2.5 py-1 text-xs leading-4 font-medium tracking-normal text-ink shadow-[inset_0_-1px_0_rgb(0_0_0/0.12)]"
        >
          {todayLabel}
        </span>
      </div>
    </div>
  );
}
