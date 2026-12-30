"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { downloadCopy, downloadLabels } from "@/data/download-copy";
import type { InstallGuide, InstallMethod } from "@/data/download-guides";
import { GuideSection } from "./GuideSection";

export function InstallSection({
  guide,
  methods,
  note,
}: {
  guide: InstallGuide;
  methods: readonly InstallMethod[];
  note?: string;
}) {
  const [chosen, setChosen] = useState<InstallMethod>("assistant");
  const method = methods.includes(chosen) ? chosen : methods[0];
  return (
    <GuideSection
      id="install-title"
      title={downloadCopy.installTitle}
      summary={downloadCopy.installSummary}
      note={note}
      steps={guide[method]}
    >
      {methods.length > 1 && (
        <SegmentedControl
          name="install-method"
          legend={downloadCopy.installTitle}
          isLegendHidden
          options={methods.map((value) => ({
            value,
            label: downloadLabels[value].name,
          }))}
          value={method}
          onChange={setChosen}
        />
      )}
    </GuideSection>
  );
}
