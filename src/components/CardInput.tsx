'use client';

import { CardType } from '@root/types';
import { detectCardType, getCvvLength, CURRENCY_SYMBOLS } from '@root/utils/cardUtils';
import { FloatingInput } from '@root/components/ui/floating-input';
import { Button } from '@root/components/ui/button';
import { Loader2, CheckCircle2, CreditCard } from 'lucide-react';
import { cn } from '@root/lib/utils';
import { useState, useEffect, useRef } from 'react';

import { CardInputProps } from '@root/interfaces';

const CardLogo = ({ type }: { type: CardType }) => {
  const [error, setError] = useState(false);

  const logos: Record<string, string> = {
    visa: 'https://res.cloudinary.com/dwsmks0k8/image/upload/q_auto/f_auto/v1778006272/visa_ghsyld.png',
    mastercard: 'https://res.cloudinary.com/dwsmks0k8/image/upload/q_auto/f_auto/v1778006272/mastercard_pqdytz.png',
    amex: 'https://res.cloudinary.com/dwsmks0k8/image/upload/q_auto/f_auto/v1778006272/amex_goevs5.png',
    rupay: 'https://res.cloudinary.com/dwsmks0k8/image/upload/q_auto/f_auto/v1778006272/rupay_qk9abj.png',
  };

  useEffect(() => {
    setError(false);
  }, [type]);

  if (type === 'unknown' || !logos[type] || error) {
    return <CreditCard className="w-5 h-5 text-slate-300" />;
  }

  return (
    <div className="w-10 h-6 flex items-center justify-center">
      <img
        src={logos[type]}
        alt={type}
        onError={() => setError(true)}
        className="w-full h-full object-contain transition-all duration-300"
      />
    </div>
  );
};

export default function CardInput({
  values,
  errors,
  touched,
  isSubmitting,
  isValid,
  onSubmit,
  onChange,
  onBlur,
}: CardInputProps) {
  const cardType = detectCardType(values.cardNumber.replace(/\s/g, ''));
  const cvvLength = getCvvLength(cardType);

  const [expiryMM, setExpiryMM] = useState('');
  const [expiryYY, setExpiryYY] = useState('');
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus the first input field when the component mounts
    // This ensures focus is managed correctly after returning from the StatusScreen
    firstInputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (values.expiryDate.includes('/')) {
      const [mm, yy] = values.expiryDate.split('/');
      setExpiryMM(mm || '');
      setExpiryYY(yy || '');
    }
  }, [values.expiryDate]);

  const handleExpiryChange = (field: 'mm' | 'yy', val: string) => {
    const cleanVal = val.replace(/\D/g, '').slice(0, 2);
    if (field === 'mm') {
      setExpiryMM(cleanVal);
      onChange('expiryDate', `${cleanVal}/${expiryYY}`);
    } else {
      setExpiryYY(cleanVal);
      onChange('expiryDate', `${expiryMM}/${cleanVal}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid && !isSubmitting) {
      onSubmit();
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit} noValidate>
      <div className="grid gap-2">
        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider ml-1">Card details</p>
        <div className="relative group">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-14 flex items-center justify-center z-10 pointer-events-none">
            <CardLogo type={cardType} />
          </div>
          <FloatingInput
            ref={firstInputRef}
            id="cardNumber"
            type="text"
            label="Card Number"
            value={values.cardNumber}
            onChange={(e) => onChange('cardNumber', e.target.value)}
            onBlur={() => onBlur('cardNumber')}
            disabled={isSubmitting}
            autoComplete="cc-number"
            inputMode="numeric"
            maxLength={cardType === 'amex' ? 17 : 19}
            aria-invalid={touched.cardNumber && !!errors.cardNumber}
            aria-describedby={touched.cardNumber && errors.cardNumber ? "cardNumber-error" : undefined}
            className={cn(
              "h-14 text-lg pl-16 pr-12 rounded-2xl border-slate-200 focus-visible:ring-slate-900 dark:focus-visible:ring-white transition-all bg-white dark:bg-slate-900",
              touched.cardNumber && errors.cardNumber && "border-destructive focus-visible:ring-destructive"
            )}
          />
          {values.cardNumber.replace(/\s/g, '').length >= 15 && !errors.cardNumber && (
            <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500 h-5 w-5 z-10" />
          )}
        </div>
        {touched.cardNumber && errors.cardNumber && (
          <p id="cardNumber-error" className="text-xs font-medium text-destructive dark:text-red-500">{errors.cardNumber}</p>
        )}
      </div>

      <div className="grid gap-2">
        <FloatingInput
          id="cardholderName"
          type="text"
          label="Cardholder Name"
          value={values.cardholderName}
          onChange={(e) => onChange('cardholderName', e.target.value)}
          onBlur={() => onBlur('cardholderName')}
          disabled={isSubmitting}
          autoComplete="cc-name"
          aria-invalid={touched.cardholderName && !!errors.cardholderName}
          aria-describedby={touched.cardholderName && errors.cardholderName ? "cardholderName-error" : undefined}
          className={cn(
            "h-14 rounded-2xl border-slate-200 focus-visible:ring-slate-900 dark:focus-visible:ring-white bg-white dark:bg-slate-900",
            touched.cardholderName && errors.cardholderName && "border-destructive focus-visible:ring-destructive"
          )}
        />
        {touched.cardholderName && errors.cardholderName && (
          <p id="cardholderName-error" className="text-xs font-medium text-destructive dark:text-red-500">{errors.cardholderName}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="grid gap-2">
          <div className="flex items-center gap-3">
            <FloatingInput
              id="expiryMM"
              label="MM"
              value={expiryMM}
              onChange={(e) => handleExpiryChange('mm', e.target.value)}
              onBlur={() => onBlur('expiryDate')}
              disabled={isSubmitting}
              aria-invalid={touched.expiryDate && !!errors.expiryDate}
              aria-describedby={touched.expiryDate && errors.expiryDate ? "expiryDate-error" : undefined}
              className="h-14 text-center rounded-2xl border-slate-200 focus-visible:ring-slate-900 dark:focus-visible:ring-white bg-white dark:bg-slate-900"
              maxLength={2}
            />
            <span className="text-xl text-slate-300">/</span>
            <FloatingInput
              id="expiryYY"
              label="YY"
              value={expiryYY}
              onChange={(e) => handleExpiryChange('yy', e.target.value)}
              onBlur={() => onBlur('expiryDate')}
              disabled={isSubmitting}
              aria-invalid={touched.expiryDate && !!errors.expiryDate}
              aria-describedby={touched.expiryDate && errors.expiryDate ? "expiryDate-error" : undefined}
              className="h-14 text-center rounded-2xl border-slate-200 focus-visible:ring-slate-900 dark:focus-visible:ring-white bg-white dark:bg-slate-900"
              maxLength={2}
            />
          </div>
          {touched.expiryDate && errors.expiryDate && (
            <p id="expiryDate-error" className="text-xs font-medium text-destructive dark:text-red-500">{errors.expiryDate}</p>
          )}
        </div>

        <div className="grid gap-2">
          <FloatingInput
            id="cvv"
            type="password"
            label="CVV"
            value={values.cvv}
            onChange={(e) => onChange('cvv', e.target.value)}
            onBlur={() => onBlur('cvv')}
            disabled={isSubmitting}
            autoComplete="cc-csc"
            inputMode="numeric"
            maxLength={cvvLength}
            aria-invalid={touched.cvv && !!errors.cvv}
            aria-describedby={touched.cvv && errors.cvv ? "cvv-error" : undefined}
            className={cn(
              "h-14 rounded-2xl border-slate-200 focus-visible:ring-slate-900 dark:focus-visible:ring-white bg-white dark:bg-slate-900",
              touched.cvv && errors.cvv && "border-destructive focus-visible:ring-destructive"
            )}
          />
          {touched.cvv && errors.cvv && (
            <p id="cvv-error" className="text-xs font-medium text-destructive dark:text-red-500">{errors.cvv}</p>
          )}
        </div>
      </div>

      <Button
        type="submit"
        className="w-full h-14 text-lg font-bold rounded-2xl bg-slate-900 hover:bg-black text-white dark:bg-white dark:text-black dark:hover:bg-slate-200 shadow-lg mt-4 transition-all hover:scale-[1.01] active:scale-[0.99]"
        disabled={!isValid || isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Processing...
          </>
        ) : (
          `Pay ${CURRENCY_SYMBOLS[values.currency] || ''}${values.amount || '0.00'}`
        )}
      </Button>
    </form>
  );
}
