import type { RoadmapWindow } from "@/data/roadmap";

export type TimelineMonth = {
  key: string;
  label: string;
  offset: number;
  span: number;
  isCurrent: boolean;
};

const MONTH_LABEL = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

function toUtcTime(date: string) {
  return Date.parse(`${date}T00:00:00Z`);
}

export function timelineOffset(date: string, window: RoadmapWindow) {
  const windowStart = toUtcTime(window.start);
  return (
    (toUtcTime(date) - windowStart) / (toUtcTime(window.end) - windowStart)
  );
}

export function timelineMonths(window: RoadmapWindow): TimelineMonth[] {
  const end = toUtcTime(window.end);
  const today = new Date(toUtcTime(window.today));
  const months: TimelineMonth[] = [];
  for (
    let cursor = new Date(toUtcTime(window.start));
    cursor.getTime() < end;
    cursor.setUTCMonth(cursor.getUTCMonth() + 1)
  ) {
    const date = cursor.toISOString().slice(0, 10);
    const offset = timelineOffset(date, window);
    const nextMonth = new Date(cursor);
    nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
    months.push({
      key: date,
      label: MONTH_LABEL.format(cursor),
      offset,
      span:
        timelineOffset(nextMonth.toISOString().slice(0, 10), window) - offset,
      isCurrent:
        cursor.getUTCFullYear() === today.getUTCFullYear() &&
        cursor.getUTCMonth() === today.getUTCMonth(),
    });
  }
  return months;
}
