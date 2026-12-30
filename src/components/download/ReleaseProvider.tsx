"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { fetchLatestRelease } from "@/util/latest-release";
import type { ReleaseSources } from "@/util/platform-release";
import {
  loadCatalog,
  reconcileCatalog,
} from "@/util/release-catalog/load-catalog";

type Releases = ReleaseSources & { isChecking: boolean; retry: () => void };

const ReleaseContext = createContext<Releases | null>(null);

export function ReleaseProvider({
  initial,
  children,
}: {
  initial: ReleaseSources;
  children: ReactNode;
}) {
  const [sources, setSources] = useState(initial);
  const [isChecking, setIsChecking] = useState(true);
  const [attempt, setAttempt] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new attempt repeats the check
  useEffect(() => {
    let isCurrent = true;
    const apply = (update: (known: ReleaseSources) => ReleaseSources) => {
      if (isCurrent) setSources(update);
    };
    fetchLatestRelease("no-cache").then((latest) => {
      if (latest) apply((known) => ({ ...known, latest }));
    });
    loadCatalog("no-cache").then((fresh) => {
      apply((known) => ({ ...known, ...reconcileCatalog(known, fresh) }));
      if (isCurrent) setIsChecking(false);
    });
    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  const retry = () => {
    setIsChecking(true);
    setAttempt((count) => count + 1);
  };

  return (
    <ReleaseContext value={{ ...sources, isChecking, retry }}>
      {children}
    </ReleaseContext>
  );
}

export function useReleases() {
  const releases = useContext(ReleaseContext);
  if (!releases) throw new Error("useReleases needs a ReleaseProvider");
  return releases;
}
