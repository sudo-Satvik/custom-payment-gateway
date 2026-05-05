import axios, { AxiosError } from 'axios';
import { PaymentPayload, PaymentResponse } from '@root/interfaces';
import { apiClient } from '@root/lib/apiClient';

/** Shape of the error body returned by the mock payment API. */
interface ApiErrorData {
  message?: string;
}

export async function submitPayment(payload: PaymentPayload): Promise<PaymentResponse> {
  try {
    const response = await apiClient.post<PaymentResponse>('/pay', payload);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ApiErrorData>;

      if (axiosError.code === 'ECONNABORTED' || axiosError.message === 'TIMEOUT') {
        throw new Error('TIMEOUT');
      }

      if (axiosError.response) {
        return {
          success: false,
          transactionId: payload.transactionId,
          message: axiosError.response.data?.message ?? 'Server error. Please try again.',
        };
      }
    }

    throw new Error('NETWORK_ERROR');
  }
}
