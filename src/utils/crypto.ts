/**
 * Payload Encryption Utilities — AES-256-GCM
 *
 * Client side: Web Crypto API (SubtleCrypto), zero dependencies.
 * Server side: Node.js built-in `crypto` module (see server-crypto.ts).
 *
 * Wire format (base64url-encoded JSON string):
 *   { iv: "<12-byte base64url>", ciphertext: "<base64url>", tag: "<16-byte base64url>" }
 *
 * The symmetric key is derived from the environment variable NEXT_PUBLIC_PAYLOAD_ENCRYPTION_KEY
 * (a 64-char hex string → 32 raw bytes). Both sides must share the same key.
 */

const KEY_HEX = process.env.NEXT_PUBLIC_PAYLOAD_ENCRYPTION_KEY ?? '';

/** Convert a hex string to a Uint8Array. */
function hexToBytes(hex: string): Uint8Array {
  if (hex.length % 2 !== 0) throw new Error('Invalid hex string');
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

/** Import raw key bytes into a CryptoKey for AES-GCM. */
async function importKey(raw: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', raw.slice(), { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt',
  ]);
}

/** Encode a Uint8Array to a URL-safe base64 string (no padding). */
function toBase64url(bytes: Uint8Array): string {
  const bin = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

/** Decode a URL-safe base64 string back to a Uint8Array. */
function fromBase64url(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(padded);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

/** Encrypted wire format. */
export interface EncryptedPayload {
  iv: string;
  ciphertext: string;
  tag: string;
}

/**
 * Encrypt an arbitrary object using AES-256-GCM.
 * Returns a base64url-encoded JSON string that is safe to embed in any HTTP body.
 */
export async function encryptPayload(data: unknown): Promise<string> {
  if (!KEY_HEX) throw new Error('NEXT_PUBLIC_PAYLOAD_ENCRYPTION_KEY is not set');

  const keyBytes = hexToBytes(KEY_HEX);
  const key = await importKey(keyBytes);

  // Random 12-byte IV — must never be reused with the same key.
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const plaintext = new TextEncoder().encode(JSON.stringify(data));

  // Web Crypto returns ciphertext + 16-byte GCM tag concatenated.
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);

  const encryptedBytes = new Uint8Array(encrypted);
  const ciphertext = encryptedBytes.slice(0, encryptedBytes.length - 16);
  const tag = encryptedBytes.slice(encryptedBytes.length - 16);

  const payload: EncryptedPayload = {
    iv: toBase64url(iv),
    ciphertext: toBase64url(ciphertext),
    tag: toBase64url(tag),
  };

  return btoa(JSON.stringify(payload));
}

/**
 * Decrypt a base64url-encoded encrypted payload produced by `encryptPayload`.
 * Only used client-side if the server ever sends back an encrypted response.
 */
export async function decryptPayload<T = unknown>(encoded: string): Promise<T> {
  if (!KEY_HEX) throw new Error('NEXT_PUBLIC_PAYLOAD_ENCRYPTION_KEY is not set');

  const keyBytes = hexToBytes(KEY_HEX);
  const key = await importKey(keyBytes);

  const { iv, ciphertext, tag } = JSON.parse(atob(encoded)) as EncryptedPayload;

  const ivBytes = fromBase64url(iv);
  const ciphertextBytes = fromBase64url(ciphertext);
  const tagBytes = fromBase64url(tag);

  // Recombine ciphertext + tag for SubtleCrypto.
  const combined = new Uint8Array(ciphertextBytes.length + tagBytes.length);
  combined.set(ciphertextBytes);
  combined.set(tagBytes, ciphertextBytes.length);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: ivBytes.slice() },
    key,
    combined.slice()
  );

  return JSON.parse(new TextDecoder().decode(decrypted)) as T;
}
