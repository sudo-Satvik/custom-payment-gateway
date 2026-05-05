import { CardType, Currency, PaymentStatus } from '@root/types';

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

export interface FloatingTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
}

export interface FloatingInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export type ApiSubmitFn = (payload: PaymentPayload) => Promise<PaymentResponse>;

export interface PaymentStore {
  status: PaymentStatus;
  currentTransactionId: string | null;
  currentAttempt: number;
  resultMessage: string;
  transactions: Transaction[];
  selectedTransaction: Transaction | null;

  isHistoryOpen: boolean;

  initializeFromStorage: () => void;
  processPayment: (formValues: PaymentFormValues, apiSubmit?: ApiSubmitFn) => Promise<void>;
  retryPayment: (formValues: PaymentFormValues, apiSubmit?: ApiSubmitFn) => Promise<void>;
  resetPayment: () => void;
  selectTransaction: (transaction: Transaction | null) => void;
  openHistory: () => void;
  closeHistory: () => void;
}

export interface TransactionHistoryProps {
  transactions: Transaction[];
  onSelectTransaction: (transaction: Transaction) => void;
}

export interface TransactionDetailProps {
  transaction: Transaction;
  onClose: () => void;
}

export interface StatusScreenProps {
  status: PaymentStatus;
  message?: string;
  currentAttempt?: number;
  amount: string;
  currency: Currency;
  transactionId: string | null;
  onRetry: () => void;
  onNewPayment: () => void;
  canRetry?: boolean;
}

export interface PaymentGatewayContentProps {
  amount: string;
  currency: Currency;
  onClose?: () => void;
  isPage?: boolean;
}

export interface CardPreviewProps {
  cardNumber: string;
  cardholderName: string;
  expiryDate: string;
}

export interface CardInputProps {
  values: PaymentFormValues;
  errors: PaymentFormErrors;
  touched: TouchedFields;
  isSubmitting: boolean;
  isValid: boolean;
  onSubmit: () => void;
  onChange: (field: keyof PaymentFormValues, value: string) => void;
  onBlur: (field: keyof PaymentFormErrors) => void;
}
