import {
  buildKnowledge,
  canonicalSummary,
  knowledgeCopy,
} from "@/data/knowledge";
import {
  type LlmsLink,
  llmsCopy,
  llmsIndexSectionIds,
  llmsOptionalLinks,
  llmsPages,
} from "@/data/llms";
import { postMarkdownPath } from "@/data/routes";
import { site } from "@/data/site";
import type { Post } from "./blog";
import { sectionToMarkdown } from "./knowledge-markdown";
import { markdownDocument } from "./markdown";
import { postToMarkdown } from "./post-markdown";

const absolute = (href: string) => new URL(href, site.url).toString();

const linkList = (title: string, links: readonly LlmsLink[]) =>
  [
    `## ${title}`,
    links
      .map(
        ({ title, href, note }) => `- [${title}](${absolute(href)}): ${note}`,
      )
      .join("\n"),
  ].join("\n\n");

const knowledgeOf = (posts: readonly Post[]) =>
  buildKnowledge(posts.map(({ meta }) => meta));

export function llmsIndex(posts: readonly Post[]) {
  const sections = knowledgeOf(posts).filter(({ id }) =>
    (llmsIndexSectionIds as readonly string[]).includes(id),
  );
  const postLinks = posts.map(({ meta }) => ({
    title: meta.title,
    href: postMarkdownPath(meta.slug),
    note: meta.description,
  }));
  return markdownDocument([
    `# ${site.name}`,
    `> ${canonicalSummary}`,
    `${knowledgeCopy.lede} ${llmsCopy.indexNote}`,
    ...sections.map(sectionToMarkdown),
    linkList(llmsCopy.pagesTitle, llmsPages),
    linkList(llmsCopy.postsTitle, postLinks),
    linkList(llmsCopy.optionalTitle, llmsOptionalLinks),
  ]);
}

export function llmsFull(posts: readonly Post[]) {
  return markdownDocument([
    `# ${site.name}`,
    `> ${canonicalSummary}`,
    `${knowledgeCopy.lede} ${llmsCopy.fullNote}`,
    ...knowledgeOf(posts).map(sectionToMarkdown),
    ...posts.map((post) => `---\n\n${postToMarkdown(post).trim()}`),
  ]);
}
