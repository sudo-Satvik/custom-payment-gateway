/**
 * Server-side AES-256-GCM decryption.
 *
 * Uses Node.js built-in `crypto` module only — never imported on the client.
 * Counterpart to src/utils/crypto.ts which handles the browser (Web Crypto API) side.
 *
 * Wire format (base64-encoded JSON):
 *   { iv: "<12-byte base64url>", ciphertext: "<base64url>", tag: "<16-byte base64url>" }
 */

import { createDecipheriv } from 'crypto';
import type { EncryptedPayload } from '@root/utils/crypto';

const KEY_HEX = process.env.PAYLOAD_ENCRYPTION_KEY ?? '';

/** Decode a URL-safe base64 string to a Buffer. */
function fromBase64url(b64: string): Buffer {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(padded, 'base64');
}

/**
 * Decrypt a base64-encoded AES-256-GCM ciphertext produced by the client's
 * `encryptPayload()` helper and return the original parsed object.
 *
 * @throws if the key is missing, the format is malformed, or authentication fails.
 */
export function decryptPayloadServer<T = unknown>(encoded: string): T {
  if (!KEY_HEX) {
    throw new Error('PAYLOAD_ENCRYPTION_KEY environment variable is not set');
  }

  const keyBuffer = Buffer.from(KEY_HEX, 'hex');
  if (keyBuffer.length !== 32) {
    throw new Error('PAYLOAD_ENCRYPTION_KEY must be a 64-character hex string (32 bytes)');
  }

  const { iv, ciphertext, tag } = JSON.parse(
    Buffer.from(encoded, 'base64').toString('utf-8')
  ) as EncryptedPayload;

  const ivBuffer = fromBase64url(iv);
  const ciphertextBuffer = fromBase64url(ciphertext);
  const tagBuffer = fromBase64url(tag);

  const decipher = createDecipheriv('aes-256-gcm', keyBuffer, ivBuffer);
  decipher.setAuthTag(tagBuffer);

  const decrypted = Buffer.concat([
    decipher.update(ciphertextBuffer),
    decipher.final(),
  ]);

  return JSON.parse(decrypted.toString('utf-8')) as T;
}
