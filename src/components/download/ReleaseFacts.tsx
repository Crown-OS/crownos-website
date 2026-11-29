"use client";

import { formatReleaseDate, formatReleaseSize } from "@/util/latest-release";
import { useLatestRelease } from "./LatestReleaseProvider";

export function ReleaseFacts({ className = "" }: { className?: string }) {
  const release = useLatestRelease();
  const facts = release
    ? [
        release.name,
        formatReleaseSize(release.size),
        release.published && `Released ${formatReleaseDate(release.published)}`,
      ].filter(Boolean)
    : ["x86_64 ISO", "Signed with the CrownOS release key"];

  return (
    <ul
      className={`flex flex-wrap justify-center gap-x-3 gap-y-1 font-mono text-[0.8125rem] tracking-normal text-muted ${className}`}
    >
      {facts.map((fact, index) => (
        <li key={fact} className="flex items-center gap-3">
          {index > 0 && (
            <span
              aria-hidden="true"
              className="size-1 rounded-full bg-white/25"
            />
          )}
          {fact}
        </li>
      ))}
    </ul>
  );
}
