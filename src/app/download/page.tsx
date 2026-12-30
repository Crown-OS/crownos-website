import { downloadCopy } from "@/data/download-copy";
import { downloadPath } from "@/data/routes";
import { pageMetadata } from "@/util/page-metadata";

export const metadata = pageMetadata({
  title: downloadCopy.metaTitle,
  description: downloadCopy.metaDescription,
  path: downloadPath,
});

export default function DownloadPage() {
  return null;
}
