'use client';

import { Suspense, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PaymentGatewayContent } from '@root/components/PaymentGatewayContent';
import { useMediaQuery } from '@root/hooks/useMediaQuery';
import { Currency } from '@root/types/payment';

function PaymentPageContent() {
  const router = useRouter();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isDesktop = useMediaQuery("(min-width: 769px)");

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
        amount="445.00" 
        currency="INR" 
        isPage={true} 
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
