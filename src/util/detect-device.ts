import type { DownloadOptionId } from "@/data/download-options";
import type { HostId } from "@/data/platforms";

export type DeviceSignals = {
  userAgent: string;
  platform: string | null;
  architecture: string | null;
  bitness?: string;
  isMobile: boolean;
  touchPoints: number;
  renderer: string | null;
};

export type Recommendation = {
  optionId: DownloadOptionId;
  host: HostId;
  isCertain: boolean;
};

const ARM_ARCHITECTURE = /^arm/i;
const HANDHELD = /Android|iPhone|iPad|iPod|Mobile|CrOS/i;
const SNAPDRAGON_X = /\b(?:Adreno(?:\s*\(TM\))?|Snapdragon)\s+X(?:\d|\b)/i;
const APPLE_CHIP = /Apple M\d/i;
const INTEL_MAC_GPU = /Intel|AMD|Radeon|NVIDIA|GeForce/i;
const ARM_USER_AGENT = /aarch64|arm64/i;
const CLIENT_HINT_TIMEOUT_MS = 1500;

function hostOf({
  userAgent,
  platform,
  isMobile,
  touchPoints,
}: DeviceSignals): HostId | null {
  if (isMobile || HANDHELD.test(userAgent)) return null;
  const system = platform || userAgent;
  if (/Windows/i.test(system)) return "windows";
  if (/mac/i.test(system)) return touchPoints > 1 ? null : "macos";
  return /Linux/i.test(system) ? "linux" : null;
}

function recommendMac({
  architecture,
  renderer,
}: DeviceSignals): Recommendation {
  const appleSilicon = {
    optionId: "mac-apple-silicon",
    host: "macos",
  } as const;
  const intel = { optionId: "mac-intel", host: "macos" } as const;
  if (architecture)
    return ARM_ARCHITECTURE.test(architecture)
      ? { ...appleSilicon, isCertain: true }
      : { ...intel, isCertain: true };
  if (renderer && APPLE_CHIP.test(renderer))
    return { ...appleSilicon, isCertain: true };
  if (renderer && INTEL_MAC_GPU.test(renderer))
    return { ...intel, isCertain: true };
  return { ...appleSilicon, isCertain: false };
}

export function recommendOption(signals: DeviceSignals): Recommendation | null {
  const host = hostOf(signals);
  if (!host || signals.bitness === "32") return null;
  if (host === "macos") return recommendMac(signals);
  const { architecture, renderer, userAgent } = signals;
  if (renderer && SNAPDRAGON_X.test(renderer))
    return { optionId: "snapdragon", host, isCertain: true };
  const isArm = architecture
    ? ARM_ARCHITECTURE.test(architecture)
    : ARM_USER_AGENT.test(userAgent);
  return {
    optionId: isArm ? `${host}-arm` : `${host}-x86`,
    host,
    isCertain: Boolean(architecture && signals.bitness === "64"),
  };
}

type UserAgentData = {
  mobile: boolean;
  platform: string;
  getHighEntropyValues: (
    hints: string[],
  ) => Promise<{ architecture?: string; bitness?: string }>;
};

function readRenderer() {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return null;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = gl.getParameter(
      info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER,
    );
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return typeof renderer === "string" ? renderer : null;
  } catch {
    return null;
  }
}

async function readArchitecture(data: UserAgentData | undefined) {
  if (!data) return null;
  const timeout = new Promise<null>((resolve) =>
    setTimeout(resolve, CLIENT_HINT_TIMEOUT_MS, null),
  );
  const values = await Promise.race([
    data.getHighEntropyValues(["architecture", "bitness"]).catch(() => null),
    timeout,
  ]);
  return values;
}

export async function readDeviceSignals(): Promise<DeviceSignals> {
  const { userAgentData } = navigator as Navigator & {
    userAgentData?: UserAgentData;
  };
  const hints = await readArchitecture(userAgentData);
  const architecture = hints?.architecture || null;
  const isPlainPc =
    architecture !== null && !ARM_ARCHITECTURE.test(architecture);
  return {
    userAgent: navigator.userAgent,
    platform: userAgentData?.platform ?? null,
    architecture,
    bitness: hints?.bitness,
    isMobile: userAgentData?.mobile ?? false,
    touchPoints: navigator.maxTouchPoints,
    renderer: isPlainPc ? null : readRenderer(),
  };
}
