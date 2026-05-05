import { PaymentPayload, PaymentResponse } from '@root/types/payment';
import { apiClient } from '@root/lib/apiClient';

export async function submitPayment(payload: PaymentPayload): Promise<PaymentResponse> {
  try {
    const response = await apiClient.post<PaymentResponse>('/pay', payload);
    return response.data;
  } catch (error: any) {
    if (error.code === 'ECONNABORTED' || error.message === 'TIMEOUT') {
      throw new Error('TIMEOUT');
    }
    
    if (error.response) {
      return {
        success: false,
        transactionId: payload.transactionId,
        message: error.response.data?.message || 'Server error. Please try again.',
      };
    }
    
    throw new Error('NETWORK_ERROR');
  }
}
