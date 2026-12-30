const ALGORITHM = "Ed25519";
const PUBLIC_KEY_HEX = /^[0-9a-f]{64}$/i;
const SIGNATURE_HEX = /^[0-9a-f]{128}$/i;

export class UnsupportedCryptoError extends Error {}

const hexToBytes = (hex: string) =>
  Uint8Array.from({ length: hex.length / 2 }, (_, index) =>
    Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16),
  );

export const isPublicKeyHex = (value: string) => PUBLIC_KEY_HEX.test(value);

async function importPublicKey(publicKeyHex: string) {
  try {
    return await crypto.subtle.importKey(
      "raw",
      hexToBytes(publicKeyHex),
      ALGORITHM,
      false,
      ["verify"],
    );
  } catch (cause) {
    throw new UnsupportedCryptoError(`${ALGORITHM} is not available`, {
      cause,
    });
  }
}

export async function isSignedBy(
  publicKeyHex: string,
  signatureText: string,
  message: ArrayBuffer,
) {
  const signature = signatureText.trim();
  if (!SIGNATURE_HEX.test(signature)) return false;
  return crypto.subtle.verify(
    ALGORITHM,
    await importPublicKey(publicKeyHex),
    hexToBytes(signature),
    message,
  );
}
