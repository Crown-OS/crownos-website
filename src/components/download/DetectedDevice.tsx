"use client";

import { downloadOption } from "@/data/download-options";
import type { Recommendation } from "@/util/detect-device";
import { useDetection } from "./RecommendationProvider";

const UNKNOWN_DEVICE =
  "Choose the computer you want to install on. Phones and tablets aren't supported.";

function describe(recommendation: Recommendation | null) {
  if (!recommendation) return UNKNOWN_DEVICE;
  const { optionId, host, isCertain } = recommendation;
  const { name } = downloadOption(optionId);
  if (isCertain)
    return `We detected ${name}. Installing on another computer? Choose it below.`;
  return host === "macos"
    ? "You're on a Mac, but your browser doesn't say which chip it has. Check Apple menu, About This Mac."
    : `This looks like ${name}, but your browser can't say for sure. Check your processor below.`;
}

export function DetectedDevice() {
  const { isSettled, recommendation } = useDetection();
  return (
    <output className="block min-h-6 max-w-[34em] text-[0.9375rem] leading-6 tracking-[-0.011em] text-pretty text-white/55">
      {isSettled && describe(recommendation)}
    </output>
  );
}
