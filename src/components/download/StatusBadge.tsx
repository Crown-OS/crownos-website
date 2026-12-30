import { type ReleaseStatus, releaseStatusLabels } from "@/data/platforms";

const DOT_CLASSES: Record<ReleaseStatus, string> = {
  stable: "bg-white",
  preview: "bg-sweep-sky",
  development: "border border-white/50",
  unknown: "border border-white/50 border-dashed",
};

export function StatusBadge({ status }: { status: ReleaseStatus }) {
  return (
    <span className="inline-flex items-center gap-2 text-[0.8125rem] leading-5 tracking-[-0.011em] text-white/70">
      <span
        aria-hidden="true"
        className={`size-1.5 shrink-0 rounded-full ${DOT_CLASSES[status]}`}
      />
      {releaseStatusLabels[status]}
    </span>
  );
}
