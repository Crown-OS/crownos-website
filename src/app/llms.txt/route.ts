import { buildKnowledge } from "@/data/knowledge";
import { loadPostMetas } from "@/util/blog";
import { knowledgeToMarkdown } from "@/util/knowledge-markdown";

export const dynamic = "force-static";

export async function GET() {
  const markdown = knowledgeToMarkdown(buildKnowledge(await loadPostMetas()));
  return new Response(markdown, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
