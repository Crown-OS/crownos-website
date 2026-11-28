import { findPost, loadPosts } from "@/util/blog";
import { postToMarkdown } from "@/util/post-markdown";
import { textResponse } from "@/util/text-response";

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await loadPosts();
  return posts.map(({ meta }) => ({ slug: meta.slug }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/blog/[slug]/index.md">,
) {
  const post = findPost(await loadPosts(), (await params).slug);
  if (!post) return new Response(null, { status: 404 });
  return textResponse(postToMarkdown(post), "text/markdown");
}
