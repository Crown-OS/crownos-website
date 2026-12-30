"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { downloadCopy } from "@/data/download-copy";
import {
  FILE_NAME_TOKEN,
  type GuideStep,
  INSTALL_METHODS,
  installGuide,
  recoveryGuide,
} from "@/data/download-guides";
import { downloadOption } from "@/data/download-options";
import { type HostId, hostNames } from "@/data/platforms";
import {
  commandFileName,
  modelChoices,
  releasesFor,
} from "@/util/platform-release";
import { verificationSteps } from "@/util/verification-steps";
import { GuideSection } from "./GuideSection";
import { InstallSection } from "./InstallSection";
import { MirrorSection } from "./MirrorSection";
import { ModelSelect } from "./ModelSelect";
import { OptionPanel } from "./OptionPanel";
import { useDetection } from "./RecommendationProvider";
import { useReleases } from "./ReleaseProvider";
import { useSelectedOptionId } from "./useSelectedOption";

const IMAGE_PLACEHOLDER = "crownos-image.iso";

const withFileName = (steps: readonly GuideStep[], fileName: string) =>
  steps.map((step) => ({
    ...step,
    command: step.command?.replaceAll(
      FILE_NAME_TOKEN,
      commandFileName(fileName),
    ),
  }));

function useHost(hosts: readonly [HostId, ...HostId[]]) {
  const [chosen, setChosen] = useState<HostId | null>(null);
  const { recommendation } = useDetection();
  const host =
    [chosen, recommendation?.host].find(
      (candidate) => candidate && hosts.includes(candidate),
    ) ?? hosts[0];
  return [host, setChosen] as const;
}

export function OptionDownload() {
  const option = downloadOption(useSelectedOptionId());
  const releases = useReleases();
  const [host, setHost] = useHost(option.hosts);
  const [selection, setSelection] = useState<{
    scope: string;
    key: string;
  } | null>(null);

  const candidates = releasesFor(option, host, releases);
  const choices = modelChoices(candidates);
  const scope = `${option.id}/${host}`;
  const choice =
    selection?.scope === scope
      ? choices.find(({ key }) => key === selection.key)
      : choices[0];
  if (!choice) {
    return (
      <div className="grid justify-items-start gap-4 py-12">
        <output>
          Your selected model is no longer listed for this release.
        </output>
        <button
          type="button"
          className="cursor-pointer underline"
          onClick={() => setSelection(null)}
        >
          Review available models
        </button>
      </div>
    );
  }
  const { release } = choice;
  const published = INSTALL_METHODS.filter((method) => release[method]);
  const methods = published.length > 0 ? published : INSTALL_METHODS;
  const guide = installGuide(option, host);
  const note =
    release.status === "development" ? downloadCopy.plannedNote : undefined;

  return (
    <>
      <OptionPanel
        key={option.id}
        option={option}
        host={host}
        release={release}
      >
        {option.hosts.length > 1 && (
          <SegmentedControl
            name="install-host"
            legend={downloadCopy.hostLabel}
            options={option.hosts.map((value) => ({
              value,
              label: hostNames[value],
            }))}
            value={host}
            onChange={setHost}
          />
        )}
        {candidates.length > 1 && (
          <ModelSelect
            choices={choices}
            selected={choice}
            onSelect={(key) => setSelection({ scope, key })}
          />
        )}
      </OptionPanel>
      <InstallSection
        guide={{
          ...guide,
          image: withFileName(
            guide.image,
            release.image?.fileName ?? IMAGE_PLACEHOLDER,
          ),
        }}
        methods={methods}
        note={note}
      />
      {published.length > 0 && (
        <>
          <GuideSection
            id="verify-title"
            title={downloadCopy.verifyTitle}
            summary={downloadCopy.verifySummary}
            steps={verificationSteps(release, host)}
          />
          <MirrorSection release={release} optionId={option.id} />
        </>
      )}
      <GuideSection
        id="recovery-title"
        title={downloadCopy.recoveryTitle}
        summary={downloadCopy.recoverySummary}
        note={note}
        steps={recoveryGuide(option, host, methods)}
      />
    </>
  );
}
