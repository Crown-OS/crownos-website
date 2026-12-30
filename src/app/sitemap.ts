import type { MetadataRoute } from "next";
import { DOWNLOAD_OPTION_IDS } from "@/data/download-options";
import {
  blogPath,
  downloadOptionPath,
  downloadPath,
  knowledgePath,
  postPath,
} from "@/data/routes";
import { site } from "@/data/site";
import { loadPostMetas } from "@/util/blog";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await loadPostMetas();
  const latestPostDate = posts[0]?.date;
  const absolute = (pathname: string) => new URL(pathname, site.url).toString();
  return [
    {
      url: absolute("/"),
      changeFrequency: "weekly",
      priority: 1,
      ...(latestPostDate && { lastModified: latestPostDate }),
    },
    {
      url: absolute(blogPath),
      changeFrequency: "weekly",
      priority: 0.8,
      ...(latestPostDate && { lastModified: latestPostDate }),
    },
    {
      url: absolute(downloadPath),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...DOWNLOAD_OPTION_IDS.map((id) => ({
      url: absolute(downloadOptionPath(id)),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    {
      url: absolute(knowledgePath),
      changeFrequency: "weekly",
      priority: 0.7,
      ...(latestPostDate && { lastModified: latestPostDate }),
    },
    ...posts.map(({ slug, date }) => ({
      url: absolute(postPath(slug)),
      lastModified: date,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
