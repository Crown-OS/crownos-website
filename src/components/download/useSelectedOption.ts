"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import {
  DEFAULT_OPTION_ID,
  type DownloadOptionId,
  isDownloadOptionId,
} from "@/data/download-options";
import { useDetection } from "./RecommendationProvider";

export function useSelectedOptionId(): DownloadOptionId {
  const segment = useSelectedLayoutSegment();
  const { recommendation } = useDetection();
  if (segment && isDownloadOptionId(segment)) return segment;
  return recommendation?.optionId ?? DEFAULT_OPTION_ID;
}
