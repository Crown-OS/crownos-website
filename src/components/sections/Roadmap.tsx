import { RoadmapBoard } from "@/components/roadmap/RoadmapBoard";
import { roadmapCopy } from "@/data/roadmap";

export function Roadmap() {
  const { headline, summary } = roadmapCopy;
  return (
    <section
      id="roadmap"
      aria-labelledby="roadmap-title"
      className="py-24 font-inter md:py-36"
    >
      <header className="scroll-reveal mx-auto grid px-gutter max-w-3xl justify-items-center gap-5 text-center">
        <h2
          id="roadmap-title"
          className="text-[2.25rem] leading-[1.1] font-medium tracking-[-0.025em] text-white md:text-5xl md:leading-[1.1]"
        >
          {headline}
        </h2>
        <p className="max-w-[34em] text-[1.0625rem] leading-normal tracking-[-0.011em] text-muted md:text-lg">
          {summary}
        </p>
      </header>
      <div className="mt-14">
        <RoadmapBoard />
      </div>
    </section>
  );
}
