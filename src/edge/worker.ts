import { analytics } from "../data/analytics";

type ServiceBinding = { fetch(request: Request): Promise<Response> };
type Env = { ANALYTICS: ServiceBinding };
type Geo = {
  country?: string;
  regionCode?: string;
  region?: string;
  city?: string;
};

const EVENT_PATH = `${analytics.proxyPrefix}/event`;
const UPSTREAM_EVENT_PATH = "/api/event";

const GEO_HEADERS = {
  "x-analytics-country": (geo: Geo) => geo.country,
  "x-analytics-region": (geo: Geo) => geo.regionCode,
  "x-analytics-region-name": (geo: Geo) => geo.region,
  "x-analytics-city": (geo: Geo) => geo.city,
} as const;

function forwardEvent(request: Request, env: Env) {
  const url = new URL(request.url);
  url.pathname = UPSTREAM_EVENT_PATH;
  const headers = new Headers(request.headers);
  const geo = ((request as Request & { cf?: Geo }).cf ?? {}) as Geo;
  for (const [name, read] of Object.entries(GEO_HEADERS)) {
    const value = read(geo);
    if (value) headers.set(name, encodeURIComponent(value));
  }
  return env.ANALYTICS.fetch(
    new Request(url, { method: "POST", headers, body: request.body }),
  );
}

export default {
  fetch(request: Request, env: Env) {
    const { pathname } = new URL(request.url);
    if (pathname === EVENT_PATH && request.method === "POST")
      return forwardEvent(request, env);
    return new Response("Not found", { status: 404 });
  },
};
