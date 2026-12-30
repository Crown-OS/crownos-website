import type { CatalogProblem } from "@/util/release-catalog/types";
import type { InstallMethod } from "./download-guides";
import type { ReleaseStatus } from "./platforms";

export const downloadCopy = {
  metaTitle: "Download CrownOS",
  metaDescription:
    "Choose your computer and download CrownOS for Windows, Linux, Mac or Snapdragon, with install, verification and recovery steps for each platform.",
  eyebrow: "Download",
  title: "Get CrownOS",
  lead: "Pick the computer you use today. CrownOS installs next to the system you already have.",
  pickerTitle: "Choose your computer",
  yourDevice: "Your device",
  hostLabel: "Install from",
  modelLabel: "Your model",
  otherModels: "Any other model",
  requirementsTitle: "What you need",
  modelsTitle: "Check your model",
  qualifiedModels: "Qualified models",
  limitationsTitle: "Known limits",
  guideLabel: "Full install guide",
  notesLabel: "Release notes",
  assistantMissing:
    "The Migration Assistant for this platform isn't out yet. Use the installation image for now.",
  appleAssistantMissing:
    "This image requires the Migration Assistant for Apple silicon. Wait for the assistant before you install CrownOS.",
  imageMissing:
    "There's no separate installation image for this platform yet. The Migration Assistant downloads what it needs.",
  developmentLinks: {
    discord: "Follow on Discord",
    roadmap: "See the roadmap",
  },
  mirrorsTitle: "Choose a mirror",
  mirrorsSummary:
    "Every mirror serves the same file. If one is slow or blocked where you are, use another.",
  recommended: "Recommended",
  verifyTitle: "Verify your download",
  verifySummary:
    "Compare the checksum before you open the file or write it to a drive.",
  installTitle: "How to install",
  installSummary: "What happens from download to desktop, step by step.",
  recoveryTitle: "If you need to go back",
  recoverySummary:
    "Your current system stays on the disk. This is how you reach it, or undo a CrownOS update.",
  plannedNote:
    "This platform is still in development, so these steps are planned and can change.",
} as const;

export const downloadLabels: Record<
  InstallMethod,
  { action: string; name: string; checkTitle: string }
> = {
  assistant: {
    action: "Download Migration Assistant",
    name: "Migration Assistant",
    checkTitle: "Check the Migration Assistant",
  },
  image: {
    action: "Download installation image",
    name: "Installation image",
    checkTitle: "Check the installation image",
  },
};

export const statusSummaries: Record<ReleaseStatus, string> = {
  stable: "Passed our install, update and recovery tests.",
  preview: "Ready to try. Expect rough edges and keep a backup.",
  development:
    "There's nothing to download yet. Files appear here once a device passes our install, update and recovery tests.",
  unknown:
    "The release list isn't available right now, so we can't tell whether this platform has a download.",
};

export type CatalogNotice = {
  tone: "calm" | "warning";
  text: string;
  canRetry: boolean;
};

const firstReleasesPending: CatalogNotice = {
  tone: "calm",
  text: "The x86-64 ISO is available today. Other platforms appear here when their first signed release is out.",
  canRetry: false,
};

const CURRENT_ISO_ONLY =
  "Until then, only the current x86-64 ISO is listed, with its own signature.";

export const catalogNotices: Record<CatalogProblem, CatalogNotice> = {
  unconfigured: firstReleasesPending,
  unpublished: firstReleasesPending,
  unreachable: {
    tone: "warning",
    text: `The release list couldn't be loaded. Check your connection and try again. ${CURRENT_ISO_ONLY}`,
    canRetry: true,
  },
  unsupported: {
    tone: "warning",
    text: "This browser can't verify the release list. Update it or use another browser to see every platform. The x86-64 ISO is still available, with its own signature.",
    canRetry: false,
  },
  untrusted: {
    tone: "warning",
    text: `The release list didn't match the CrownOS signature, so its links are hidden. Try again in a few minutes. ${CURRENT_ISO_ONLY}`,
    canRetry: true,
  },
  malformed: {
    tone: "warning",
    text: `The release list couldn't be read, so its links are hidden. Try again later. ${CURRENT_ISO_ONLY}`,
    canRetry: true,
  },
};

export const savedCatalogNotice: CatalogNotice = {
  tone: "calm",
  text: "The latest release list couldn't be checked. These downloads come from the last list with a valid CrownOS signature.",
  canRetry: true,
};

export const checkingCatalogNotice: CatalogNotice = {
  tone: "calm",
  text: "Checking for the latest releases…",
  canRetry: false,
};

export const verifiedCatalogNote = "Release list verified with the CrownOS key";
