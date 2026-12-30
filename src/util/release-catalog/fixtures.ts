const HEX_RADIX = 16;

const toHex = (bytes: ArrayBuffer) =>
  Array.from(new Uint8Array(bytes), (byte) =>
    byte.toString(HEX_RADIX).padStart(2, "0"),
  ).join("");

export const artifactFixture = (name: string, mirrors: string[] = []) => ({
  url: `https://download.crownos.org/${name}`,
  mirrors,
  size: 42_000_000,
  sha256: "ab".repeat(32),
  signature: `https://download.crownos.org/${name}.sig`,
});

export const entryFixture = (overrides: Record<string, unknown> = {}) => ({
  host: "windows",
  architecture: "x86_64",
  platform: "x86_64",
  models: [],
  status: "stable",
  version: "1.2.3",
  minimum_assistant: "0.1.0",
  handoff_version: 2,
  limitations: [],
  guide: "https://crownos.org/download/windows-x86",
  assistant: artifactFixture("assistant-x64.exe"),
  image: artifactFixture("crownos-1.2.3-x86_64.iso"),
  payload: [{ path: "boot/vmlinuz", sha256: "cd".repeat(32), size: 12 }],
  ...overrides,
});

export const developmentFixture = (overrides: Record<string, unknown> = {}) =>
  entryFixture({
    status: "development",
    assistant: null,
    image: null,
    payload: [],
    ...overrides,
  });

export const catalogFixture = (
  entries: unknown[] = [entryFixture()],
  sequence = 1,
) => ({ schema_version: 1, sequence, entries });

export async function createSigner() {
  const { privateKey, publicKey } = (await crypto.subtle.generateKey(
    "Ed25519",
    true,
    ["sign", "verify"],
  )) as CryptoKeyPair;
  return {
    publicKey: toHex(await crypto.subtle.exportKey("raw", publicKey)),
    sign: async (text: string) =>
      toHex(
        await crypto.subtle.sign(
          "Ed25519",
          privateKey,
          new TextEncoder().encode(text),
        ),
      ),
  };
}
