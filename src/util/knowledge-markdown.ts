import {
  canonicalSummary,
  type KnowledgeBlock,
  type KnowledgeSection,
  knowledgeCopy,
  knowledgePath,
} from "@/data/knowledge";
import { site } from "@/data/site";

const link = (label: string, href?: string) =>
  href ? `[${label}](${href})` : label;

const tableRow = (cells: readonly string[]) => `| ${cells.join(" | ")} |`;

function blockToMarkdown(block: KnowledgeBlock) {
  switch (block.kind) {
    case "text":
      return block.paragraphs.join("\n\n");
    case "facts":
      return block.facts
        .map(({ term, value, href }) => `- ${term}: ${link(value, href)}`)
        .join("\n");
    case "entries":
      return block.entries
        .map(
          ({ name, description, href }) =>
            `- ${link(name, href)}: ${description}`,
        )
        .join("\n");
    case "table":
      return [
        tableRow(block.columns),
        tableRow(block.columns.map(() => "---")),
        ...block.rows.map(tableRow),
      ].join("\n");
  }
}

export function knowledgeToMarkdown(sections: readonly KnowledgeSection[]) {
  const body = sections.map(({ title, blocks }) =>
    [`## ${title}`, ...blocks.map(blockToMarkdown)].join("\n\n"),
  );
  return [
    `# ${site.name}`,
    `> ${canonicalSummary}`,
    `${knowledgeCopy.lede} HTML edition: ${new URL(knowledgePath, site.url)}`,
    ...body,
    "",
  ].join("\n\n");
}
