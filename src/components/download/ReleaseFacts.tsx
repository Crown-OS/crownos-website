import { formatReleaseDate, formatReleaseSize } from "@/util/latest-release";
import type { PlatformRelease, ReleaseDownload } from "@/util/platform-release";

const sizeFact = (label: string, download: ReleaseDownload | null) =>
  download?.size ? `${label} ${formatReleaseSize(download.size)}` : null;

export function ReleaseFacts({ release }: { release: PlatformRelease }) {
  const { version, published, assistant, image } = release;
  const facts = [
    version ? `CrownOS ${version}` : image?.fileName,
    sizeFact("Assistant", assistant),
    sizeFact("Image", image),
    published && `Released ${formatReleaseDate(published)}`,
  ].filter((fact): fact is string => Boolean(fact));

  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[0.8125rem] leading-6 tracking-normal text-muted">
      {facts.map((fact, index) => (
        <li key={fact} className="flex min-w-0 items-center gap-3">
          {index > 0 && (
            <span
              aria-hidden="true"
              className="size-1 rounded-full bg-white/25"
            />
          )}
          <span className="min-w-0 break-words">{fact}</span>
        </li>
      ))}
    </ul>
  );
}
