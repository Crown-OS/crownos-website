import type { KnowledgeBlock, KnowledgeSection } from "@/data/knowledge";
import { markdownLink, markdownTableRow } from "./markdown";

function blockToMarkdown(block: KnowledgeBlock) {
  switch (block.kind) {
    case "text":
      return block.paragraphs.join("\n\n");
    case "facts":
      return block.facts
        .map(
          ({ term, value, href }) => `- ${term}: ${markdownLink(value, href)}`,
        )
        .join("\n");
    case "entries":
      return block.entries
        .map(
          ({ name, description, href }) =>
            `- ${markdownLink(name, href)}: ${description}`,
        )
        .join("\n");
    case "table":
      return [
        markdownTableRow(block.columns),
        markdownTableRow(block.columns.map(() => "---")),
        ...block.rows.map(markdownTableRow),
      ].join("\n");
  }
}

export const sectionToMarkdown = ({ title, blocks }: KnowledgeSection) =>
  [`## ${title}`, ...blocks.map(blockToMarkdown)].join("\n\n");
