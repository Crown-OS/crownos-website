export function SectionHeader({
  id,
  title,
  summary,
  note,
}: {
  id: string;
  title: string;
  summary: string;
  note?: string;
}) {
  return (
    <header className="scroll-reveal mx-auto grid max-w-3xl justify-items-center gap-5 px-gutter text-center">
      <h2
        id={id}
        className="text-[2.25rem] leading-[1.1] font-medium tracking-[-0.025em] text-white md:text-5xl md:leading-[1.1]"
      >
        {title}
      </h2>
      <p className="max-w-[34em] text-pretty text-[1.0625rem] leading-normal tracking-[-0.011em] text-muted md:text-lg">
        {summary}
      </p>
      {note && (
        <p className="max-w-[34em] rounded-2xl border border-white/8 px-5 py-3 text-pretty text-[0.9375rem] leading-6 tracking-[-0.011em] text-white/70">
          {note}
        </p>
      )}
    </header>
  );
}
