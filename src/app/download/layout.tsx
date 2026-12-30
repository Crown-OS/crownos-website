import type { ReactNode } from "react";
import { CatalogStatus } from "@/components/download/CatalogStatus";
import { DownloadHero } from "@/components/download/DownloadHero";
import { OptionDownload } from "@/components/download/OptionDownload";
import { OptionPicker } from "@/components/download/OptionPicker";
import { RecommendationProvider } from "@/components/download/RecommendationProvider";
import { ReleaseProvider } from "@/components/download/ReleaseProvider";
import { Footer } from "@/components/site/Footer";
import { fetchLatestRelease } from "@/util/latest-release";
import { loadCatalog } from "@/util/release-catalog/load-catalog";

export default async function DownloadLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [latest, catalog] = await Promise.all([
    fetchLatestRelease(),
    loadCatalog(),
  ]);
  return (
    <>
      <main className="font-inter">
        <ReleaseProvider initial={{ ...catalog, latest }}>
          <RecommendationProvider>
            <DownloadHero />
            <OptionPicker />
            <CatalogStatus />
            <OptionDownload />
            {children}
          </RecommendationProvider>
        </ReleaseProvider>
      </main>
      <Footer />
    </>
  );
}
