import {
  blogCopy,
  findAuthor,
  POST_CATEGORIES,
  type PostMeta,
} from "@/data/blog";
import { blogFeedPath, blogPath, postPath } from "@/data/routes";
import { site } from "@/data/site";

const XML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

const escapeXml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => XML_ENTITIES[character]);

const absolute = (pathname: string) => new URL(pathname, site.url).toString();
const rfc822 = (date: string) => new Date(`${date}T00:00:00Z`).toUTCString();
const element = (name: string, value: string) =>
  `<${name}>${escapeXml(value)}</${name}>`;

function feedItem(meta: PostMeta) {
  const url = absolute(postPath(meta.slug));
  return [
    "<item>",
    element("title", meta.title),
    element("link", url),
    `<guid isPermaLink="true">${escapeXml(url)}</guid>`,
    element("description", meta.description),
    element("category", POST_CATEGORIES[meta.category]),
    element("dc:creator", findAuthor(meta.author).name),
    element("pubDate", rfc822(meta.date)),
    "</item>",
  ].join("");
}

export function rssFeed(posts: readonly PostMeta[]) {
  const latest = posts[0]?.date;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    "<channel>",
    element("title", `${site.name} ${blogCopy.metaTitle}`),
    element("link", absolute(blogPath)),
    element("description", blogCopy.metaDescription),
    element("language", "en"),
    `<atom:link href="${escapeXml(absolute(blogFeedPath))}" rel="self" type="application/rss+xml"/>`,
    ...(latest ? [element("lastBuildDate", rfc822(latest))] : []),
    ...posts.map(feedItem),
    "</channel>",
    "</rss>",
    "",
  ].join("\n");
}
