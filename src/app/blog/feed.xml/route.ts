import { loadPostMetas } from "@/util/blog";
import { rssFeed } from "@/util/rss-feed";
import { textResponse } from "@/util/text-response";

export const dynamic = "force-static";

export async function GET() {
  return textResponse(rssFeed(await loadPostMetas()), "application/rss+xml");
}
