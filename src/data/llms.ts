import { blogCopy } from "./blog";
import { knowledgeCopy } from "./knowledge";
import {
  blogFeedPath,
  blogPath,
  knowledgePath,
  llmsFullTextPath,
} from "./routes";
import { site } from "./site";

export type LlmsLink = { title: string; href: string; note: string };

export const llmsIndexSectionIds = ["identity", "guidance"] as const;

export const llmsCopy = {
  indexNote: `Every page on ${new URL(site.url).host} is static HTML. The full knowledge base and every blog post are in one Markdown file at ${llmsFullTextPath}, and each blog post also has a Markdown version at its URL followed by /index.md.`,
  fullNote:
    "This file holds the whole knowledge base and the full text of every blog post, in Markdown.",
  pagesTitle: "Pages",
  postsTitle: "Blog posts",
  optionalTitle: "Optional",
} as const;

export const llmsPages: readonly LlmsLink[] = [
  {
    title: site.name,
    href: "/",
    note: "The landing page: benchmarks, agents, platform, CrownLink, roadmap and team.",
  },
  {
    title: knowledgeCopy.metaTitle,
    href: knowledgePath,
    note: knowledgeCopy.metaDescription,
  },
  { title: blogCopy.metaTitle, href: blogPath, note: blogCopy.metaDescription },
  {
    title: "Full knowledge base",
    href: llmsFullTextPath,
    note: "Everything on this site, including every blog post, as one Markdown file.",
  },
];

export const llmsOptionalLinks: readonly LlmsLink[] = [
  {
    title: "Source code",
    href: site.repository,
    note: `The ${site.name} organization on GitHub.`,
  },
  {
    title: "Download",
    href: site.downloadPage,
    note: "Downloads and support status for seven kinds of computer, with mirrors and how to verify, install and recover.",
  },
  {
    title: "Community",
    href: site.community,
    note: "Questions and discussion on Discord.",
  },
  {
    title: "RSS feed",
    href: blogFeedPath,
    note: "New blog posts as they are published.",
  },
];
