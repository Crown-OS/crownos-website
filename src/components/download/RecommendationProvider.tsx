"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  type Recommendation,
  readDeviceSignals,
  recommendOption,
} from "@/util/detect-device";

type Detection = {
  isSettled: boolean;
  recommendation: Recommendation | null;
};

const PENDING: Detection = { isSettled: false, recommendation: null };

const DetectionContext = createContext<Detection>(PENDING);

export function RecommendationProvider({ children }: { children: ReactNode }) {
  const [detection, setDetection] = useState(PENDING);

  useEffect(() => {
    let isCurrent = true;
    readDeviceSignals().then((signals) => {
      if (isCurrent)
        setDetection({
          isSettled: true,
          recommendation: recommendOption(signals),
        });
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  return <DetectionContext value={detection}>{children}</DetectionContext>;
}

export const useDetection = () => useContext(DetectionContext);
