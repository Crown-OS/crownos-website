import type { Metadata } from "next";
import { blogFeedPath, llmsTextPath } from "@/data/routes";
import { site } from "@/data/site";

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  markdownPath?: string;
  openGraph?: NonNullable<Metadata["openGraph"]>;
};

export function alternateLinks(
  canonical: string,
  markdownPath?: string,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical,
    types: {
      "text/plain": [{ url: llmsTextPath, title: "llms.txt" }],
      "application/rss+xml": [
        { url: blogFeedPath, title: `${site.name} blog` },
      ],
      ...(markdownPath && {
        "text/markdown": [{ url: markdownPath, title: "Markdown" }],
      }),
    },
  };
}

export function pageMetadata({
  title,
  description,
  path,
  markdownPath,
  openGraph,
}: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: alternateLinks(path, markdownPath),
    openGraph: {
      siteName: site.name,
      locale: site.locale,
      type: "website",
      url: path,
      title,
      description,
      ...openGraph,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
