import { latestRelease } from "@/data/download";

export type LatestRelease = {
  name: string;
  size: number;
  sha256: string;
  published: string | null;
};

const FETCH_TIMEOUT_MS = 5000;
const SHA256 = /^[0-9a-f]{64}$/;
const ISO_NAME = /^[\w.-]+\.iso$/;

const RELEASE_DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const isValidDate = (value: unknown): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

function parseRelease(value: unknown): LatestRelease | null {
  if (!value || typeof value !== "object") return null;
  const { name, size, sha256, published } = value as Record<string, unknown>;
  if (typeof name !== "string" || !ISO_NAME.test(name)) return null;
  if (typeof sha256 !== "string" || !SHA256.test(sha256)) return null;
  if (typeof size !== "number" || !Number.isSafeInteger(size)) return null;
  return {
    name,
    size,
    sha256,
    published: isValidDate(published) ? published : null,
  };
}

export async function fetchLatestRelease(
  cache?: RequestCache,
): Promise<LatestRelease | null> {
  try {
    const response = await fetch(latestRelease.json, {
      cache,
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    return response.ok ? parseRelease(await response.json()) : null;
  } catch {
    return null;
  }
}

export const formatReleaseSize = (bytes: number) =>
  bytes >= 1e9
    ? `${(bytes / 1e9).toFixed(2)} GB`
    : `${Math.max(1, Math.round(bytes / 1e6))} MB`;

export const formatReleaseDate = (published: string) =>
  RELEASE_DATE.format(new Date(published));
