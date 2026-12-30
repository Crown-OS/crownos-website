import Link from "next/link";
import { HostIcon } from "@/components/icons/HostIcon";
import { PlatformCardShell } from "@/components/platform/PlatformCardShell";
import { downloadCopy } from "@/data/download-copy";
import type { DownloadOption } from "@/data/download-options";
import type { ReleaseStatus } from "@/data/platforms";
import { downloadOptionPath } from "@/data/routes";
import { StatusBadge } from "./StatusBadge";

const LAST_CARD_SPAN = "col-span-2 md:col-span-1 md:row-span-2";

type OptionCardProps = {
  option: DownloadOption;
  status: ReleaseStatus;
  isSelected: boolean;
  isDetected: boolean;
};

export function OptionCard({
  option,
  status,
  isSelected,
  isDetected,
}: OptionCardProps) {
  const { id, icon, family, processor, hint } = option;
  return (
    <PlatformCardShell
      className={`relative rounded-3xl border transition-colors duration-300 ${isSelected ? "border-white/45 bg-white/7" : "border-white/8 bg-surface hover:border-white/20"} ${id === "snapdragon" ? LAST_CARD_SPAN : ""}`}
    >
      <Link
        href={downloadOptionPath(id)}
        scroll={false}
        aria-current={isSelected ? "true" : undefined}
        className="flex h-full flex-col justify-between gap-6 rounded-[inherit] p-4 md:min-h-42 md:p-6"
      >
        <span className="flex min-h-7 items-start justify-between gap-2">
          <HostIcon icon={icon} className="size-6 shrink-0 text-white" />
          {isDetected && (
            <span className="rounded-full border border-white/20 px-2.5 py-1 text-xs leading-4 font-medium whitespace-nowrap tracking-[-0.005em] text-white/85">
              {downloadCopy.yourDevice}
            </span>
          )}
        </span>
        <span className="grid gap-1">
          <span className="text-lg leading-6 font-medium tracking-[-0.02em] text-white">
            {family}{" "}
            <span className="inline-block whitespace-nowrap text-white/55">
              {processor}
            </span>
          </span>
          <span className="text-[0.8125rem] leading-5 tracking-[-0.011em] text-white/55 max-md:hidden">
            {hint}
          </span>
          <StatusBadge status={status} />
        </span>
      </Link>
    </PlatformCardShell>
  );
}
