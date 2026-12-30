import { releaseCatalog } from "@/data/download";
import { parseCatalog } from "./parse-catalog";
import type { Catalog, CatalogProblem, CatalogState } from "./types";
import {
  isPublicKeyHex,
  isSignedBy,
  UnsupportedCryptoError,
} from "./verify-signature";

const FETCH_TIMEOUT_MS = 8000;
const NOT_FOUND = 404;

export type CatalogSource = {
  publicKey: string;
  catalogUrl: string;
  signatureUrl: string;
  fetch: (url: string, init: RequestInit) => Promise<Response>;
};

const failed = (problem: CatalogProblem): CatalogState => ({
  catalog: null,
  problem,
});

export function configuredPublicKey(
  value = process.env.NEXT_PUBLIC_CROWNOS_CATALOG_PUBLIC_KEY,
) {
  const key = value?.trim() ?? "";
  if (key && !isPublicKeyHex(key))
    throw new Error(
      "NEXT_PUBLIC_CROWNOS_CATALOG_PUBLIC_KEY must be 64 hex characters",
    );
  return key;
}

const defaultSource = (): CatalogSource => ({
  publicKey: configuredPublicKey(),
  catalogUrl: releaseCatalog.json,
  signatureUrl: releaseCatalog.signature,
  fetch: (url, init) => fetch(url, init),
});

function parseSignedCatalog(bytes: ArrayBuffer): Catalog | null {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return parseCatalog(JSON.parse(text));
  } catch {
    return null;
  }
}

async function verifyCatalog(
  publicKey: string,
  bytes: ArrayBuffer,
  signature: string,
): Promise<CatalogState> {
  try {
    if (!(await isSignedBy(publicKey, signature, bytes)))
      return failed("untrusted");
  } catch (error) {
    return failed(
      error instanceof UnsupportedCryptoError ? "unsupported" : "untrusted",
    );
  }
  const catalog = parseSignedCatalog(bytes);
  return catalog ? { catalog, problem: null } : failed("malformed");
}

export async function loadCatalog(
  cache?: RequestCache,
  source: CatalogSource = defaultSource(),
): Promise<CatalogState> {
  if (!source.publicKey) return failed("unconfigured");
  const init = { cache, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) };
  try {
    const [catalog, signature] = await Promise.all([
      source.fetch(source.catalogUrl, init),
      source.fetch(source.signatureUrl, init).catch(() => null),
    ]);
    if (catalog.status === NOT_FOUND) return failed("unpublished");
    if (!catalog.ok) return failed("unreachable");
    if (!signature) return failed("unreachable");
    if (signature.status === NOT_FOUND) return failed("untrusted");
    if (!signature.ok) return failed("unreachable");
    return await verifyCatalog(
      source.publicKey,
      await catalog.arrayBuffer(),
      await signature.text(),
    );
  } catch {
    return failed("unreachable");
  }
}

export function reconcileCatalog(
  known: CatalogState,
  fresh: CatalogState,
): CatalogState {
  if (!known.catalog) {
    const isStillUnpublished =
      known.problem === "unpublished" && fresh.problem === "unreachable";
    return isStillUnpublished ? known : fresh;
  }
  if (!fresh.catalog) return { catalog: known.catalog, problem: fresh.problem };
  return fresh.catalog.sequence >= known.catalog.sequence
    ? fresh
    : { catalog: known.catalog, problem: null };
}
