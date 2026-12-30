import { useId } from "react";
import { downloadCopy } from "@/data/download-copy";
import type { ModelChoice } from "@/util/platform-release";

type ModelSelectProps = {
  choices: readonly ModelChoice[];
  selected: ModelChoice;
  onSelect: (key: string) => void;
};

export function ModelSelect({ choices, selected, onSelect }: ModelSelectProps) {
  const id = useId();
  return (
    <div className="grid justify-items-start gap-3">
      <label
        htmlFor={id}
        className="text-[0.9375rem] tracking-[-0.011em] text-white/55"
      >
        {downloadCopy.modelLabel}
      </label>
      <select
        id={id}
        value={selected.key}
        onChange={(event) => onSelect(event.target.value)}
        className="h-12 w-full max-w-sm cursor-pointer rounded-full border border-white/12 bg-ink px-5 text-[0.9375rem] tracking-[-0.014em] text-white"
      >
        {choices.map(({ key, model }) => (
          <option key={key} value={key}>
            {model ?? downloadCopy.otherModels}
          </option>
        ))}
      </select>
    </div>
  );
}
