import { NextRequest } from 'next/server';
import { decryptPayloadServer } from '@root/utils/serverCrypto';
import type { PaymentPayload } from '@root/interfaces';

export async function POST(request: NextRequest) {
  // ── Decrypt payload ────────────────────────────────────────────────────────
  // The client Axios interceptor encrypts every POST body with AES-256-GCM and
  // sets the X-Encrypted-Payload: 1 header. Decrypt here before processing.
  // If the header is absent (e.g. direct curl during local dev) fall back to
  // reading the raw JSON body so the endpoint remains usable without the key.
  let body: PaymentPayload;

  const isEncrypted = request.headers.get('X-Encrypted-Payload') === '1';

  if (isEncrypted) {
    const { encrypted } = (await request.json()) as { encrypted: string };
    body = decryptPayloadServer<PaymentPayload>(encrypted);
  } else {
    body = await request.json() as PaymentPayload;
  }

  const { transactionId } = body;

  // ── Gateway simulation ────────────────────────────────────────────────────
  const random = Math.random();

  if (random < 0.15) {
    await new Promise((resolve) => setTimeout(resolve, 8000));
    return Response.json({
      success: false,
      transactionId,
      message: 'Gateway timeout',
    });
  }

  if (random < 0.40) {
    const reasons = [
      'Insufficient funds',
      'Card declined by issuer',
      'Transaction limit exceeded',
      'Suspected fraud detected',
    ];
    const reason = reasons[Math.floor(Math.random() * reasons.length)];

    return Response.json({
      success: false,
      transactionId,
      message: reason,
    });
  }

  return Response.json({
    success: true,
    transactionId,
    message: 'Payment successful',
  });
}
