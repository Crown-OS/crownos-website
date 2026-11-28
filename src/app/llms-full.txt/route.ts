import { loadPosts } from "@/util/blog";
import { llmsFull } from "@/util/llms-text";
import { textResponse } from "@/util/text-response";

export const dynamic = "force-static";

export async function GET() {
  return textResponse(llmsFull(await loadPosts()), "text/plain");
}
