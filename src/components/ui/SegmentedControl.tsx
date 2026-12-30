type SegmentedControlProps<T extends string> = {
  name: string;
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  isLegendHidden?: boolean;
};

export function SegmentedControl<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  isLegendHidden = false,
}: SegmentedControlProps<T>) {
  return (
    <fieldset className="min-w-0">
      <legend
        className={
          isLegendHidden
            ? "sr-only"
            : "mb-3 text-[0.9375rem] tracking-[-0.011em] text-white/55"
        }
      >
        {legend}
      </legend>
      <div className="inline-flex max-w-full rounded-full border border-white/8 bg-ink p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className="relative cursor-pointer rounded-full px-5 py-2.5 text-center text-[0.9375rem] leading-5 tracking-[-0.014em] text-white/55 transition-colors duration-200 hover:text-white has-checked:bg-white/12 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-sweep-sky"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
