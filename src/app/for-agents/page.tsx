import type { Viewport } from "next";
import { KnowledgeHeader } from "@/components/knowledge/KnowledgeHeader";
import { KnowledgeSectionView } from "@/components/knowledge/KnowledgeSectionView";
import { KnowledgeShell } from "@/components/knowledge/KnowledgeShell";
import { PageCurl } from "@/components/peel/PageCurl";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildKnowledge,
  knowledgeCopy,
  knowledgePath,
  llmsTextPath,
} from "@/data/knowledge";
import { pageCurlCopy } from "@/data/page-curl";
import { knowledgeStructuredData } from "@/data/structured-data";
import { loadPostMetas } from "@/util/blog";
import { pageMetadata } from "@/util/page-metadata";

const baseMetadata = pageMetadata({
  title: knowledgeCopy.metaTitle,
  description: knowledgeCopy.metaDescription,
  path: knowledgePath,
});

export const metadata = {
  ...baseMetadata,
  alternates: {
    ...baseMetadata.alternates,
    types: { "text/plain": llmsTextPath },
  },
};

export const viewport: Viewport = {
  themeColor: "#f2f2f2",
  colorScheme: "light",
};

const { toHumans } = pageCurlCopy;

export default async function ForAgentsPage() {
  const sections = buildKnowledge(await loadPostMetas());
  return (
    <>
      <JsonLd data={knowledgeStructuredData} />
      <PageCurl
        href={toHumans.href}
        action={toHumans.action}
        label={toHumans.label}
        tone="light"
        underlay={<div className="size-full bg-black" />}
      />
      <main className="knowledge-page">
        <KnowledgeShell sections={sections}>
          <KnowledgeHeader />
          {sections.map((section) => (
            <KnowledgeSectionView key={section.id} section={section} />
          ))}
          <p className="border-paper-line border-t py-14 text-sm leading-relaxed text-paper-muted">
            {knowledgeCopy.colophon}
          </p>
        </KnowledgeShell>
      </main>
    </>
  );
}
