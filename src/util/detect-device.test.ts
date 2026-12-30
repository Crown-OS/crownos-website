import assert from "node:assert/strict";
import { test } from "node:test";
import { type DeviceSignals, recommendOption } from "./detect-device";

const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";
const LINUX = "Mozilla/5.0 (X11; Linux x86_64)";

const recommend = (signals: Partial<DeviceSignals>) => {
  const recommendation = recommendOption({
    userAgent: "",
    platform: null,
    architecture: null,
    isMobile: false,
    touchPoints: 0,
    renderer: null,
    ...signals,
  });
  return recommendation && [recommendation.optionId, recommendation.isCertain];
};

const cases: [string, Partial<DeviceSignals>, unknown][] = [
  [
    "Windows on x86-64",
    {
      userAgent: WINDOWS,
      platform: "Windows",
      architecture: "x86",
      bitness: "64",
    },
    ["windows-x86", true],
  ],
  [
    "Windows on ARM without a known GPU",
    {
      userAgent: WINDOWS,
      platform: "Windows",
      architecture: "arm",
      bitness: "64",
    },
    ["windows-arm", true],
  ],
  [
    "Windows on Snapdragon",
    {
      userAgent: WINDOWS,
      architecture: "arm",
      renderer: "ANGLE (Qualcomm, Adreno X1-85)",
    },
    ["snapdragon", true],
  ],
  [
    "Windows without client hints",
    { userAgent: WINDOWS },
    ["windows-x86", false],
  ],
  [
    "Linux on x86-64",
    { userAgent: LINUX, platform: "Linux", architecture: "x86", bitness: "64" },
    ["linux-x86", true],
  ],
  [
    "Linux on ARM",
    { userAgent: "Mozilla/5.0 (X11; Linux aarch64)" },
    ["linux-arm", false],
  ],
  [
    "Mac with client hints",
    { userAgent: MAC, platform: "macOS", architecture: "arm" },
    ["mac-apple-silicon", true],
  ],
  [
    "Intel Mac",
    { userAgent: MAC, platform: "macOS", architecture: "x86" },
    ["mac-intel", true],
  ],
  [
    "Mac in Firefox",
    { userAgent: MAC, renderer: "Apple M1, or similar" },
    ["mac-apple-silicon", true],
  ],
  [
    "Mac in Safari, which hides the chip",
    { userAgent: MAC, renderer: "Apple GPU" },
    ["mac-apple-silicon", false],
  ],
  [
    "iPad that asks for desktop pages",
    { userAgent: MAC, touchPoints: 5 },
    null,
  ],
  ["Android phone", { userAgent: "Linux; Android 16", isMobile: true }, null],
  ["Chromebook", { userAgent: "X11; CrOS x86_64 16000.0.0" }, null],
  [
    "32-bit Windows",
    { userAgent: WINDOWS, architecture: "x86", bitness: "32" },
    null,
  ],
  [
    "Unknown Windows bitness",
    { userAgent: WINDOWS, architecture: "x86" },
    ["windows-x86", false],
  ],
  [
    "Older Adreno GPU",
    {
      userAgent: WINDOWS,
      architecture: "arm",
      bitness: "64",
      renderer: "Qualcomm Adreno 690",
    },
    ["windows-arm", true],
  ],
];

for (const [name, signals, expected] of cases)
  test(`recommendation: ${name}`, () => {
    assert.deepEqual(recommend(signals), expected);
  });
