import { robotsText } from "@/util/robots-text";
import { textResponse } from "@/util/text-response";

export const dynamic = "force-static";

export function GET() {
  return textResponse(robotsText(), "text/plain");
}
