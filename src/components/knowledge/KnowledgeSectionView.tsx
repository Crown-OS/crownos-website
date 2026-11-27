import type { KnowledgeSection } from "@/data/knowledge";
import { KnowledgeBlockView } from "./KnowledgeBlockView";

export function KnowledgeSectionView({
  section,
}: {
  section: KnowledgeSection;
}) {
  const titleId = `${section.id}-title`;
  return (
    <section
      id={section.id}
      aria-labelledby={titleId}
      className="scroll-reveal grid scroll-mt-14 gap-6 border-paper-line border-t py-14"
    >
      <h2
        id={titleId}
        className="text-2xl leading-[1.1] font-medium tracking-[-0.025em] md:text-[1.75rem]"
      >
        {section.title}
      </h2>
      {section.blocks.map((block, blockIndex) => (
        <KnowledgeBlockView
          // biome-ignore lint/suspicious/noArrayIndexKey: blocks are static and never reorder
          key={blockIndex}
          block={block}
        />
      ))}
    </section>
  );
}
