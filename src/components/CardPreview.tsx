'use client';

import { CardType, Currency } from '@root/types/payment';
import { detectCardType, CARD_DISPLAY_NAMES } from '@root/utils/cardUtils';
import { cn } from '@root/lib/utils';

interface CardPreviewProps {
  cardNumber: string;
  cardholderName: string;
  expiryDate: string;
  currency: Currency;
}

function CardChip() {
  return (
    <svg width="45" height="34" viewBox="0 0 45 34" fill="none" aria-hidden="true" className="opacity-90">
      <rect x="0.5" y="0.5" width="44" height="33" rx="5.5" fill="url(#chipGradient)" stroke="#C9A84C" />
      <line x1="0" y1="11" x2="45" y2="11" stroke="#C9A84C" strokeWidth="0.5" />
      <line x1="0" y1="22" x2="45" y2="22" stroke="#C9A84C" strokeWidth="0.5" />
      <line x1="15" y1="0" x2="15" y2="34" stroke="#C9A84C" strokeWidth="0.5" />
      <line x1="30" y1="0" x2="30" y2="34" stroke="#C9A84C" strokeWidth="0.5" />
      <defs>
        <linearGradient id="chipGradient" x1="0" y1="0" x2="45" y2="34">
          <stop stopColor="#F5E6B3" />
          <stop offset="0.5" stopColor="#D4A847" />
          <stop offset="1" stopColor="#F5E6B3" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function CardBrandLogo({ cardType }: { cardType: CardType }) {
  if (cardType === 'visa') {
    return (
      <div className="italic font-black text-2xl tracking-tighter text-white/90">VISA</div>
    );
  }

  if (cardType === 'mastercard') {
    return (
      <div className="flex -space-x-3">
        <div className="w-8 h-8 rounded-full bg-red-500/90" />
        <div className="w-8 h-8 rounded-full bg-orange-500/90" />
      </div>
    );
  }

  if (cardType === 'amex') {
    return (
      <div className="font-bold text-lg bg-blue-500 px-2 py-0.5 rounded text-white shadow-sm">AMEX</div>
    );
  }

  return <div className="h-8 w-12 bg-white/10 rounded-md border border-white/20" />;
}

function getCardBackground(cardType: CardType): string {
  switch (cardType) {
    case 'visa':
      return 'linear-gradient(135deg, #1e293b 0%, #334155 100%)';
    case 'mastercard':
      return 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)';
    case 'amex':
      return 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)';
    default:
      return 'linear-gradient(135deg, #475569 0%, #64748b 100%)';
  }
}

export default function CardPreview({ cardNumber, cardholderName, expiryDate, currency }: CardPreviewProps) {
  const cardType = detectCardType(cardNumber.replace(/\s/g, ''));
  const displayNumber = cardNumber || '•••• •••• •••• ••••';
  const displayName = cardholderName || 'YOUR NAME';
  const displayExpiry = expiryDate || 'MM/YY';
  const brandName = CARD_DISPLAY_NAMES[cardType];

  return (
    <div className="card-preview-wrapper select-none">
      <div
        className={cn(
          "card-preview border border-white/10",
          cardType === 'amex' ? "bg-blue-600" : "bg-slate-800"
        )}
        style={{ background: getCardBackground(cardType) }}
        role="img"
        aria-label={`${brandName || 'Payment'} card preview showing ${displayName}, ${displayNumber}, expires ${displayExpiry}`}
      >
        <div className="card-preview-shine" />
        <div className="card-preview-header">
          <CardChip />
          <div className="card-preview-contactless">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/60">
              <path d="M5 8a10 10 0 0 1 14 0" />
              <path d="M7 11a7 7 0 0 1 10 0" />
              <path d="M9 14a4 4 0 0 1 6 0" />
              <circle cx="12" cy="17" r="1" fill="currentColor" />
            </svg>
          </div>
        </div>

        <div className="card-preview-number truncate">
          {displayNumber}
        </div>

        <div className="card-preview-footer">
          <div className="card-preview-info min-w-0 flex-1">
            <span className="card-preview-label">Card Holder</span>
            <span className="card-preview-value truncate block">{displayName.toUpperCase()}</span>
          </div>
          <div className="card-preview-info shrink-0 px-4">
            <span className="card-preview-label">Expires</span>
            <span className="card-preview-value">{displayExpiry}</span>
          </div>
          <div className="card-preview-brand shrink-0">
            <CardBrandLogo cardType={cardType} />
          </div>
        </div>
      </div>
    </div>
  );
}
