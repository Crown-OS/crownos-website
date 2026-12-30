import type { DownloadOption, DownloadOptionId } from "./download-options";
import type { HostId } from "./platforms";

export const FILE_NAME_TOKEN = "{file}";

export type GuideLink = { label: string; href: string };

export type GuideStep = {
  title: string;
  body: string;
  command?: string;
  prompt?: string;
  checksum?: string;
  onlyWith?: InstallMethod;
  links?: readonly GuideLink[];
};

export const INSTALL_METHODS = ["assistant", "image"] as const;
export type InstallMethod = (typeof INSTALL_METHODS)[number];
export type InstallGuide = Record<InstallMethod, readonly GuideStep[]>;

type GuideFor = (host: HostId) => InstallGuide;
type RecoveryFor = (host: HostId) => readonly GuideStep[];

const systemNames: Record<HostId, string> = {
  windows: "Windows",
  linux: "your current Linux",
  macos: "macOS",
};

const prepareStep: Record<Exclude<HostId, "macos">, GuideStep> = {
  windows: {
    title: "Get Windows ready",
    body: "Back up the files you can't replace. Suspend BitLocker in Manage BitLocker, then turn Secure Boot off in the firmware settings. The assistant checks both before it changes anything.",
  },
  linux: {
    title: "Get your system ready",
    body: "Back up the files you can't replace and turn Secure Boot off. The assistant can resize Btrfs while it's running. With ext4, XFS or an encrypted root, free up space from a live USB first.",
  },
};

const stagedAssistantSteps = (
  host: Exclude<HostId, "macos">,
): readonly GuideStep[] => [
  prepareStep[host],
  {
    title: "Choose the disk space",
    body: "Run the assistant. It checks your computer, downloads the image and verifies it, then shows the new disk layout. Nothing is written until you confirm.",
  },
  {
    title: "Restart into the installer",
    body: `Restart when the assistant is done. The computer starts the CrownOS installer once, and ${systemNames[host]} stays where it is.`,
  },
];

const writeUsbStep = (host: HostId): GuideStep => ({
  title: "Write the USB drive",
  body:
    host === "linux"
      ? "Use a drive of 8 GB or more. Everything on it is erased. Replace sdX with your USB drive, and check the name with lsblk first."
      : "Use a drive of 8 GB or more. Everything on it is erased. Write the image with a tool such as Fedora Media Writer or balenaEtcher.",
  ...(host === "linux" && {
    command: `sudo dd of=/dev/sdX bs=4M status=progress oflag=sync < ${FILE_NAME_TOKEN}`,
  }),
});

const runInstallerStep: GuideStep = {
  title: "Run the installer",
  body: "Connect to a network, create your account, pick your apps and an AI runtime, then confirm. The installer does the rest.",
};

const bootFromUsbStep: GuideStep = {
  title: "Boot from it",
  body: "Turn Secure Boot off, restart and choose the USB drive in the firmware boot menu, usually behind F12, F8 or Esc.",
};

const stagedInstall: GuideFor = (host) => ({
  assistant: host === "macos" ? [] : stagedAssistantSteps(host),
  image: [writeUsbStep(host), bootFromUsbStep, runInstallerStep],
});

const appleSiliconInstall: GuideFor = () => ({
  assistant: [
    {
      title: "Open the installer in macOS",
      body: "Back up your Mac with Time Machine, then open the package. Choose CrownOS and how much space it gets. macOS keeps the rest.",
    },
    {
      title: "Finish in Recovery",
      body: "When the installer asks, shut down. Hold the power button until you see “Loading startup options”, choose CrownOS and follow the steps on screen.",
    },
    {
      title: "Set up on first start",
      body: "Create your account and choose disk encryption. The Mac then installs the desktop by itself, without a network, and opens it.",
    },
  ],
  image: [
    {
      title: "Know what the image is for",
      body: "This image is written by the CrownOS Installer. A Mac with Apple silicon can't start from it on a USB drive, so use the Migration Assistant to install.",
    },
  ],
});

const intelMacUsbSteps: readonly GuideStep[] = [
  {
    title: "Check for unallocated space",
    body: "Back up your Mac with Time Machine. The installer needs unallocated disk space outside the macOS container. If you only have free space inside macOS, use the Migration Assistant when it is available. Leave the macOS and Recovery partitions intact.",
  },
  writeUsbStep("macos"),
  {
    title: "Start from the USB drive",
    body: "Restart and hold the Option (⌥) key until the startup disks appear, then choose EFI Boot.",
  },
  {
    title: "Install into the free space",
    body: "Pick the space you made next to macOS. Leave the macOS and Recovery partitions as they are.",
  },
];

const intelMacInstall: GuideFor = () => ({
  assistant: [
    {
      title: "Check your Mac",
      body: "Back up with Time Machine, then open the assistant. It checks the model, the T2 chip, FileVault and the disk layout before it offers to continue.",
    },
    {
      title: "Make space next to macOS",
      body: "Choose how much space CrownOS gets. The assistant resizes the disk with macOS's own tools and keeps macOS and Recovery.",
    },
    {
      title: "Start the installer from USB",
      body: "Write the installation image to a USB drive of 8 GB or more. Restart, hold the Option (⌥) key and choose EFI Boot.",
    },
  ],
  image: intelMacUsbSteps,
});

const interruptedStep = (host: HostId): GuideStep => ({
  title: "If setup stops halfway",
  body: `Restart as usual. The assistant changes the boot order last, so until then the computer still starts ${systemNames[host]}. Open the assistant again to see what was done.`,
  onlyWith: "assistant",
});

const standardRecovery: RecoveryFor = (host) => [
  {
    title: "Go back after an update",
    body: "CrownOS takes a snapshot before every update. Hold Space while the computer starts, then choose “Rollback to CrownOS” and the version you had.",
  },
  {
    title:
      host === "windows" ? "Start Windows again" : "Start your other system",
    body: `Choose ${systemNames[host]} in the boot menu when the computer starts. If the menu doesn't appear, open the firmware boot menu, usually behind F12, F8 or Esc.`,
  },
  interruptedStep(host),
];

const armRecovery: RecoveryFor = (host) => [
  {
    title: "Go back after an update",
    body: "CrownOS keeps the previous system as a second boot entry. Hold Space while the computer starts, then choose the CrownOS rollback entry.",
  },
  {
    title:
      host === "windows" ? "Start Windows again" : "Start your other system",
    body: `Hold Space while the computer starts and choose ${systemNames[host]}. You can also pick it in the firmware boot menu.`,
  },
  interruptedStep(host),
];

const appleSiliconRecovery: RecoveryFor = () => [
  {
    title: "Start macOS again",
    body: "Shut down, then hold the power button until you see “Loading startup options”. Choose your macOS disk. This works even when CrownOS doesn't start.",
  },
  {
    title: "If the desktop doesn't appear",
    body: "Restart the Mac. When the first setup fails, it starts the base system and tries again on the next start, up to three times. The log is in this file.",
    command: "less /var/log/crownos-mac-install.log",
  },
  {
    title: "Use macOS Recovery",
    body: "CrownOS leaves macOS Recovery in place. Hold the power button, choose Options and use the same tools as before.",
  },
];

const intelMacRecovery: RecoveryFor = () => [
  {
    title: "Start macOS again",
    body: "Restart and hold the Option (⌥) key, then choose your macOS disk.",
  },
  {
    title: "Use macOS Recovery",
    body: "CrownOS leaves macOS Recovery in place. Restart and hold Command (⌘) and R to open it.",
  },
  {
    title: "If setup stops halfway",
    body: "Start macOS and open the assistant again to see what was done. Don't resize the disk by hand before you've read its report.",
    onlyWith: "assistant",
  },
];

const installGuides: Record<DownloadOptionId, GuideFor> = {
  "windows-x86": stagedInstall,
  "windows-arm": stagedInstall,
  "linux-x86": stagedInstall,
  "linux-arm": stagedInstall,
  "mac-apple-silicon": appleSiliconInstall,
  "mac-intel": intelMacInstall,
  snapdragon: stagedInstall,
};

const recoveryGuides: Record<DownloadOptionId, RecoveryFor> = {
  "windows-x86": standardRecovery,
  "windows-arm": armRecovery,
  "linux-x86": standardRecovery,
  "linux-arm": armRecovery,
  "mac-apple-silicon": appleSiliconRecovery,
  "mac-intel": intelMacRecovery,
  snapdragon: armRecovery,
};

export const installGuide = ({ id }: DownloadOption, host: HostId) =>
  installGuides[id](host);

export const recoveryGuide = (
  { id }: DownloadOption,
  host: HostId,
  methods: readonly InstallMethod[],
) =>
  recoveryGuides[id](host).filter(
    ({ onlyWith }) => !onlyWith || methods.includes(onlyWith),
  );
