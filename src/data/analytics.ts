import { type Mirror, primaryMirror } from "./download";
import type { InstallMethod } from "./download-guides";

export const analytics = {
  domain: "crownos.org",
  proxyPrefix: "/a",
  dashboardUrl: "https://analytics.crownos.org",
  goals: {
    downloadIso: "Download ISO",
    downloadAssistant: "Download Migration Assistant",
  },
} as const;

export const analyticsEndpoint = `${analytics.proxyPrefix}/event`;

export const ANALYTICS_EVENT_ATTRIBUTE = "data-analytics-event";
export const ANALYTICS_PROP_PREFIX = "data-analytics-prop-";

export const trackedClick = (
  event: string,
  props: Record<string, string> = {},
) => ({
  [ANALYTICS_EVENT_ATTRIBUTE]: event,
  ...Object.fromEntries(
    Object.entries(props).map(([key, value]) => [
      `${ANALYTICS_PROP_PREFIX}${key}`,
      value,
    ]),
  ),
});

export type DownloadPlacement = "hero" | "download-page" | "mirrors";

export const downloadIsoClick = (
  placement: DownloadPlacement,
  mirror: Pick<Mirror, "name"> = primaryMirror,
) =>
  trackedClick(analytics.goals.downloadIso, { placement, mirror: mirror.name });

const downloadGoals: Record<InstallMethod, string> = {
  assistant: analytics.goals.downloadAssistant,
  image: analytics.goals.downloadIso,
};

export const downloadClick = (
  method: InstallMethod,
  {
    placement,
    platform,
    mirror,
  }: { placement: DownloadPlacement; platform: string; mirror: string },
) => trackedClick(downloadGoals[method], { placement, mirror, platform });
