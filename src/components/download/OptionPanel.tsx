import type { ReactNode } from "react";
import { downloadCopy, statusSummaries } from "@/data/download-copy";
import type { DownloadOption } from "@/data/download-options";
import type { HostId } from "@/data/platforms";
import type { PlatformRelease } from "@/util/platform-release";
import { DownloadActions } from "./DownloadActions";
import { LinkList } from "./LinkList";
import { OptionRequirements } from "./OptionRequirements";
import { ReleaseFacts } from "./ReleaseFacts";
import { StatusBadge } from "./StatusBadge";

const releaseLinks = ({ guide, notes }: PlatformRelease) => [
  ...(guide ? [{ label: downloadCopy.guideLabel, href: guide }] : []),
  ...(notes ? [{ label: downloadCopy.notesLabel, href: notes }] : []),
];

export function OptionPanel({
  option,
  host,
  release,
  children,
}: {
  option: DownloadOption;
  host: HostId;
  release: PlatformRelease;
  children?: ReactNode;
}) {
  const links = releaseLinks(release);
  return (
    <section
      aria-labelledby="option-title"
      className="mx-auto mt-3 max-w-6xl px-gutter md:mt-4"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 rounded-[2rem] border border-white/8 bg-surface p-6 md:p-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
        <div className="option-swap grid grid-cols-[minmax(0,1fr)] content-start gap-7">
          <div className="grid gap-5">
            <h2
              id="option-title"
              className="text-[2rem] leading-[1.1] font-medium tracking-[-0.03em] text-balance text-white md:text-[2.75rem]"
            >
              CrownOS for {option.name}
            </h2>
            <p className="max-w-[34em] text-[1.0625rem] leading-[1.55] tracking-[-0.011em] text-pretty text-white/70">
              {option.summary}
            </p>
          </div>
          <div className="grid gap-1.5">
            <StatusBadge status={release.status} />
            <p className="max-w-[36em] text-[0.9375rem] leading-6 tracking-[-0.011em] text-pretty text-white/55">
              {statusSummaries[release.status]}
            </p>
          </div>
          {children}
          <DownloadActions option={option} release={release} />
          <ReleaseFacts release={release} />
          {links.length > 0 && <LinkList links={links} />}
        </div>
        <OptionRequirements option={option} host={host} release={release} />
      </div>
    </section>
  );
}
