import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { catalogFixture, createSigner } from "./fixtures";
import {
  type CatalogSource,
  configuredPublicKey,
  loadCatalog,
  reconcileCatalog,
} from "./load-catalog";
import { parseCatalog } from "./parse-catalog";
import type { CatalogState } from "./types";

const signer = await createSigner();
const body = JSON.stringify(catalogFixture());
const signature = await signer.sign(body);

type Served = { catalog?: Response; signature?: Response };

const source = (
  served: Served,
  publicKey = signer.publicKey,
): CatalogSource => ({
  publicKey,
  catalogUrl: "catalog",
  signatureUrl: "signature",
  fetch: async (url) =>
    (url === "catalog" ? served.catalog : served.signature) ??
    new Response("", { status: 404 }),
});

const load = (served: Served, publicKey?: string) =>
  loadCatalog(undefined, source(served, publicKey));

describe("loadCatalog", () => {
  test("reports an unpublished catalog even if its signature request fails", async () => {
    const state = await loadCatalog(undefined, {
      ...source({}),
      fetch: async (url) => {
        if (url === "signature") throw new Error("offline");
        return new Response("", { status: 404 });
      },
    });
    assert.equal(state.problem, "unpublished");
  });

  test("accepts a catalog with a valid signature", async () => {
    const { catalog, problem } = await load({
      catalog: new Response(body),
      signature: new Response(`${signature}\n`),
    });
    assert.equal(problem, null);
    assert.equal(catalog?.entries.length, 1);
  });

  test("hides a catalog that was changed after signing", async () => {
    const state = await load({
      catalog: new Response(body.replace("1.2.3", "1.2.4")),
      signature: new Response(signature),
    });
    assert.deepEqual(state, { catalog: null, problem: "untrusted" });
  });

  test("hides a catalog signed by another key", async () => {
    const other = await createSigner();
    const { problem } = await load(
      { catalog: new Response(body), signature: new Response(signature) },
      other.publicKey,
    );
    assert.equal(problem, "untrusted");
  });

  test("hides a catalog with a missing or garbled signature", async () => {
    const missing = await load({ catalog: new Response(body) });
    assert.equal(missing.problem, "untrusted");
    const garbled = await load({
      catalog: new Response(body),
      signature: new Response("not hex"),
    });
    assert.equal(garbled.problem, "untrusted");
  });

  test("reports a signed catalog that breaks the schema", async () => {
    const broken = JSON.stringify({ ...catalogFixture(), sequence: 0 });
    const { problem } = await load({
      catalog: new Response(broken),
      signature: new Response(await signer.sign(broken)),
    });
    assert.equal(problem, "malformed");
  });

  test("tells missing, failing and unconfigured catalogs apart", async () => {
    assert.equal((await load({})).problem, "unpublished");
    const failing = { catalog: new Response("", { status: 503 }) };
    assert.equal((await load(failing)).problem, "unreachable");
    assert.equal((await load({}, "")).problem, "unconfigured");
    const offline = await loadCatalog(undefined, {
      ...source({}),
      fetch: () => Promise.reject(new TypeError("offline")),
    });
    assert.equal(offline.problem, "unreachable");
  });
});

describe("configuredPublicKey", () => {
  test("accepts no key or 64 hex characters", () => {
    assert.equal(configuredPublicKey(""), "");
    assert.equal(configuredPublicKey(signer.publicKey), signer.publicKey);
    assert.throws(() => configuredPublicKey("abc"), /64 hex/);
  });
});

describe("reconcileCatalog", () => {
  const verified = (sequence: number): CatalogState => ({
    catalog: parseCatalog(catalogFixture([], sequence)),
    problem: null,
  });
  const failed = (problem: CatalogState["problem"]): CatalogState => ({
    catalog: null,
    problem,
  });

  test("never goes back to an older sequence", () => {
    const sequenceOf = (state: CatalogState) => state.catalog?.sequence;
    assert.equal(sequenceOf(reconcileCatalog(verified(4), verified(3))), 4);
    assert.equal(sequenceOf(reconcileCatalog(verified(4), verified(5))), 5);
  });

  test("keeps the verified catalog when a refresh fails", () => {
    const state = reconcileCatalog(verified(4), failed("untrusted"));
    assert.equal(state.catalog?.sequence, 4);
    assert.equal(state.problem, "untrusted");
  });

  test("doesn't call an unpublished catalog a network problem", () => {
    const state = reconcileCatalog(
      failed("unpublished"),
      failed("unreachable"),
    );
    assert.equal(state.problem, "unpublished");
  });
});
