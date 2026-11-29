export const knowledgePath = "/for-agents";
export const llmsTextPath = "/llms.txt";
export const llmsFullTextPath = "/llms-full.txt";
export const blogPath = "/blog";
export const downloadPath = "/download";
export const blogFeedPath = "/blog/feed.xml";

export const postPath = (slug: string) => `${blogPath}/${slug}`;
export const postMarkdownPath = (slug: string) => `${postPath(slug)}/index.md`;
