import { downloadCopy } from "@/data/download-copy";
import { delayStyle } from "@/data/entrance";
import { DetectedDevice } from "./DetectedDevice";

const STAGGER_MS = 90;
const stagger = (step: number) => delayStyle(step * STAGGER_MS);

export function DownloadHero() {
  const { eyebrow, title, lead } = downloadCopy;
  return (
    <header className="relative isolate grid justify-items-center px-gutter pt-20 text-center md:pt-28">
      <span aria-hidden="true" className="blog-hero-grid download-hero-drift" />
      <span aria-hidden="true" className="download-hero-glow" />
      <p
        data-reveal
        style={stagger(0)}
        className="flex items-center gap-2.5 text-[1.0625rem] tracking-[-0.011em] text-muted md:text-lg"
      >
        <span aria-hidden="true" className="size-1.5 bg-sweep-sky" />
        {eyebrow}
      </p>
      <h1
        id="download-title"
        data-reveal="text"
        style={stagger(1)}
        className="mt-6 text-[3.5rem] leading-none font-medium tracking-[-0.045em] text-white md:text-[6rem]"
      >
        {title}
      </h1>
      <p
        data-reveal
        style={stagger(2)}
        className="mt-6 max-w-[30em] text-lead text-pretty text-muted"
      >
        {lead}
      </p>
      <div data-reveal style={stagger(3)} className="mt-5">
        <DetectedDevice />
      </div>
    </header>
  );
}
