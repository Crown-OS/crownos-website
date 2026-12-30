"use client";

import { PlatformGrid } from "@/components/platform/PlatformGrid";
import { downloadCopy } from "@/data/download-copy";
import { downloadOptions } from "@/data/download-options";
import { optionStatus } from "@/util/platform-release";
import { OptionCard } from "./OptionCard";
import { useDetection } from "./RecommendationProvider";
import { useReleases } from "./ReleaseProvider";
import { useSelectedOptionId } from "./useSelectedOption";

export function OptionPicker() {
  const releases = useReleases();
  const { recommendation } = useDetection();
  const selectedId = useSelectedOptionId();
  return (
    <nav
      aria-label={downloadCopy.pickerTitle}
      className="mx-auto mt-14 max-w-6xl px-gutter md:mt-20"
    >
      <PlatformGrid className="grid grid-cols-2 gap-3 md:grid-flow-col md:grid-cols-4 md:grid-rows-2 md:gap-4">
        {downloadOptions.map((option) => (
          <OptionCard
            key={option.id}
            option={option}
            status={optionStatus(option, releases)}
            isSelected={option.id === selectedId}
            isDetected={
              option.id === recommendation?.optionId && recommendation.isCertain
            }
          />
        ))}
      </PlatformGrid>
    </nav>
  );
}
