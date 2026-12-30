import type { Mirror } from "@/data/download";
import {
  describeMirrors,
  latestIsoMirrors,
  latestRelease,
} from "@/data/download";
import type { DownloadOption } from "@/data/download-options";
import {
  type HostId,
  type ReleaseStatus,
  SUPPORT_STATUSES,
} from "@/data/platforms";
import type { LatestRelease } from "./latest-release";
import type {
  CatalogArtifact,
  CatalogEntry,
  CatalogState,
} from "./release-catalog/types";

export type ReleaseDownload = {
  fileName: string;
  url: string;
  size: number | null;
  sha256: string | null;
  signature: string;
  isGpgSigned: boolean;
  mirrors: readonly Mirror[];
};

export type PlatformRelease = {
  id: string;
  status: ReleaseStatus;
  version: string | null;
  published: string | null;
  models: readonly string[];
  limitations: readonly string[];
  guide: string | null;
  notes: string | null;
  assistant: ReleaseDownload | null;
  image: ReleaseDownload | null;
};

const STANDARD_PLATFORM = "x86_64";
const SAFE_FILE_NAME = /^\w[\w.+ -]*$/;
const UNNAMED_FILE = "crownos-download";

const unreleased: PlatformRelease = {
  id: "unreleased",
  status: "development",
  version: null,
  published: null,
  models: [],
  limitations: [],
  guide: null,
  notes: null,
  assistant: null,
  image: null,
};

export function fileNameOf(url: string, fallback = UNNAMED_FILE) {
  try {
    const name = decodeURIComponent(
      new URL(url).pathname.split("/").at(-1) ?? "",
    );
    return SAFE_FILE_NAME.test(name) && !name.endsWith(" ") ? name : fallback;
  } catch {
    return fallback;
  }
}

export const commandFileName = (name: string) =>
  name.includes(" ") ? `"${name}"` : name;

function catalogDownload(
  { url, mirrors, size, sha256, signature }: CatalogArtifact,
  isGpgSigned: boolean,
): ReleaseDownload {
  return {
    fileName: fileNameOf(url),
    url,
    size,
    sha256,
    signature,
    isGpgSigned,
    mirrors: describeMirrors([url, ...mirrors]),
  };
}

function catalogRelease(entry: CatalogEntry): PlatformRelease {
  const { platform, assistant, image, models, host } = entry;
  return {
    id: [host, platform, ...models].join(" "),
    status: entry.status,
    version: entry.version,
    published: null,
    models,
    limitations: entry.limitations,
    guide: entry.guide,
    notes: null,
    assistant: assistant && catalogDownload(assistant, false),
    image: image && catalogDownload(image, platform === STANDARD_PLATFORM),
  };
}

function latestIsoRelease(latest: LatestRelease | null): PlatformRelease {
  return {
    ...unreleased,
    id: "latest-iso",
    status: "preview",
    published: latest?.published ?? null,
    notes: latestRelease.notes,
    image: {
      fileName: latest?.name ?? latestRelease.fileNamePattern,
      url: latestRelease.iso,
      size: latest?.size ?? null,
      sha256: latest?.sha256 ?? null,
      signature: latestRelease.signature,
      isGpgSigned: true,
      mirrors: latestIsoMirrors,
    },
  };
}

const STATUSES_BY_MATURITY = [...SUPPORT_STATUSES, "unknown"] as const;

const maturity = ({ status }: Pick<PlatformRelease, "status">) =>
  STATUSES_BY_MATURITY.indexOf(status);

const isListKnown = ({ catalog, problem }: CatalogState) =>
  catalog !== null || problem === "unconfigured" || problem === "unpublished";

export type ReleaseSources = CatalogState & { latest: LatestRelease | null };

function releaseOutsideCatalog(
  platform: DownloadOption["platform"],
  sources: ReleaseSources,
): PlatformRelease {
  if (platform === STANDARD_PLATFORM) return latestIsoRelease(sources.latest);
  return isListKnown(sources)
    ? unreleased
    : { ...unreleased, id: "unknown", status: "unknown" };
}

export function releasesFor(
  { platform }: DownloadOption,
  host: HostId,
  sources: ReleaseSources,
): [PlatformRelease, ...PlatformRelease[]] {
  const [first, ...rest] = (sources.catalog?.entries ?? [])
    .filter((entry) => entry.platform === platform && entry.host === host)
    .map(catalogRelease)
    .sort((a, b) => maturity(a) - maturity(b));
  if (first) return [first, ...rest];
  return [releaseOutsideCatalog(platform, sources)];
}

export type ModelChoice = {
  key: string;
  model: string | null;
  release: PlatformRelease;
};

export const modelChoices = (
  releases: readonly PlatformRelease[],
): ModelChoice[] =>
  releases.flatMap((release) =>
    (release.models.length > 0 ? release.models : [null]).map((model) => ({
      key: JSON.stringify([release.id, model]),
      model,
      release,
    })),
  );

export function optionStatus(
  option: DownloadOption,
  sources: ReleaseSources,
): ReleaseStatus {
  const releases = option.hosts.map(
    (host) => releasesFor(option, host, sources)[0],
  );
  return STATUSES_BY_MATURITY[Math.min(...releases.map(maturity))];
}
