import { create } from 'zustand';
import { PaymentStatus, Transaction, PaymentFormValues, Currency } from '@root/types/payment';
import { submitPayment } from '@root/utils/api';
import { detectCardType, getCardLastFour } from '@root/utils/cardUtils';

const MAX_RETRIES = 3;
const PROCESSING_DELAY_MS = 2000;
const STORAGE_KEY = 'payment_gateway_transactions';

interface PaymentStore {
  status: PaymentStatus;
  currentTransactionId: string | null;
  currentAttempt: number;
  resultMessage: string;
  transactions: Transaction[];
  selectedTransaction: Transaction | null;

  initializeFromStorage: () => void;
  processPayment: (formValues: PaymentFormValues, apiSubmit?: (payload: any) => Promise<any>) => Promise<void>;
  retryPayment: (formValues: PaymentFormValues, apiSubmit?: (payload: any) => Promise<any>) => Promise<void>;
  resetPayment: () => void;
  selectTransaction: (transaction: Transaction | null) => void;
}

function loadTransactions(): Transaction[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) as Transaction[] : [];
  } catch {
    return [];
  }
}

function saveTransactions(transactions: Transaction[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch {
    // silently fail
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const usePaymentStore = create<PaymentStore>((set, get) => ({
  status: 'idle',
  currentTransactionId: null,
  currentAttempt: 0,
  resultMessage: '',
  transactions: [],
  selectedTransaction: null,

  initializeFromStorage: () => {
    const transactions = loadTransactions();
    set({ transactions });
  },

  processPayment: async (formValues: PaymentFormValues, apiSubmit = submitPayment) => {
    const transactionId = crypto.randomUUID();
    const attempt = 1;

    set({
      status: 'processing',
      currentTransactionId: transactionId,
      currentAttempt: attempt,
      resultMessage: '',
    });

    await delay(PROCESSING_DELAY_MS);

    try {
      const response = await apiSubmit({
        transactionId,
        cardholderName: formValues.cardholderName,
        cardNumber: formValues.cardNumber.replace(/\s/g, ''),
        expiryDate: formValues.expiryDate,
        cvv: formValues.cvv,
        amount: parseFloat(formValues.amount),
        currency: formValues.currency,
      });

      const cardType = detectCardType(formValues.cardNumber.replace(/\s/g, ''));
      const transaction: Transaction = {
        id: transactionId,
        amount: parseFloat(formValues.amount),
        currency: formValues.currency,
        status: response.success ? 'success' : 'failed',
        message: response.message,
        cardholderName: formValues.cardholderName,
        cardLastFour: getCardLastFour(formValues.cardNumber),
        cardType,
        timestamp: new Date().toISOString(),
        attempts: attempt,
      };

      const updatedTransactions = [transaction, ...get().transactions];
      saveTransactions(updatedTransactions);

      set({
        status: response.success ? 'success' : 'failed',
        resultMessage: response.message,
        transactions: updatedTransactions,
      });
    } catch (error: unknown) {
      const isTimeout = error instanceof Error && error.message === 'TIMEOUT';
      const cardType = detectCardType(formValues.cardNumber.replace(/\s/g, ''));

      const transaction: Transaction = {
        id: transactionId,
        amount: parseFloat(formValues.amount),
        currency: formValues.currency,
        status: 'timeout',
        message: isTimeout ? 'Payment request timed out' : 'Network error occurred',
        cardholderName: formValues.cardholderName,
        cardLastFour: getCardLastFour(formValues.cardNumber),
        cardType,
        timestamp: new Date().toISOString(),
        attempts: attempt,
      };

      const updatedTransactions = [transaction, ...get().transactions];
      saveTransactions(updatedTransactions);

      set({
        status: 'timeout',
        resultMessage: isTimeout
          ? 'Payment request timed out. Please try again.'
          : 'A network error occurred. Please check your connection.',
        transactions: updatedTransactions,
      });
    }
  },

  retryPayment: async (formValues: PaymentFormValues, apiSubmit = submitPayment) => {
    const { currentTransactionId, currentAttempt, transactions } = get();

    if (!currentTransactionId || currentAttempt >= MAX_RETRIES) return;

    const nextAttempt = currentAttempt + 1;

    set({
      status: 'processing',
      currentAttempt: nextAttempt,
      resultMessage: '',
    });

    await delay(PROCESSING_DELAY_MS);

    try {
      const response = await apiSubmit({
        transactionId: currentTransactionId,
        cardholderName: formValues.cardholderName,
        cardNumber: formValues.cardNumber.replace(/\s/g, ''),
        expiryDate: formValues.expiryDate,
        cvv: formValues.cvv,
        amount: parseFloat(formValues.amount),
        currency: formValues.currency,
      });

      const updatedTransactions = transactions.map((t) =>
        t.id === currentTransactionId
          ? {
              ...t,
              status: (response.success ? 'success' : 'failed') as PaymentStatus,
              message: response.message,
              timestamp: new Date().toISOString(),
              attempts: nextAttempt,
            }
          : t
      );
      saveTransactions(updatedTransactions);

      set({
        status: response.success ? 'success' : 'failed',
        resultMessage: response.message,
        transactions: updatedTransactions,
      });
    } catch (error: unknown) {
      const isTimeout = error instanceof Error && error.message === 'TIMEOUT';

      const updatedTransactions = transactions.map((t) =>
        t.id === currentTransactionId
          ? {
              ...t,
              status: 'timeout' as PaymentStatus,
              message: isTimeout ? 'Payment request timed out' : 'Network error occurred',
              timestamp: new Date().toISOString(),
              attempts: nextAttempt,
            }
          : t
      );
      saveTransactions(updatedTransactions);

      set({
        status: 'timeout',
        resultMessage: isTimeout
          ? 'Payment request timed out. Please try again.'
          : 'A network error occurred. Please check your connection.',
        transactions: updatedTransactions,
      });
    }
  },

  resetPayment: () => {
    set({
      status: 'idle',
      currentTransactionId: null,
      currentAttempt: 0,
      resultMessage: '',
      selectedTransaction: null,
    });
  },

  selectTransaction: (transaction) => {
    set({ selectedTransaction: transaction });
  },
}));
