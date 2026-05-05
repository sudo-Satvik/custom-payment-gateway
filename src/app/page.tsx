import { Suspense } from 'react';
import { CheckoutPage } from '@root/components/CheckoutPage';

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading Checkout...</div>}>
      <CheckoutPage />
    </Suspense>
  );
}
