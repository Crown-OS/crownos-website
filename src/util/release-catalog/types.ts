import type {
  Architecture,
  HostId,
  PlatformId,
  SupportStatus,
} from "@/data/platforms";

export type CatalogArtifact = {
  url: string;
  mirrors: readonly string[];
  size: number;
  sha256: string;
  signature: string;
};

export type CatalogPayloadFile = { path: string; sha256: string; size: number };

export type CatalogEntry = {
  host: HostId;
  architecture: Architecture;
  platform: PlatformId;
  models: readonly string[];
  status: SupportStatus;
  version: string;
  minimumAssistant: string;
  handoffVersion: number;
  limitations: readonly string[];
  guide: string | null;
  assistant: CatalogArtifact | null;
  image: CatalogArtifact | null;
  payload: readonly CatalogPayloadFile[];
};

export type Catalog = { sequence: number; entries: readonly CatalogEntry[] };

export type CatalogProblem =
  | "unconfigured"
  | "unpublished"
  | "unreachable"
  | "unsupported"
  | "untrusted"
  | "malformed";

export type CatalogState = {
  catalog: Catalog | null;
  problem: CatalogProblem | null;
};
