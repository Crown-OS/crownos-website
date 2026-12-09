export type PlatformIllustration =
  | "ask"
  | "updates"
  | "compositor"
  | "compatibility"
  | "kernel";

export type PlatformFeature = {
  title: string;
  description: string;
  illustration: PlatformIllustration;
  span: "wide" | "narrow";
  textAlign?: "start" | "center";
};

export const platformCopy = {
  headline: "One OS for your entire workflow.",
  subline: "Agents that keep your desktop moving.",
} as const;

export const platformFeatures: readonly PlatformFeature[] = [
  {
    title: "Agent native desktop",
    description:
      "Customize everything on your system with your favorite coding agents.",
    illustration: "ask",
    span: "wide",
  },
  {
    title: "Arch Linux base",
    description: "CrownOS uses pacman and the standard Arch Linux tooling.",
    illustration: "kernel",
    span: "narrow",
    textAlign: "center",
  },
  {
    title: "Always up to date",
    description:
      "A rolling release with system updates from Arch Linux and CrownOS.",
    illustration: "updates",
    span: "narrow",
  },
  {
    title: "Crownpositor",
    description:
      "A Wayland compositor in Rust, tuned for low memory. Fully GPU accelerated, so an idle frame costs almost nothing.",
    illustration: "compositor",
    span: "narrow",
  },
  {
    title: "Windows and Android apps",
    description:
      "Install .exe and .apk files out of the box. They open in their own windows and sit in your dock like any other app.",
    illustration: "compatibility",
    span: "narrow",
  },
];

export const askPrompts = [
  "Make my dock translucent",
  "Tile Firefox next to my terminal",
  "Switch to a warm theme after sunset",
  "Bind Super+E to the file manager",
  "Sync my clipboard with my phone",
] as const;
