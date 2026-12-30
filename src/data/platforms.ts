export const HOSTS = ["windows", "linux", "macos"] as const;
export const ARCHITECTURES = ["x86_64", "aarch64"] as const;
export const PLATFORM_IDS = [
  "x86_64",
  "arm64",
  "snapdragon",
  "apple-silicon",
  "mac-intel",
] as const;
export const SUPPORT_STATUSES = ["stable", "preview", "development"] as const;

export type HostId = (typeof HOSTS)[number];
export type Architecture = (typeof ARCHITECTURES)[number];
export type PlatformId = (typeof PLATFORM_IDS)[number];
export type SupportStatus = (typeof SUPPORT_STATUSES)[number];

export type PlatformTraits = {
  architecture: Architecture;
  hosts: readonly HostId[];
  needsExactModel: boolean;
};

export const platformTraits: Record<PlatformId, PlatformTraits> = {
  x86_64: {
    architecture: "x86_64",
    hosts: ["windows", "linux"],
    needsExactModel: false,
  },
  arm64: {
    architecture: "aarch64",
    hosts: ["windows", "linux"],
    needsExactModel: true,
  },
  snapdragon: {
    architecture: "aarch64",
    hosts: ["windows", "linux"],
    needsExactModel: true,
  },
  "apple-silicon": {
    architecture: "aarch64",
    hosts: ["macos"],
    needsExactModel: true,
  },
  "mac-intel": {
    architecture: "x86_64",
    hosts: ["macos"],
    needsExactModel: true,
  },
};

export const hostNames: Record<HostId, string> = {
  windows: "Windows",
  linux: "Linux",
  macos: "macOS",
};

export type ReleaseStatus = SupportStatus | "unknown";

export const releaseStatusLabels: Record<ReleaseStatus, string> = {
  stable: "Stable",
  preview: "Preview",
  development: "In development",
  unknown: "Not checked",
};
