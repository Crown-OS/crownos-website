import { blogCopy, findAuthor, POST_CATEGORIES, type PostMeta } from "./blog";
import { crownLinkFeatures } from "./crownlink";
import { frequentlyAskedQuestions } from "./faq";
import { canonicalSummary, knowledgeCopy } from "./knowledge";
import { platformFeatures } from "./platform";
import { blogPath, knowledgePath, postMarkdownPath, postPath } from "./routes";
import { site } from "./site";
import { type TeamMember, teamMembers } from "./team";

const absolute = (pathname: string) => new URL(pathname, site.url).toString();
const ids = {
  organization: absolute("/#organization"),
  website: absolute("/#website"),
  software: absolute("/#software"),
  source: absolute("/#source"),
  blog: absolute(`${blogPath}#blog`),
};

const creator = teamMembers.find(({ id }) => id === site.creatorId);

const person = ({ name, role, links }: TeamMember) => {
  const profiles = [links.github, links.x].filter(Boolean);
  return {
    "@type": "Person",
    name,
    jobTitle: role,
    ...(links.portfolio && { url: links.portfolio }),
    ...(profiles.length > 0 && { sameAs: profiles }),
  };
};

const organization = {
  "@type": "Organization",
  "@id": ids.organization,
  name: site.name,
  url: site.url,
  logo: absolute("/icon.svg"),
  description: site.description,
  sameAs: [site.repository, site.community],
  ...(creator && { founder: person(creator) }),
};

const website = {
  "@type": "WebSite",
  "@id": ids.website,
  name: site.name,
  url: site.url,
  description: site.description,
  publisher: { "@id": ids.organization },
  inLanguage: "en",
};

const software = {
  "@type": "SoftwareApplication",
  "@id": ids.software,
  name: site.name,
  description: canonicalSummary,
  url: site.url,
  image: absolute("/opengraph-image"),
  applicationCategory: "OperatingSystem",
  applicationSubCategory: "Linux distribution",
  operatingSystem: "Linux",
  keywords: site.keywords.join(", "),
  featureList: [...platformFeatures, ...crownLinkFeatures].map(
    ({ title }) => title,
  ),
  downloadUrl: site.download,
  installUrl: site.download,
  license: site.license,
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@id": ids.organization },
  ...(creator && { author: person(creator) }),
};

const sourceCode = {
  "@type": "SoftwareSourceCode",
  "@id": ids.source,
  name: `${site.name} source code`,
  codeRepository: site.repository,
  programmingLanguage: "Rust",
  license: site.license,
  targetProduct: { "@id": ids.software },
};

const siteGraph = [organization, website, software, sourceCode];

const breadcrumbs = (trail: readonly { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: site.name, path: "/" }, ...trail].map(
    ({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absolute(path),
    }),
  ),
});

const withSite = (...nodes: readonly object[]) => ({
  "@context": "https://schema.org",
  "@graph": [...siteGraph, ...nodes],
});

export const homeStructuredData = withSite();

export const knowledgeStructuredData = withSite(
  {
    "@type": "WebPage",
    "@id": absolute(knowledgePath),
    url: absolute(knowledgePath),
    name: knowledgeCopy.metaTitle,
    description: knowledgeCopy.metaDescription,
    abstract: canonicalSummary,
    isPartOf: { "@id": ids.website },
    about: { "@id": ids.software },
    inLanguage: "en",
  },
  {
    "@type": "FAQPage",
    "@id": absolute(`${knowledgePath}#faq`),
    url: absolute(`${knowledgePath}#faq`),
    isPartOf: { "@id": ids.website },
    about: { "@id": ids.software },
    mainEntity: frequentlyAskedQuestions.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  },
  breadcrumbs([{ name: knowledgeCopy.metaTitle, path: knowledgePath }]),
);

const blogCrumb = { name: blogCopy.metaTitle, path: blogPath };

export function blogStructuredData(posts: readonly PostMeta[]) {
  return withSite(
    {
      "@type": "Blog",
      "@id": ids.blog,
      url: absolute(blogPath),
      name: `${site.name} ${blogCopy.metaTitle}`,
      description: blogCopy.metaDescription,
      publisher: { "@id": ids.organization },
      isPartOf: { "@id": ids.website },
      inLanguage: "en",
      blogPost: posts.map(({ slug, title, description, date }) => ({
        "@type": "BlogPosting",
        headline: title,
        description,
        datePublished: date,
        url: absolute(postPath(slug)),
      })),
    },
    breadcrumbs([blogCrumb]),
  );
}

export function postStructuredData(meta: PostMeta) {
  const url = absolute(postPath(meta.slug));
  return withSite(
    {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: meta.title,
      description: meta.description,
      datePublished: meta.date,
      dateModified: meta.date,
      url,
      mainEntityOfPage: url,
      image: absolute(`${postPath(meta.slug)}/opengraph-image`),
      articleSection: POST_CATEGORIES[meta.category],
      timeRequired: `PT${meta.readingMinutes}M`,
      author: person(findAuthor(meta.author)),
      publisher: { "@id": ids.organization },
      isPartOf: { "@id": ids.blog },
      about: { "@id": ids.software },
      encoding: {
        "@type": "MediaObject",
        encodingFormat: "text/markdown",
        contentUrl: absolute(postMarkdownPath(meta.slug)),
      },
      inLanguage: "en",
    },
    breadcrumbs([blogCrumb, { name: meta.title, path: postPath(meta.slug) }]),
  );
}
