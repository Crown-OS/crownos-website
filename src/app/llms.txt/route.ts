import { loadPosts } from "@/util/blog";
import { llmsIndex } from "@/util/llms-text";
import { textResponse } from "@/util/text-response";

export const dynamic = "force-static";

export async function GET() {
  return textResponse(llmsIndex(await loadPosts()), "text/plain");
}
