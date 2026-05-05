import { PaymentPayload, PaymentResponse } from '@root/types/payment';

const TIMEOUT_MS = 6000;

export async function submitPayment(payload: PaymentPayload): Promise<PaymentResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch('/api/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        success: false,
        transactionId: payload.transactionId,
        message: 'Server error. Please try again.',
      };
    }

    return await response.json() as PaymentResponse;
  } catch (error: unknown) {
    clearTimeout(timeoutId);

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('TIMEOUT');
    }

    throw new Error('NETWORK_ERROR');
  }
}
