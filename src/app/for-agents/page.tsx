import type { Viewport } from "next";
import { KnowledgeHeader } from "@/components/knowledge/KnowledgeHeader";
import { KnowledgeSectionView } from "@/components/knowledge/KnowledgeSectionView";
import { KnowledgeShell } from "@/components/knowledge/KnowledgeShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildKnowledge, knowledgeCopy } from "@/data/knowledge";
import { knowledgePath, llmsFullTextPath } from "@/data/routes";
import { knowledgeStructuredData } from "@/data/structured-data";
import { loadPostMetas } from "@/util/blog";
import { pageMetadata } from "@/util/page-metadata";

export const metadata = pageMetadata({
  title: knowledgeCopy.metaTitle,
  description: knowledgeCopy.metaDescription,
  path: knowledgePath,
  markdownPath: llmsFullTextPath,
});

export const viewport: Viewport = {
  themeColor: "#f2f2f2",
  colorScheme: "light",
};

export default async function ForAgentsPage() {
  const sections = buildKnowledge(await loadPostMetas());
  return (
    <>
      <JsonLd data={knowledgeStructuredData} />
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
