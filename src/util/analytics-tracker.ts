import {
  ANALYTICS_EVENT_ATTRIBUTE,
  ANALYTICS_PROP_PREFIX,
  analytics,
  analyticsEndpoint,
} from "@/data/analytics";

type Tracker = typeof import("@plausible-analytics/tracker");

let tracker: Promise<Tracker> | null = null;

export function loadTracker() {
  tracker ??= import("@plausible-analytics/tracker").then((module) => {
    module.init({
      domain: analytics.domain,
      endpoint: analyticsEndpoint,
      outboundLinks: true,
      fileDownloads: true,
      logging: false,
    });
    return module;
  });
  return tracker;
}

function clickProps(element: Element) {
  const props: Record<string, string> = {};
  for (const { name, value } of element.attributes)
    if (name.startsWith(ANALYTICS_PROP_PREFIX))
      props[name.slice(ANALYTICS_PROP_PREFIX.length)] = value;
  return props;
}

export function trackTaggedClick(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const element = event.target.closest(`[${ANALYTICS_EVENT_ATTRIBUTE}]`);
  const name = element?.getAttribute(ANALYTICS_EVENT_ATTRIBUTE);
  if (!element || !name) return;
  const props = clickProps(element);
  loadTracker().then(({ track }) => track(name, { props }));
}
