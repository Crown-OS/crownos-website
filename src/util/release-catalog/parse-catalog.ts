import {
  ARCHITECTURES,
  HOSTS,
  PLATFORM_IDS,
  platformTraits,
  SUPPORT_STATUSES,
} from "@/data/platforms";
import type {
  Catalog,
  CatalogArtifact,
  CatalogEntry,
  CatalogPayloadFile,
} from "./types";

const SCHEMA_VERSION = 1;
const SHA256 = /^[0-9a-f]{64}$/;
const VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const MODEL_WILDCARD = /[*?]/;
const UNSAFE_PATH = /^\/|\\|(?:^|\/)\.{0,2}(?:\/|$)/;

export class CatalogFormatError extends Error {}

function reject(path: string, expected: string): never {
  throw new CatalogFormatError(`${path} must be ${expected}`);
}

function record(value: unknown, path: string) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    reject(path, "an object");
  return value as Record<string, unknown>;
}

function list<T>(
  value: unknown,
  path: string,
  parseItem: (item: unknown, path: string) => T,
): T[] {
  if (!Array.isArray(value)) reject(path, "a list");
  return value.map((item, index) => parseItem(item, `${path}[${index}]`));
}

function text(value: unknown, path: string) {
  if (typeof value !== "string" || !value.trim())
    reject(path, "a non-empty string");
  return value;
}

function matching(value: unknown, path: string, pattern: RegExp, name: string) {
  const candidate = text(value, path);
  if (!pattern.test(candidate)) reject(path, name);
  return candidate;
}

function oneOf<T extends string>(
  value: unknown,
  path: string,
  options: readonly T[],
) {
  const option = options.find((candidate) => candidate === value);
  return option ?? reject(path, `one of ${options.join(", ")}`);
}

function positiveInteger(value: unknown, path: string) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1)
    reject(path, "a positive integer");
  return value;
}

function httpsUrl(value: unknown, path: string) {
  const candidate = text(value, path);
  const url = URL.canParse(candidate) ? new URL(candidate) : null;
  if (url?.protocol !== "https:" || url.username || url.password)
    reject(path, "an HTTPS URL without credentials");
  return candidate;
}

function optional<T>(
  value: unknown,
  path: string,
  parse: (value: unknown, path: string) => T,
) {
  return value === null ? null : parse(value, path);
}

function parseArtifact(value: unknown, path: string): CatalogArtifact {
  const { url, mirrors, size, sha256, signature } = record(value, path);
  return {
    url: httpsUrl(url, `${path}.url`),
    mirrors: list(mirrors, `${path}.mirrors`, httpsUrl),
    size: positiveInteger(size, `${path}.size`),
    sha256: matching(sha256, `${path}.sha256`, SHA256, "a SHA-256 digest"),
    signature: httpsUrl(signature, `${path}.signature`),
  };
}

function parsePayloadFile(value: unknown, path: string): CatalogPayloadFile {
  const file = record(value, path);
  const filePath = text(file.path, `${path}.path`);
  if (UNSAFE_PATH.test(filePath)) reject(`${path}.path`, "a relative path");
  return {
    path: filePath,
    sha256: matching(file.sha256, `${path}.sha256`, SHA256, "a SHA-256 digest"),
    size: positiveInteger(file.size, `${path}.size`),
  };
}

function parseModel(value: unknown, path: string) {
  const model = text(value, path);
  if (MODEL_WILDCARD.test(model)) reject(path, "an exact model");
  return model;
}

function requireMatchingPlatform(entry: CatalogEntry, path: string) {
  const { architecture, hosts } = platformTraits[entry.platform];
  if (entry.architecture !== architecture)
    reject(`${path}.architecture`, `${architecture} for ${entry.platform}`);
  if (!hosts.includes(entry.host))
    reject(`${path}.host`, `${hosts.join(" or ")} for ${entry.platform}`);
}

function requireConsistentRelease(entry: CatalogEntry, path: string) {
  const { status, platform, models, assistant, image, payload } = entry;
  if (status === "development") {
    if (assistant || image || payload.length > 0)
      reject(path, "free of artifacts while in development");
    return;
  }
  if (!assistant && !image) reject(path, "offering at least one artifact");
  if (platformTraits[platform].needsExactModel && models.length === 0)
    reject(`${path}.models`, `a list of exact models for ${platform}`);
}

function parseEntry(value: unknown, path: string): CatalogEntry {
  const raw = record(value, path);
  const entry: CatalogEntry = {
    host: oneOf(raw.host, `${path}.host`, HOSTS),
    architecture: oneOf(
      raw.architecture,
      `${path}.architecture`,
      ARCHITECTURES,
    ),
    platform: oneOf(raw.platform, `${path}.platform`, PLATFORM_IDS),
    models: list(raw.models, `${path}.models`, parseModel),
    status: oneOf(raw.status, `${path}.status`, SUPPORT_STATUSES),
    version: matching(raw.version, `${path}.version`, VERSION, "a version"),
    minimumAssistant: matching(
      raw.minimum_assistant,
      `${path}.minimum_assistant`,
      VERSION,
      "a version",
    ),
    handoffVersion: positiveInteger(
      raw.handoff_version,
      `${path}.handoff_version`,
    ),
    limitations: list(raw.limitations, `${path}.limitations`, text),
    guide: raw.guide === "" ? null : httpsUrl(raw.guide, `${path}.guide`),
    assistant: optional(raw.assistant, `${path}.assistant`, parseArtifact),
    image: optional(raw.image, `${path}.image`, parseArtifact),
    payload: list(raw.payload, `${path}.payload`, parsePayloadFile),
  };
  requireMatchingPlatform(entry, path);
  requireConsistentRelease(entry, path);
  return entry;
}

function requireDistinctTargets(entries: readonly CatalogEntry[]) {
  const seen = new Set<string>();
  for (const { host, platform, models } of entries)
    for (const model of models.length > 0 ? models : [""]) {
      const target = JSON.stringify([host, platform, model]);
      if (seen.has(target)) reject("entries", `distinct, but repeat ${target}`);
      seen.add(target);
    }
}

export function parseCatalog(value: unknown): Catalog {
  const { schema_version, sequence, entries } = record(value, "catalog");
  if (schema_version !== SCHEMA_VERSION)
    reject("schema_version", String(SCHEMA_VERSION));
  const catalog = {
    sequence: positiveInteger(sequence, "sequence"),
    entries: list(entries, "entries", parseEntry),
  };
  requireDistinctTargets(catalog.entries);
  return catalog;
}
