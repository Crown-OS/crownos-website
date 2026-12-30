"use client";

import {
  type CatalogNotice,
  catalogNotices,
  checkingCatalogNotice,
  savedCatalogNotice,
  verifiedCatalogNote,
} from "@/data/download-copy";
import type { CatalogState } from "@/util/release-catalog/types";
import { useReleases } from "./ReleaseProvider";

const TONE_CLASSES: Record<CatalogNotice["tone"], string> = {
  calm: "text-white/55",
  warning: "text-white/85",
};

function noticeFor({ catalog, problem }: CatalogState, isChecking: boolean) {
  if (!problem) return null;
  if (catalog) return savedCatalogNotice;
  if (isChecking && problem !== "unconfigured") return checkingCatalogNotice;
  return catalogNotices[problem];
}

export function CatalogStatus() {
  const { isChecking, retry, ...state } = useReleases();
  const notice = noticeFor(state, isChecking);
  return (
    <div className="mx-auto mt-5 flex min-h-6 max-w-6xl flex-wrap items-baseline justify-center gap-x-4 gap-y-2 px-gutter text-center text-[0.875rem] leading-6 tracking-[-0.011em]">
      <output
        className={`max-w-[46em] text-pretty ${TONE_CLASSES[notice?.tone ?? "calm"]}`}
      >
        {notice?.text ?? verifiedCatalogNote}
      </output>
      {notice?.canRetry && (
        <button
          type="button"
          onClick={retry}
          disabled={isChecking}
          className="cursor-pointer text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-sweep-sky disabled:cursor-default disabled:text-white/45"
        >
          {isChecking ? "Checking…" : "Try again"}
        </button>
      )}
    </div>
  );
}
