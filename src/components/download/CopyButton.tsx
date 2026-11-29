"use client";

import { useEffect, useState } from "react";

const RESET_AFTER_MS = 1600;

type CopyStatus = "idle" | "copied" | "failed";

const ICONS: Record<CopyStatus, string> = {
  idle: "M9 9V5.5A1.5 1.5 0 0 1 10.5 4h8A1.5 1.5 0 0 1 20 5.5v8a1.5 1.5 0 0 1-1.5 1.5H15M5.5 9h8A1.5 1.5 0 0 1 15 10.5v8a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 4 18.5v-8A1.5 1.5 0 0 1 5.5 9Z",
  copied: "m5 12.5 4.5 4.5L19 7.5",
  failed: "m7 7 10 10M17 7 7 17",
};

const ANNOUNCEMENTS: Record<CopyStatus, string> = {
  idle: "",
  copied: "Copied",
  failed: "Copy failed. Select the text and copy it yourself.",
};

const writeToClipboard = (text: string) =>
  Promise.resolve().then(() => navigator.clipboard.writeText(text));

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<CopyStatus>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), RESET_AFTER_MS);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = () =>
    writeToClipboard(text).then(
      () => setStatus("copied"),
      () => setStatus("failed"),
    );

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      title={status === "failed" ? ANNOUNCEMENTS.failed : undefined}
      className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-white/55 transition-colors duration-200 hover:bg-white/8 hover:text-white"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[18px]"
      >
        <path d={ICONS[status]} />
      </svg>
      <output className="sr-only">{ANNOUNCEMENTS[status]}</output>
    </button>
  );
}
