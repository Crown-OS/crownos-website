export const markdownLink = (label: string, href?: string) =>
  href ? `[${label}](${href})` : label;

export const markdownTableRow = (cells: readonly string[]) =>
  `| ${cells.join(" | ")} |`;

export const markdownDocument = (parts: readonly string[]) =>
  `${parts.filter(Boolean).join("\n\n")}\n`;
