export type Mirror = {
  name: string;
  host: string;
  href: string;
  summary: string;
  traits: readonly string[];
  isRecommended?: boolean;
};

const DOWNLOAD_ORIGIN = "https://download.crownos.org";

export const releaseCatalog = {
  json: `${DOWNLOAD_ORIGIN}/catalog.json`,
  signature: `${DOWNLOAD_ORIGIN}/catalog.sig`,
} as const;

export const latestRelease = {
  json: `${DOWNLOAD_ORIGIN}/latest.json`,
  iso: `${DOWNLOAD_ORIGIN}/latest`,
  signature: `${DOWNLOAD_ORIGIN}/latest.sig`,
  checksum: `${DOWNLOAD_ORIGIN}/latest.sha256`,
  notes: "https://github.com/Crown-OS/crownos-iso/releases/latest",
  fileNamePattern: "crownos-*-x86_64.iso",
} as const;

export const signingKey = {
  fingerprint: "D9495DC2C8125886FF2A8A192E6C624C6DD3D5B5",
} as const;

export const latestIsoMirrors = [
  {
    name: "Cloudflare",
    host: "download.crownos.org",
    href: latestRelease.iso,
    summary:
      "Our own mirror, served from Cloudflare's edge and stored on Backblaze B2. No redirects, no ads.",
    traits: ["Global edge", "Resumable", "Direct link"],
    isRecommended: true,
  },
  {
    name: "SourceForge",
    host: "sourceforge.net",
    href: "https://sourceforge.net/projects/crownos/files/latest/download",
    summary:
      "SourceForge's mirror network. Use it when the Cloudflare mirror is slow or blocked where you are.",
    traits: ["Mirror network", "Resumable", "Release archive"],
  },
] as const satisfies readonly Mirror[];

export const [primaryMirror] = latestIsoMirrors;
export const latestIsoUrl = primaryMirror.href;

type MirrorProfile = Pick<Mirror, "name" | "summary" | "traits">;

const [cloudflare, sourceForge] = latestIsoMirrors;

const mirrorProfiles: Record<string, MirrorProfile> = {
  [cloudflare.host]: cloudflare,
  [sourceForge.host]: sourceForge,
  "github.com": {
    name: "GitHub",
    summary: "The same file, attached to the CrownOS release on GitHub.",
    traits: ["Release archive", "Direct link"],
  },
};

const profileOf = (host: string): MirrorProfile =>
  mirrorProfiles[
    Object.keys(mirrorProfiles).find(
      (known) => host === known || host.endsWith(`.${known}`),
    ) ?? ""
  ] ?? {
    name: host,
    summary: "A mirror from the signed release list. It serves the same file.",
    traits: ["Mirror"],
  };

export function describeMirrors(urls: readonly string[]): Mirror[] {
  return urls.map((href, index) => {
    const { host } = new URL(href);
    const { name, summary, traits } = profileOf(host);
    return { name, summary, traits, host, href, isRecommended: index === 0 };
  });
}
