'use client';

import { useEffect, useState } from 'react';
import { PaymentGatewayContent } from '@root/components/PaymentGatewayContent';
import { usePaymentStore } from '@root/store/usePaymentStore';
import { X, AlertCircle } from 'lucide-react';
import { Currency } from '@root/types';
import { Button } from '@root/components/ui/button';

export function PaymentGatewayModal({ onClose, amount, currency }: { onClose: () => void, amount: string, currency: Currency }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const { status } = usePaymentStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (status === 'success') {
          onClose();
          return;
        }

        if (showConfirm) {
          setShowConfirm(false);
        } else {
          setShowConfirm(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showConfirm, status, onClose]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (status === 'success') return;
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [status]);

  const handleCloseAttempt = () => {
    if (status === 'success') {
      onClose();
    } else {
      setShowConfirm(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-100 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseAttempt();
      }}
    >
      <div className="relative w-full max-w-[1000px] flex flex-col items-center">
        <div className="hidden md:flex w-full justify-end mb-4 px-6 md:px-0">
          <button
            onClick={handleCloseAttempt}
            className="w-12 h-12 rounded-full bg-white dark:bg-slate-800 shadow-xl flex items-center justify-center text-slate-500 hover:text-black dark:hover:text-white transition-all hover:scale-110 active:scale-95 border border-white/20"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="w-full animate-in slide-in-from-bottom-full md:slide-in-from-bottom-10 md:zoom-in-95 duration-500 shadow-2xl">
          <PaymentGatewayContent
            amount={amount}
            currency={currency}
            onClose={onClose}
          />
        </div>
      </div>

      {showConfirm && (
        <div className="absolute inset-0 z-110 flex items-center justify-center bg-black/40 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-4xl p-8 max-w-[340px] w-full mx-4 shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-6 mx-auto">
              <AlertCircle className="w-8 h-8 text-slate-800 dark:text-white" />
            </div>
            <h3 className="text-xl font-black text-center mb-2 text-slate-900 dark:text-white">Are you sure?</h3>
            <p className="text-sm text-slate-500 text-center mb-8 font-medium">Your payment progress will be lost if you leave now.</p>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="h-12 rounded-xl font-bold border-slate-200"
                onClick={onClose}
              >
                Yes, Leave
              </Button>
              <Button
                className="h-12 rounded-xl font-bold bg-slate-900 hover:bg-black text-white dark:bg-white dark:text-black"
                onClick={() => setShowConfirm(false)}
              >
                Go Back
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
