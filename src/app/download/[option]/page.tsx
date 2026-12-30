import type { Metadata } from "next";
import {
  DOWNLOAD_OPTION_IDS,
  downloadOption,
  isDownloadOptionId,
} from "@/data/download-options";
import { downloadOptionPath } from "@/data/routes";
import { pageMetadata } from "@/util/page-metadata";

type OptionPageProps = { params: Promise<{ option: string }> };

export const dynamicParams = false;

export const generateStaticParams = () =>
  DOWNLOAD_OPTION_IDS.map((option) => ({ option }));

export async function generateMetadata({
  params,
}: OptionPageProps): Promise<Metadata> {
  const { option: id } = await params;
  if (!isDownloadOptionId(id)) return {};
  const { name, summary } = downloadOption(id);
  return pageMetadata({
    title: `Download CrownOS for ${name}`,
    description: summary,
    path: downloadOptionPath(id),
  });
}

export default function OptionPage() {
  return null;
}
