import { CardType } from '@root/types/payment';
import { detectCardType, getCvvLength } from './cardUtils';

export function validateCardholderName(name: string): string {
  if (!name.trim()) return 'Cardholder name is required';
  if (name.trim().length < 2) return 'Name must be at least 2 characters';
  if (!/^[a-zA-Z\s'-]+$/.test(name.trim())) return 'Name contains invalid characters';
  return '';
}

export function validateCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\s/g, '');

  if (!digits) return 'Card number is required';

  const cardType = detectCardType(digits);

  if (cardType === 'amex') {
    if (digits.length !== 15) return 'Amex card number must be 15 digits';
  } else {
    if (digits.length !== 16) return 'Card number must be 16 digits';
  }

  if (!luhnCheck(digits)) return 'Invalid card number';

  return '';
}

export function validateExpiryDate(expiry: string): string {
  if (!expiry) return 'Expiry date is required';

  const parts = expiry.split('/');
  if (parts.length !== 2) return 'Use MM/YY format';

  const month = parseInt(parts[0], 10);
  const year = parseInt(parts[1], 10);

  if (isNaN(month) || isNaN(year)) return 'Invalid expiry date';
  if (month < 1 || month > 12) return 'Invalid month';

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear() % 100;

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'Card has expired';
  }

  return '';
}

export function validateCvv(cvv: string, cardNumber: string): string {
  if (!cvv) return 'CVV is required';

  const cardType = detectCardType(cardNumber.replace(/\s/g, ''));
  const expectedLength = getCvvLength(cardType);

  if (!/^\d+$/.test(cvv)) return 'CVV must be numeric';
  if (cvv.length !== expectedLength) {
    return `CVV must be ${expectedLength} digits${cardType === 'amex' ? ' for Amex' : ''}`;
  }

  return '';
}

export function validateAmount(amount: string): string {
  if (!amount) return 'Amount is required';

  const num = parseFloat(amount);
  if (isNaN(num)) return 'Invalid amount';
  if (num <= 0) return 'Amount must be greater than 0';
  if (num > 1000000) return 'Amount exceeds maximum limit';

  const parts = amount.split('.');
  if (parts[1] && parts[1].length > 2) return 'Maximum 2 decimal places';

  return '';
}

function luhnCheck(cardNumber: string): boolean {
  let sum = 0;
  let isAlternate = false;

  for (let i = cardNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cardNumber[i], 10);

    if (isAlternate) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    isAlternate = !isAlternate;
  }

  return sum % 10 === 0;
}
