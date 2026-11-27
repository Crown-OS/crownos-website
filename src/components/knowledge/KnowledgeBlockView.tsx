import type { KnowledgeBlock } from "@/data/knowledge";

function MaybeLink({ href, children }: { href?: string; children: string }) {
  if (!href) return children;
  return (
    <a href={href} className="knowledge-link">
      {children}
    </a>
  );
}

export function KnowledgeBlockView({ block }: { block: KnowledgeBlock }) {
  switch (block.kind) {
    case "text":
      return (
        <div className="grid gap-4 text-[1.0625rem] leading-[1.6] tracking-[-0.011em] text-paper-ink/80">
          {block.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      );
    case "facts":
      return (
        <dl className="grid text-[0.9375rem] tracking-[-0.011em]">
          {block.facts.map(({ term, value, href }) => (
            <div
              key={term}
              className="grid gap-1 border-paper-line border-b py-3 first:border-t sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6"
            >
              <dt className="text-paper-muted">{term}</dt>
              <dd className="break-words">
                <MaybeLink href={href}>{value}</MaybeLink>
              </dd>
            </div>
          ))}
        </dl>
      );
    case "entries":
      return (
        <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {block.entries.map(({ name, description, href }) => (
            <div key={name} className="grid content-start gap-1.5">
              <dt className="text-[0.9375rem] font-medium tracking-[-0.011em]">
                <MaybeLink href={href}>{name}</MaybeLink>
              </dt>
              <dd className="text-[0.9375rem] leading-[1.55] tracking-[-0.011em] text-paper-muted">
                {description}
              </dd>
            </div>
          ))}
        </dl>
      );
    case "table":
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-120 border-collapse text-left text-[0.9375rem] tracking-[-0.011em]">
            <caption className="sr-only">{block.caption}</caption>
            <thead>
              <tr className="border-paper-line border-y">
                {block.columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="py-3 pr-6 font-normal text-paper-muted"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.join("|")} className="border-paper-line border-b">
                  {row.map((cell, index) => (
                    <td
                      key={`${index}-${cell}`}
                      className="py-3 pr-6 align-top"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
