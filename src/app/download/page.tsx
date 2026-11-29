import { DownloadHero } from "@/components/download/DownloadHero";
import { GuideSection } from "@/components/download/GuideSection";
import { LatestReleaseProvider } from "@/components/download/LatestReleaseProvider";
import { MirrorSection } from "@/components/download/MirrorSection";
import { Footer } from "@/components/site/Footer";
import { downloadCopy, installSteps, verifySteps } from "@/data/download";
import { downloadPath } from "@/data/routes";
import { fetchLatestRelease } from "@/util/latest-release";
import { pageMetadata } from "@/util/page-metadata";

export const metadata = pageMetadata({
  title: downloadCopy.metaTitle,
  description: downloadCopy.metaDescription,
  path: downloadPath,
});

export default async function DownloadPage() {
  const release = await fetchLatestRelease();
  const { verifyTitle, verifySummary, installTitle, installSummary } =
    downloadCopy;
  return (
    <>
      <main className="font-inter">
        <LatestReleaseProvider initial={release}>
          <DownloadHero />
          <MirrorSection />
          <GuideSection
            id="verify-title"
            title={verifyTitle}
            summary={verifySummary}
            steps={verifySteps}
          />
          <GuideSection
            id="install-title"
            title={installTitle}
            summary={installSummary}
            steps={installSteps}
          />
        </LatestReleaseProvider>
      </main>
      <Footer />
    </>
  );
}
