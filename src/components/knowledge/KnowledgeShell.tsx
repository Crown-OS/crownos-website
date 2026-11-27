import type { ReactNode } from "react";
import { CrownIcon } from "@/components/icons/CrownIcon";
import { type KnowledgeSection, knowledgeCopy } from "@/data/knowledge";
import { site } from "@/data/site";

type KnowledgeShellProps = {
  sections: readonly KnowledgeSection[];
  children: ReactNode;
};

function KnowledgeSidebar({
  sections,
}: {
  sections: readonly KnowledgeSection[];
}) {
  return (
    <aside className="grid content-start gap-10 md:sticky md:top-0 md:h-svh md:py-14">
      <a
        href="/"
        className="flex w-fit items-center gap-2 text-[0.9375rem] font-medium tracking-[-0.011em]"
      >
        <CrownIcon className="h-3.5 w-auto" />
        {site.name}
      </a>
      <nav
        aria-label={knowledgeCopy.contentsLabel}
        className="hidden gap-3 md:grid"
      >
        <p className="text-sm text-paper-muted">
          {knowledgeCopy.contentsLabel}
        </p>
        <ul className="grid gap-1.5 text-sm">
          {sections.map(({ id, title }) => (
            <li key={id}>
              <a href={`#${id}`} className="knowledge-nav-link">
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

export function KnowledgeShell({ sections, children }: KnowledgeShellProps) {
  return (
    <div className="knowledge-surface relative isolate min-h-svh">
      <span aria-hidden="true" className="knowledge-backdrop" />
      <div className="relative mx-auto grid max-w-310 gap-12 px-gutter pt-8 md:grid-cols-[12rem_minmax(0,46rem)] md:gap-20 md:pt-0">
        <KnowledgeSidebar sections={sections} />
        <div className="grid content-start md:py-14">{children}</div>
      </div>
    </div>
  );
}
