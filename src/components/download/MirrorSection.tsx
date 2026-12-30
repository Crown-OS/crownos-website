import { PlatformGrid } from "@/components/platform/PlatformGrid";
import { downloadCopy, downloadLabels } from "@/data/download-copy";
import { INSTALL_METHODS } from "@/data/download-guides";
import type { DownloadOptionId } from "@/data/download-options";
import type { PlatformRelease } from "@/util/platform-release";
import { MirrorCard } from "./MirrorCard";
import { SectionHeader } from "./SectionHeader";

export function MirrorSection({
  release,
  optionId,
}: {
  release: PlatformRelease;
  optionId: DownloadOptionId;
}) {
  const downloads = INSTALL_METHODS.flatMap((method) => {
    const mirrors = release[method]?.mirrors ?? [];
    return mirrors.length > 1 ? [{ method, mirrors }] : [];
  });
  if (downloads.length === 0) return null;
  return (
    <section aria-labelledby="mirrors-title" className="pt-28 md:pt-40">
      <SectionHeader
        id="mirrors-title"
        title={downloadCopy.mirrorsTitle}
        summary={downloadCopy.mirrorsSummary}
      />
      {downloads.map(({ method, mirrors }) => (
        <div
          key={method}
          className="scroll-reveal mx-auto mt-14 grid max-w-6xl gap-5 px-gutter"
        >
          <h3 className="text-lg font-medium tracking-[-0.014em] text-white">
            {downloadLabels[method].name}
          </h3>
          <PlatformGrid className="grid gap-4 md:grid-cols-2">
            {mirrors.map((mirror) => (
              <MirrorCard
                key={mirror.href}
                mirror={mirror}
                method={method}
                optionId={optionId}
              />
            ))}
          </PlatformGrid>
        </div>
      ))}
    </section>
  );
}
