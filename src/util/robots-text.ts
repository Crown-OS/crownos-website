import { aiCrawlers, contentSignals } from "@/data/crawlers";
import { llmsFullTextPath, llmsTextPath } from "@/data/routes";
import { site } from "@/data/site";

const absolute = (pathname: string) => new URL(pathname, site.url).toString();

const signalLine = Object.entries(contentSignals)
  .map(([signal, value]) => `${signal}=${value}`)
  .join(", ");

export const robotsText = () =>
  [
    "# Content signals: https://contentsignals.org",
    `# LLM index: ${absolute(llmsTextPath)}`,
    `# LLM full text: ${absolute(llmsFullTextPath)}`,
    "",
    ...["*", ...aiCrawlers].map((agent) => `User-agent: ${agent}`),
    `Content-Signal: ${signalLine}`,
    "Allow: /",
    "",
    `Sitemap: ${absolute("/sitemap.xml")}`,
    "",
  ].join("\n");
