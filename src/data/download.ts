export type MirrorId = "cloudflare" | "sourceforge";

export type Mirror = {
  id: MirrorId;
  name: string;
  host: string;
  href: string;
  summary: string;
  traits: readonly string[];
  isRecommended?: boolean;
};

const DOWNLOAD_ORIGIN = "https://download.crownos.org";

export const latestRelease = {
  json: `${DOWNLOAD_ORIGIN}/latest.json`,
  iso: `${DOWNLOAD_ORIGIN}/latest`,
  signature: `${DOWNLOAD_ORIGIN}/latest.sig`,
  checksum: `${DOWNLOAD_ORIGIN}/latest.sha256`,
  notes: "https://github.com/Crown-OS/crownos-iso/releases/latest",
  fileNamePattern: "crownos-<date>-x86_64.iso",
} as const;

export const signingKey = {
  fingerprint: "D9495DC2C8125886FF2A8A192E6C624C6DD3D5B5",
} as const;

export const mirrors = [
  {
    id: "cloudflare",
    name: "Cloudflare",
    host: "download.crownos.org",
    href: latestRelease.iso,
    summary:
      "Our own mirror, served from Cloudflare's edge and stored on Backblaze B2. No redirects, no ads.",
    traits: ["Global edge", "Resumable", "Direct link"],
    isRecommended: true,
  },
  {
    id: "sourceforge",
    name: "SourceForge",
    host: "sourceforge.net",
    href: "https://sourceforge.net/projects/crownos/files/latest/download",
    summary:
      "SourceForge's mirror network. Use it when the Cloudflare mirror is slow or blocked where you are.",
    traits: ["Mirror network", "Resumable", "Release archive"],
  },
] as const satisfies readonly Mirror[];

export const [primaryMirror] = mirrors;
export const latestIsoUrl = primaryMirror.href;

export const downloadCopy = {
  metaTitle: "Download CrownOS",
  metaDescription:
    "Download the latest CrownOS ISO from the Cloudflare or SourceForge mirror, verify its signature and install it from a USB drive in under five minutes.",
  eyebrow: "Download",
  title: "Get CrownOS",
  lead: "One ISO for every x86_64 PC. Write it to a USB drive, boot from it and reach your desktop in under five minutes.",
  primaryLabel: "Download ISO",
  notesLabel: "Release notes",
  mirrorsTitle: "Choose a mirror",
  mirrorsSummary:
    "Every mirror serves the same signed ISO. Pick the fastest one near you.",
  recommended: "Recommended",
  verifyTitle: "Verify your download",
  verifySummary:
    "Each ISO is signed with the CrownOS release key. Check the signature before you write it to a drive.",
  installTitle: "Install in three steps",
  installSummary:
    "From a blank drive to a working desktop, the installer asks only what it needs.",
} as const;

export const ISO_NAME_TOKEN = "{iso}";

export type GuideStep = {
  title: string;
  body: string;
  command?: string;
  showsChecksum?: boolean;
  links?: readonly { label: string; href: string }[];
};

export const verifySteps = [
  {
    title: "Import the release key",
    body: "Fetch the key that signs every CrownOS ISO.",
    command: `gpg --recv-keys ${signingKey.fingerprint}`,
  },
  {
    title: "Check the signature",
    body: "Save the signature next to the ISO and verify it. gpg reports a good signature from the CrownOS key.",
    command: `gpg --verify ${ISO_NAME_TOKEN}.sig ${ISO_NAME_TOKEN}`,
    links: [{ label: "Download the signature", href: latestRelease.signature }],
  },
  {
    title: "Or compare the checksum",
    body: "Without gpg, hash the ISO and compare the result with the checksum below.",
    command: `sha256sum ${ISO_NAME_TOKEN}`,
    showsChecksum: true,
    links: [{ label: "Download the checksum", href: latestRelease.checksum }],
  },
] as const satisfies readonly GuideStep[];

export const installSteps = [
  {
    title: "Write the USB drive",
    body: "Use a drive of 8 GB or more. Everything on it is erased. On Linux, write it with dd; on Windows or macOS, use a tool such as Fedora Media Writer or balenaEtcher.",
    command: `sudo dd if=${ISO_NAME_TOKEN} of=/dev/sdX bs=4M status=progress oflag=sync`,
  },
  {
    title: "Boot from it",
    body: "Restart the PC and choose the USB drive in the firmware boot menu, usually behind F12, F8 or Esc.",
  },
  {
    title: "Run the installer",
    body: "Connect to a network, create your account, pick your apps and an AI runtime, then confirm. The installer does the rest.",
  },
] as const satisfies readonly GuideStep[];
