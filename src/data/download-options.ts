import type { HostId, PlatformId } from "./platforms";

export const DOWNLOAD_OPTION_IDS = [
  "windows-x86",
  "windows-arm",
  "linux-x86",
  "linux-arm",
  "mac-apple-silicon",
  "mac-intel",
  "snapdragon",
] as const;

export type DownloadOptionId = (typeof DOWNLOAD_OPTION_IDS)[number];
export type OptionIconId = HostId | "chip";

export type DownloadOption = {
  id: DownloadOptionId;
  platform: PlatformId;
  hosts: readonly [HostId, ...HostId[]];
  icon: OptionIconId;
  family: string;
  processor: string;
  name: string;
  hint: string;
  summary: string;
  requirements: readonly string[];
  modelNote: string;
};

const STAGED_REQUIREMENTS = [
  "UEFI firmware and a GPT disk",
  "4 GB of memory",
  "24 GB of free disk space",
] as const;

export const downloadOptions: readonly DownloadOption[] = [
  {
    id: "windows-x86",
    platform: "x86_64",
    hosts: ["windows"],
    icon: "windows",
    family: "Windows",
    processor: "x86-64",
    name: "Windows x86-64",
    hint: "Intel or AMD PC",
    summary:
      "For laptops and desktops with a 64-bit Intel or AMD processor. CrownOS installs next to Windows, and Windows keeps its files.",
    requirements: [
      "64-bit Intel or AMD processor",
      ...STAGED_REQUIREMENTS,
      "Secure Boot off and BitLocker suspended during setup",
    ],
    modelNote:
      "Any standard 64-bit PC can use this download, so no exact model is needed. In Windows, Settings, System, About should say “x64-based processor”.",
  },
  {
    id: "windows-arm",
    platform: "arm64",
    hosts: ["windows"],
    icon: "windows",
    family: "Windows",
    processor: "ARM64",
    name: "Windows ARM64",
    hint: "ARM PC with standard UEFI",
    summary:
      "For ARM64 PCs that start through standard UEFI firmware. If yours has a Snapdragon X processor, choose Snapdragon instead.",
    requirements: [
      "ARM64 processor",
      ...STAGED_REQUIREMENTS,
      "A model on the qualified list",
    ],
    modelNote:
      "ARM PCs differ from model to model, so yours has to be on the list exactly. In Windows, Settings, System, About should say “ARM-based processor”.",
  },
  {
    id: "linux-x86",
    platform: "x86_64",
    hosts: ["linux"],
    icon: "linux",
    family: "Linux",
    processor: "x86-64",
    name: "Linux x86-64",
    hint: "Intel or AMD PC",
    summary:
      "For PCs that already run Linux on a 64-bit Intel or AMD processor. CrownOS installs next to your current distribution.",
    requirements: [
      "64-bit Intel or AMD processor",
      ...STAGED_REQUIREMENTS,
      "Secure Boot off during setup",
      "An unencrypted Btrfs root, so the assistant can resize it",
    ],
    modelNote:
      "Any standard 64-bit PC can use this download, so no exact model is needed. “uname -m” should print x86_64.",
  },
  {
    id: "linux-arm",
    platform: "arm64",
    hosts: ["linux"],
    icon: "linux",
    family: "Linux",
    processor: "ARM64",
    name: "Linux ARM64",
    hint: "ARM PC with standard UEFI",
    summary:
      "For ARM64 PCs that run Linux and start through standard UEFI firmware. Phones and single-board computers are not included.",
    requirements: [
      "ARM64 processor",
      ...STAGED_REQUIREMENTS,
      "A model on the qualified list",
    ],
    modelNote:
      "ARM PCs differ from model to model, so yours has to be on the list exactly. “uname -m” should print aarch64.",
  },
  {
    id: "mac-apple-silicon",
    platform: "apple-silicon",
    hosts: ["macos"],
    icon: "macos",
    family: "Mac",
    processor: "Apple silicon",
    name: "Mac with Apple silicon",
    hint: "M-series chip",
    summary:
      "For Macs with an M-series chip. CrownOS runs on Aurora Silicon's hardware support and installs next to macOS, which stays in place with its Recovery.",
    requirements: [
      "A Mac with an M-series chip",
      "macOS 15 or later",
      "An administrator account",
      "A model on the qualified list",
    ],
    modelNote:
      "Each Mac model is qualified on its own. Choose Apple menu, About This Mac: the chip should be an Apple M-series chip.",
  },
  {
    id: "mac-intel",
    platform: "mac-intel",
    hosts: ["macos"],
    icon: "macos",
    family: "Mac",
    processor: "Intel",
    name: "Mac with Intel",
    hint: "Models without a T2 chip first",
    summary:
      "For Macs with an Intel processor. Models without the Apple T2 chip come first, and T2 models follow once their hardware is qualified. macOS stays in place.",
    requirements: [
      "A Mac with an Intel processor",
      "No Apple T2 chip, until T2 models are listed",
      "A USB drive of 8 GB or more",
      "A model on the qualified list",
    ],
    modelNote:
      "To check for a T2 chip, open System Information and select Controller. If it names the Apple T2 chip, wait until your exact model is listed.",
  },
  {
    id: "snapdragon",
    platform: "snapdragon",
    hosts: ["windows", "linux"],
    icon: "chip",
    family: "Snapdragon",
    processor: "X series",
    name: "Snapdragon laptops",
    hint: "From Windows or Linux",
    summary:
      "For laptops with a Snapdragon X Elite or X Plus processor. Each one needs its own device tree and firmware, so support arrives one model at a time.",
    requirements: [
      "Snapdragon X Elite (X1E80100) or X Plus (X1P42100)",
      ...STAGED_REQUIREMENTS,
      "A model on the qualified list",
    ],
    modelNote:
      "The image is built for exact laptop models. A similar laptop with the same processor won't start from it.",
  },
];

export const DEFAULT_OPTION_ID: DownloadOptionId = "windows-x86";

const optionsById = new Map(
  downloadOptions.map((option) => [option.id, option]),
);

export const isDownloadOptionId = (value: string): value is DownloadOptionId =>
  optionsById.has(value as DownloadOptionId);

export function downloadOption(id: DownloadOptionId) {
  const option = optionsById.get(id);
  if (!option) throw new Error(`Unknown download option ${id}`);
  return option;
}

export type ModelLookup = { label: string; command: string; prompt: string };

export const modelLookups: Record<HostId, ModelLookup> = {
  windows: {
    label: "Find your model in PowerShell",
    command:
      "Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model",
    prompt: ">",
  },
  linux: {
    label: "Find your model in a terminal",
    command:
      "cat /sys/class/dmi/id/product_name || tr -d '\\0' < /proc/device-tree/model",
    prompt: "$",
  },
  macos: {
    label: "Find your model in Terminal",
    command: "sysctl -n hw.model",
    prompt: "$",
  },
};
