import { CardType } from '@root/types/payment';

export function detectCardType(cardNumber: string): CardType {
  const digits = cardNumber.replace(/\s/g, '');

  if (/^4/.test(digits)) return 'visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'mastercard';
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^60|^6521|^6522/.test(digits)) return 'rupay';

  return 'unknown';
}

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '');
  const cardType = detectCardType(digits);

  if (cardType === 'amex') {
    const limited = digits.slice(0, 15);
    const parts = [
      limited.slice(0, 4),
      limited.slice(4, 10),
      limited.slice(10, 15),
    ].filter(Boolean);
    return parts.join(' ');
  }

  const limited = digits.slice(0, 16);
  const parts = limited.match(/.{1,4}/g);
  return parts ? parts.join(' ') : '';
}

export function formatExpiryDate(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);

  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  return digits;
}

export function maskCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\s/g, '');
  if (digits.length <= 4) return cardNumber;

  const cardType = detectCardType(digits);
  const lastFour = digits.slice(-4);
  const masked = digits.slice(0, -4).replace(/\d/g, '•');

  if (cardType === 'amex') {
    return `${masked.slice(0, 4)} ${masked.slice(4, 10)} ${lastFour.padStart(5, '•')}`;
  }

  const full = masked + lastFour;
  const parts = full.match(/.{1,4}/g);
  return parts ? parts.join(' ') : full;
}

export function getCardLastFour(cardNumber: string): string {
  const digits = cardNumber.replace(/\s/g, '');
  return digits.slice(-4);
}

export function getCvvLength(cardType: CardType): number {
  return cardType === 'amex' ? 4 : 3;
}

export const CARD_DISPLAY_NAMES: Record<CardType, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  rupay: 'RuPay',
  unknown: '',
};

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  INR: '₹',
};
