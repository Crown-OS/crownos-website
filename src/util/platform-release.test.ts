import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { latestRelease } from "@/data/download";
import {
  INSTALL_METHODS,
  installGuide,
  recoveryGuide,
} from "@/data/download-guides";
import { downloadOption, downloadOptions } from "@/data/download-options";
import { platformTraits } from "@/data/platforms";
import {
  modelChoices,
  optionStatus,
  type ReleaseSources,
  releasesFor,
} from "./platform-release";
import {
  artifactFixture,
  catalogFixture,
  developmentFixture,
  entryFixture,
} from "./release-catalog/fixtures";
import { parseCatalog } from "./release-catalog/parse-catalog";
import { verificationSteps } from "./verification-steps";

const latest = {
  name: "crownos-2026.12.09-x86_64.iso",
  size: 4_847_568_896,
  sha256: "ef".repeat(32),
  published: null,
};

const withoutCatalog = (
  problem: ReleaseSources["problem"],
): ReleaseSources => ({ catalog: null, problem, latest });

const withCatalog = (...entries: unknown[]): ReleaseSources => ({
  catalog: parseCatalog(catalogFixture(entries)),
  problem: null,
  latest,
});

const snapdragon = (model: string, status = "preview") =>
  entryFixture({
    architecture: "aarch64",
    platform: "snapdragon",
    models: [model],
    status,
  });

describe("releasesFor", () => {
  test("offers the latest ISO on x86-64 when there is no catalog", () => {
    for (const problem of [
      "unpublished",
      "untrusted",
      "unreachable",
    ] as const) {
      const [release] = releasesFor(
        downloadOption("linux-x86"),
        "linux",
        withoutCatalog(problem),
      );
      assert.equal(release.image?.url, latestRelease.iso);
      assert.equal(release.image?.sha256, latest.sha256);
      assert.equal(release.assistant, null);
      assert.equal(release.status, "preview");
    }
  });

  test("offers nothing on other platforms without a trusted catalog", () => {
    for (const option of downloadOptions) {
      if (option.platform === "x86_64") continue;
      for (const [problem, status] of [
        ["unpublished", "development"],
        ["untrusted", "unknown"],
        ["unreachable", "unknown"],
      ] as const) {
        const releases = releasesFor(
          option,
          option.hosts[0],
          withoutCatalog(problem),
        );
        assert.deepEqual(
          releases.map(({ assistant, image }) => [assistant, image]),
          [[null, null]],
        );
        assert.equal(releases[0].status, status);
      }
    }
  });

  test("uses the catalog for the matching host and platform", () => {
    const sources = withCatalog(
      entryFixture(),
      entryFixture({
        host: "linux",
        assistant: artifactFixture("assistant-linux"),
      }),
    );
    const [release] = releasesFor(
      downloadOption("linux-x86"),
      "linux",
      sources,
    );
    assert.equal(release.assistant?.fileName, "assistant-linux");
    assert.equal(release.version, "1.2.3");
  });

  test("trusts a catalog that marks x86-64 as in development", () => {
    const [release] = releasesFor(
      downloadOption("windows-x86"),
      "windows",
      withCatalog(developmentFixture()),
    );
    assert.equal(release.image, null);
  });

  test("lists the most mature model first and keeps the others", () => {
    const sources = withCatalog(
      snapdragon("Laptop A"),
      snapdragon("Laptop B", "stable"),
    );
    const option = downloadOption("snapdragon");
    assert.deepEqual(
      releasesFor(option, "windows", sources).map(({ models }) => models),
      [["Laptop B"], ["Laptop A"]],
    );
    assert.equal(optionStatus(option, sources), "stable");
    assert.equal(
      releasesFor(option, "linux", sources)[0].status,
      "development",
    );
  });

  test("keeps each model with its own release", () => {
    const releases = releasesFor(
      downloadOption("snapdragon"),
      "windows",
      withCatalog(snapdragon("Laptop A"), snapdragon("Laptop B", "stable")),
    );
    const choices = modelChoices(releases);
    assert.equal(new Set(choices.map(({ key }) => key)).size, 2);
    assert.ok(
      choices.every(({ model, release }) =>
        release.models.includes(`${model}`),
      ),
    );
  });

  test("names mirrors after their host", () => {
    const image = artifactFixture("a.iso", [
      "https://downloads.sourceforge.net/project/crownos/a.iso",
      "https://mirror.example/a.iso",
    ]);
    const [release] = releasesFor(
      downloadOption("windows-x86"),
      "windows",
      withCatalog(entryFixture({ image })),
    );
    assert.deepEqual(
      release.image?.mirrors.map(({ name }) => name),
      ["Cloudflare", "SourceForge", "mirror.example"],
    );
  });
});

describe("guides", () => {
  test("uses the downloaded names in hash and signature commands", () => {
    const image = {
      ...artifactFixture("CrownOS%20preview.iso"),
      signature: "https://download.crownos.org/preview.asc",
    };
    const [release] = releasesFor(
      downloadOption("windows-x86"),
      "windows",
      withCatalog(entryFixture({ image, assistant: null })),
    );
    const steps = verificationSteps(release, "windows");
    assert.equal(
      steps[0].command,
      'Get-FileHash "CrownOS preview.iso" -Algorithm SHA256',
    );
    assert.equal(
      steps.at(-1)?.command,
      'gpg --verify preview.asc "CrownOS preview.iso"',
    );
  });

  test("links to the checksum when the ISO metadata is unavailable", () => {
    const [release] = releasesFor(downloadOption("windows-x86"), "windows", {
      ...withoutCatalog("unpublished"),
      latest: null,
    });
    assert.equal(
      verificationSteps(release, "windows")[0].links?.[0].href,
      latestRelease.checksum,
    );
  });

  test("cover every option, host and method", () => {
    for (const option of downloadOptions) {
      assert.deepEqual(
        option.hosts,
        platformTraits[option.platform].hosts.filter((host) =>
          option.hosts.includes(host),
        ),
      );
      for (const host of option.hosts) {
        const guide = installGuide(option, host);
        for (const method of INSTALL_METHODS)
          assert.ok(guide[method].length > 0, `${option.id} ${method}`);
        assert.ok(recoveryGuide(option, host, INSTALL_METHODS).length >= 3);
      }
    }
  });

  test("don't mention the assistant when only the image is out", () => {
    const steps = recoveryGuide(downloadOption("windows-x86"), "windows", [
      "image",
    ]);
    assert.ok(steps.every(({ body }) => !/assistant/i.test(body)));
  });

  test("never put an unsafe file name into a command", () => {
    const image = {
      ...artifactFixture("a.iso"),
      url: "https://download.crownos.org/$(reboot);a.iso",
    };
    const [release] = releasesFor(
      downloadOption("linux-x86"),
      "linux",
      withCatalog(entryFixture({ host: "linux", image })),
    );
    const commands = verificationSteps(release, "linux").map(
      ({ command }) => command ?? "",
    );
    assert.ok(commands.length > 0);
    assert.ok(commands.every((command) => !command.includes("reboot")));
  });
});
