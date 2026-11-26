export function RoadmapTrackLabel({ label }: { label: string }) {
  return (
    <h3 className="flex h-full items-center gap-2.5">
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rotate-45 bg-white shadow-[0_0_0_3px_rgb(255_255_255/0.08)]"
      />
      <span className="text-[0.8125rem] leading-none font-medium tracking-normal text-white/70">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="relative h-px flex-1 bg-linear-to-r from-white/25 to-white/10 after:absolute after:-top-[3px] after:right-0 after:h-[7px] after:w-px after:bg-white/25"
      />
    </h3>
  );
}
