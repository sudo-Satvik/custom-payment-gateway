'use client';

import { Suspense, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PaymentGatewayContent } from '@root/components/PaymentGatewayContent';
import { useMediaQuery } from '@root/hooks/useMediaQuery';
import { useCart } from '@root/hooks/useCart';
import { Currency } from '@root/types';

const PAYMENT_CURRENCY: Currency = 'INR';

function PaymentPageContent() {
  const router = useRouter();
  const isDesktop = useMediaQuery("(min-width: 769px)");
  const { checkoutAmount } = useCart();

  useEffect(() => {
    // If user opens this on desktop, redirect to home and open modal via query param
    if (isDesktop) {
      router.push('/?openModal=true');
    }
  }, [isDesktop, router]);


  // If we are on desktop and waiting for redirect, show nothing or a loader
  if (isDesktop) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PaymentGatewayContent
        amount={checkoutAmount}
        currency={PAYMENT_CURRENCY}
        isPage={true}
        onClose={() => router.back()}
      />
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading Payment...</div>}>
      <PaymentPageContent />
    </Suspense>
  );
}

