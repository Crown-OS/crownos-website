import type { RoadmapItem } from "@/data/roadmap";
import { ProgressPie } from "./ProgressPie";

export function RoadmapCard({ item }: { item: RoadmapItem }) {
  return (
    <article
      className={`flex w-full items-center gap-3 rounded-[0.875rem] border bg-[#111113] py-3 px-3.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.04),0_16px_32px_-16px_rgb(0_0_0/0.9)] ${item.isSpotlight ? "border-white/25" : "border-white/10"}`}
    >
      <ProgressPie progress={item.progress} />
      <h4
        title={item.title}
        className="min-w-0 flex-1 truncate text-[0.9375rem] leading-5 font-medium tracking-[-0.011em] text-white"
      >
        {item.title}
      </h4>
    </article>
  );
}
