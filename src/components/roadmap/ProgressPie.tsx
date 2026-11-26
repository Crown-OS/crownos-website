import { roadmapCopy } from "@/data/roadmap";

export function ProgressPie({ progress }: { progress: number }) {
  const percent = Math.round(progress * 100);
  return (
    <span
      role="img"
      aria-label={`${percent}% ${roadmapCopy.progressLabel}`}
      className={`grid size-5 shrink-0 rounded-full border-[1.5px] p-[2px] ${percent === 0 ? "border-white/25" : "border-white/70"}`}
    >
      <span className="roadmap-pie rounded-full" />
    </span>
  );
}
