import { PlatformGrid } from "@/components/platform/PlatformGrid";
import { downloadCopy, mirrors } from "@/data/download";
import { MirrorCard } from "./MirrorCard";
import { SectionHeader } from "./SectionHeader";

export function MirrorSection() {
  return (
    <section aria-labelledby="mirrors-title" className="pt-28 md:pt-40">
      <SectionHeader
        id="mirrors-title"
        title={downloadCopy.mirrorsTitle}
        summary={downloadCopy.mirrorsSummary}
      />
      <PlatformGrid className="scroll-reveal mx-auto mt-14 grid max-w-6xl gap-4 px-gutter md:grid-cols-2">
        {mirrors.map((mirror) => (
          <MirrorCard key={mirror.id} mirror={mirror} />
        ))}
      </PlatformGrid>
    </section>
  );
}
