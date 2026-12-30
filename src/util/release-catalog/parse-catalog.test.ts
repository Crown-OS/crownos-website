import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  artifactFixture,
  catalogFixture,
  developmentFixture,
  entryFixture,
} from "./fixtures";
import { CatalogFormatError, parseCatalog } from "./parse-catalog";

const accepts = (...entries: unknown[]) =>
  parseCatalog(catalogFixture(entries)).entries;

const rejects = (entry: unknown, message: RegExp) =>
  assert.throws(
    () => parseCatalog(catalogFixture([entry])),
    (error) =>
      error instanceof CatalogFormatError && message.test(error.message),
  );

const appleSilicon = {
  host: "macos",
  architecture: "aarch64",
  platform: "apple-silicon",
  models: ["MacBookAir10,1"],
};

describe("parseCatalog", () => {
  test("reads a complete entry", () => {
    const [entry] = accepts(entryFixture());
    assert.equal(entry.version, "1.2.3");
    assert.equal(entry.minimumAssistant, "0.1.0");
    assert.equal(entry.image?.size, 42_000_000);
  });

  test("accepts Snapdragon entries from Windows and Linux", () => {
    const snapdragon = {
      architecture: "aarch64",
      platform: "snapdragon",
      models: ["ThinkPad T14s Gen 6"],
    };
    const entries = accepts(
      entryFixture({ ...snapdragon, host: "windows" }),
      entryFixture({ ...snapdragon, host: "linux" }),
    );
    assert.equal(entries.length, 2);
  });

  test("accepts development entries without models or artifacts", () => {
    const [entry] = accepts(
      developmentFixture({ ...appleSilicon, models: [] }),
    );
    assert.equal(entry.status, "development");
  });

  test("rejects artifacts on development entries", () => {
    rejects(entryFixture({ status: "development" }), /in development/);
  });

  test("requires exact models outside standard x86-64", () => {
    rejects(entryFixture({ ...appleSilicon, models: [] }), /exact models/);
    rejects(entryFixture({ ...appleSilicon, models: ["Mac*"] }), /exact model/);
  });

  test("rejects a host or architecture that the platform doesn't have", () => {
    rejects(entryFixture({ host: "macos" }), /host/);
    rejects(entryFixture({ architecture: "aarch64" }), /architecture/);
  });

  test("allows only HTTPS URLs without credentials", () => {
    for (const url of [
      "http://download.crownos.org/a.exe",
      "javascript:alert(1)",
      "https://user:secret@download.crownos.org/a.exe",
      "/a.exe",
    ]) {
      const assistant = { ...artifactFixture("a.exe"), url };
      rejects(entryFixture({ assistant }), /assistant\.url/);
      rejects(entryFixture({ guide: url }), /guide/);
      rejects(
        entryFixture({ image: artifactFixture("a.iso", [url]) }),
        /mirrors\[0\]/,
      );
    }
  });

  test("rejects bad digests, sizes and payload paths", () => {
    const image = artifactFixture("a.iso");
    rejects(entryFixture({ image: { ...image, sha256: "AB" } }), /sha256/);
    rejects(entryFixture({ image: { ...image, size: 0 } }), /size/);
    for (const path of ["/etc/passwd", "../a", "a/../b", "a\\b", "a//b"])
      rejects(
        entryFixture({ payload: [{ path, sha256: "ab".repeat(32), size: 1 }] }),
        /relative path/,
      );
  });

  test("rejects two entries for the same target", () => {
    assert.throws(() => accepts(entryFixture(), entryFixture()), /distinct/);
  });

  test("rejects other schema versions", () => {
    assert.throws(
      () => parseCatalog({ ...catalogFixture(), schema_version: 2 }),
      /schema_version/,
    );
  });
});
