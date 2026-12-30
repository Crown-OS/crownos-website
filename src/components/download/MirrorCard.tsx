import { OutwardArrow } from "@/components/blog/OutwardArrow";
import { PlatformCardShell } from "@/components/platform/PlatformCardShell";
import { downloadClick } from "@/data/analytics";
import type { Mirror } from "@/data/download";
import { downloadCopy } from "@/data/download-copy";
import type { InstallMethod } from "@/data/download-guides";
import type { DownloadOptionId } from "@/data/download-options";

export function MirrorCard({
  mirror,
  method,
  optionId,
}: {
  mirror: Mirror;
  method: InstallMethod;
  optionId: DownloadOptionId;
}) {
  return (
    <PlatformCardShell className="relative rounded-[2rem] border border-white/8 bg-surface">
      <a
        href={mirror.href}
        {...downloadClick(method, {
          placement: "mirrors",
          platform: optionId,
          mirror: mirror.name,
        })}
        className="group grid h-full gap-10 p-8 md:p-10"
      >
        <div className="flex items-start justify-between gap-6">
          <div className="grid min-w-0 gap-2">
            <h4 className="flex flex-wrap items-center gap-3 text-2xl font-medium tracking-[-0.025em] break-words text-white">
              {mirror.name}
              {mirror.isRecommended && (
                <span className="rounded-full border border-white/15 px-2.5 py-1 text-xs font-medium tracking-[-0.005em] text-white/80">
                  {downloadCopy.recommended}
                </span>
              )}
            </h4>
            <p className="font-mono text-[0.8125rem] tracking-normal break-words text-muted">
              {mirror.host}
            </p>
          </div>
          <OutwardArrow tone={mirror.isRecommended ? "solid" : "quiet"} />
        </div>
        <div className="grid content-end gap-6">
          <p className="max-w-[28em] text-[0.9375rem] leading-[1.5] tracking-[-0.011em] text-white/55">
            {mirror.summary}
          </p>
          <ul className="flex flex-wrap gap-2">
            {mirror.traits.map((trait) => (
              <li
                key={trait}
                className="rounded-full bg-white/5 px-3 py-1.5 text-[0.8125rem] tracking-[-0.011em] text-white/70"
              >
                {trait}
              </li>
            ))}
          </ul>
        </div>
      </a>
    </PlatformCardShell>
  );
}
