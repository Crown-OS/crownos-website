import type { Metadata } from "next";
import { IntroLoader } from "@/components/intro/IntroLoader";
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
import { homeStructuredData } from "@/data/structured-data";
import { alternateLinks } from "@/util/page-metadata";

export const metadata: Metadata = { alternates: alternateLinks("/") };

export default function Home() {
  return (
    <>
      <JsonLd data={homeStructuredData} />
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
