export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';

export type CardType = 'visa' | 'mastercard' | 'amex' | 'rupay' | 'unknown';

export type Currency = 'USD' | 'INR';

export interface PaymentFormValues {
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export interface PaymentFormErrors {
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  amount: string;
}

export interface TouchedFields {
  cardholderName: boolean;
  cardNumber: boolean;
  expiryDate: boolean;
  cvv: boolean;
  amount: boolean;
  [key: string]: boolean;
}

export interface PaymentPayload {
  transactionId: string;
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  amount: number;
  currency: Currency;
}

export interface PaymentResponse {
  success: boolean;
  transactionId: string;
  message: string;
}

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
  message: string;
  cardholderName: string;
  cardLastFour: string;
  cardType: CardType;
  timestamp: string;
  attempts: number;
}
