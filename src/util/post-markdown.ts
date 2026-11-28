import { findAuthor, POST_CATEGORIES } from "@/data/blog";
import { postPath } from "@/data/routes";
import { site } from "@/data/site";
import type { Post } from "./blog";
import { markdownDocument, markdownLink } from "./markdown";

export function postToMarkdown({ meta, body }: Post) {
  const author = findAuthor(meta.author);
  const url = new URL(postPath(meta.slug), site.url).toString();
  return markdownDocument([
    `# ${meta.title}`,
    `> ${meta.description}`,
    [
      `- Author: ${markdownLink(author.name, author.links.portfolio)}, ${author.role}`,
      `- Published: ${meta.date}`,
      `- Category: ${POST_CATEGORIES[meta.category]}`,
      `- Reading time: ${meta.readingMinutes} min`,
      `- Canonical: ${url}`,
    ].join("\n"),
    body,
  ]);
}
