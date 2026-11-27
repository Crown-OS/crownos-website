import {
  canonicalSummary,
  knowledgeActions,
  knowledgeCopy,
} from "@/data/knowledge";

type KnowledgeHeaderProps = { isPreview?: boolean };

export function KnowledgeHeader({ isPreview = false }: KnowledgeHeaderProps) {
  const Heading = isPreview ? "p" : "h1";
  const { primary, secondary } = knowledgeActions;
  return (
    <header className="grid gap-6 pb-20 md:pt-24">
      <Heading className="max-w-[16em] text-[2.25rem] leading-[1.1] font-medium tracking-[-0.025em] md:text-5xl md:leading-[1.1]">
        {knowledgeCopy.headline}
      </Heading>
      <p className="max-w-[34em] text-[1.0625rem] leading-normal tracking-[-0.011em] text-paper-muted md:text-lg">
        {knowledgeCopy.lede} {knowledgeCopy.humanNote}
      </p>
      <div className="flex flex-wrap gap-2.5 pt-2">
        <a href={primary.href} className="knowledge-button-primary">
          {primary.label}
        </a>
        <a href={secondary.href} className="knowledge-button-secondary">
          {secondary.label}
        </a>
      </div>
      <figure className="mt-8 grid gap-3 rounded-2xl border border-paper-line bg-white/60 p-6">
        <figcaption className="text-sm text-paper-muted">
          {knowledgeCopy.summaryLabel}
        </figcaption>
        <blockquote className="text-[1.0625rem] leading-[1.55] tracking-[-0.011em]">
          {canonicalSummary}
        </blockquote>
      </figure>
    </header>
  );
}
