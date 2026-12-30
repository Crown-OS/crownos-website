import type { ReactNode } from "react";
import { downloadCopy } from "@/data/download-copy";
import { type DownloadOption, modelLookups } from "@/data/download-options";
import { type HostId, platformTraits } from "@/data/platforms";
import type { PlatformRelease } from "@/util/platform-release";
import { CommandLine } from "./CommandLine";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 border-white/8 border-t pt-6 first:border-t-0 first:pt-0">
      <h3 className="text-[0.9375rem] font-medium tracking-[-0.014em] text-white">
        {title}
      </h3>
      {children}
    </div>
  );
}

function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="grid gap-2.5">
      {items.map((item) => (
        <li
          key={item}
          className="flex gap-3 text-[0.9375rem] leading-6 tracking-[-0.011em] text-white/60"
        >
          <span
            aria-hidden="true"
            className="mt-2.5 size-1 shrink-0 bg-white/40"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

function ModelList({ models }: { models: readonly string[] }) {
  return (
    <ul
      aria-label={downloadCopy.qualifiedModels}
      className="flex max-h-44 flex-wrap gap-2 overflow-y-auto"
    >
      {models.map((model) => (
        <li
          key={model}
          className="rounded-full bg-white/5 px-3 py-1.5 font-mono text-[0.8125rem] leading-5 tracking-normal text-white/75"
        >
          {model}
        </li>
      ))}
    </ul>
  );
}

export function OptionRequirements({
  option,
  host,
  release,
}: {
  option: DownloadOption;
  host: HostId;
  release: PlatformRelease;
}) {
  const { needsExactModel } = platformTraits[option.platform];
  const lookup = modelLookups[host];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-6">
      <Group title={downloadCopy.requirementsTitle}>
        <BulletList items={option.requirements} />
      </Group>
      <Group title={downloadCopy.modelsTitle}>
        <p className="text-[0.9375rem] leading-6 tracking-[-0.011em] text-pretty text-white/60">
          {option.modelNote}
        </p>
        {release.models.length > 0 && <ModelList models={release.models} />}
        {needsExactModel && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
            <p className="text-[0.8125rem] tracking-[-0.011em] text-white/55">
              {lookup.label}
            </p>
            <CommandLine command={lookup.command} prompt={lookup.prompt} />
          </div>
        )}
      </Group>
      {release.limitations.length > 0 && (
        <Group title={downloadCopy.limitationsTitle}>
          <BulletList items={release.limitations} />
        </Group>
      )}
    </div>
  );
}
