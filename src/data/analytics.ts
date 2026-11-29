import { type Mirror, primaryMirror } from "./download";

export const analytics = {
  domain: "crownos.org",
  proxyPrefix: "/a",
  dashboardUrl: "https://analytics.crownos.org",
  goals: { downloadIso: "Download ISO" },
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

export type DownloadPlacement = "hero" | "footer" | "download-page" | "mirrors";

export const downloadIsoClick = (
  placement: DownloadPlacement,
  mirror: Pick<Mirror, "name"> = primaryMirror,
) =>
  trackedClick(analytics.goals.downloadIso, { placement, mirror: mirror.name });
