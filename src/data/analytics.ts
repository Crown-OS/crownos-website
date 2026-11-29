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

export const downloadIsoClick = (placement: string) =>
  trackedClick(analytics.goals.downloadIso, { placement });
