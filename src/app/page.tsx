import type { Metadata } from "next";
import { IntroLoader } from "@/components/intro/IntroLoader";
import { KnowledgeHeader } from "@/components/knowledge/KnowledgeHeader";
import { KnowledgeShell } from "@/components/knowledge/KnowledgeShell";
import { PageCurl } from "@/components/peel/PageCurl";
import { Agent } from "@/components/sections/Agent";
import { Benchmarks } from "@/components/sections/Benchmarks";
import { BlogHighlights } from "@/components/sections/BlogHighlights";
import { CrownLink } from "@/components/sections/CrownLink";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { Platform } from "@/components/sections/Platform";
import { Roadmap } from "@/components/sections/Roadmap";
import { Team } from "@/components/sections/Team";
import { JsonLd } from "@/components/seo/JsonLd";
import { Footer } from "@/components/site/Footer";
import { buildKnowledge, llmsTextPath } from "@/data/knowledge";
import { pageCurlCopy } from "@/data/page-curl";
import { homeStructuredData } from "@/data/structured-data";
import { loadPostMetas } from "@/util/blog";

export const metadata: Metadata = {
  alternates: { canonical: "/", types: { "text/plain": llmsTextPath } },
};

const { toAgents } = pageCurlCopy;

export default async function Home() {
  const knowledgeSections = buildKnowledge(await loadPostMetas());
  return (
    <>
      <JsonLd data={homeStructuredData} />
      <PageCurl
        href={toAgents.href}
        action={toAgents.action}
        label={toAgents.label}
        tone="dark"
        underlay={
          <KnowledgeShell sections={knowledgeSections}>
            <KnowledgeHeader isPreview />
          </KnowledgeShell>
        }
      />
      <main>
        <IntroLoader />
        <Hero />
        <Manifesto />
        <Benchmarks />
        <Agent />
        <Platform />
        <CrownLink />
        <Roadmap />
        <BlogHighlights />
        <Team />
      </main>
      <Footer />
    </>
  );
}
