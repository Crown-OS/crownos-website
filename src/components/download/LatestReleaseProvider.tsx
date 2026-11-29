"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { latestRelease } from "@/data/download";
import { fetchLatestRelease, type LatestRelease } from "@/util/latest-release";

const LatestReleaseContext = createContext<LatestRelease | null>(null);

export function LatestReleaseProvider({
  initial,
  children,
}: {
  initial: LatestRelease | null;
  children: ReactNode;
}) {
  const [release, setRelease] = useState(initial);

  useEffect(() => {
    let isCurrent = true;
    fetchLatestRelease("no-cache").then((fresh) => {
      if (isCurrent && fresh) setRelease(fresh);
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <LatestReleaseContext value={release}>{children}</LatestReleaseContext>
  );
}

export const useLatestRelease = () => useContext(LatestReleaseContext);

export const useIsoName = () =>
  useLatestRelease()?.name ?? latestRelease.fileNamePattern;
