'use client';

import { useEffect, useState } from 'react';
import CardInput from '@root/components/CardInput';
import StatusScreen from '@root/components/StatusScreen';
import { usePaymentForm } from '@root/hooks/usePaymentForm';
import { usePaymentStore } from '@root/store/usePaymentStore';
import { useMutation } from '@tanstack/react-query';
import { submitPayment } from '@root/utils/api';
import { 
  CreditCard, 
  ReceiptText, 
  ArrowLeftRight,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@root/lib/utils';
import { Currency } from '@root/types/payment';
import { SIDEBAR_METHODS } from '@root/data/checkout';
import { formatINR } from '@root/utils/stringUtils';


interface PaymentGatewayContentProps {
  amount: string;
  currency: Currency;
  onClose?: () => void;
  isPage?: boolean;
}

export function PaymentGatewayContent({ amount, currency, onClose, isPage = false }: PaymentGatewayContentProps) {
  const form = usePaymentForm();
  const [activeMethod, setActiveMethod] = useState('cards');
  const [isReady, setIsReady] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes in seconds

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const {
    status, currentTransactionId, currentAttempt, resultMessage,
    initializeFromStorage, processPayment, retryPayment, resetPayment,
  } = usePaymentStore();

  useEffect(() => {
    initializeFromStorage();
    setIsReady(true);
    
    // Cleanup: Reset payment state when component unmounts
    return () => {
      resetPayment();
      form.resetForm();
    };
  }, [initializeFromStorage, resetPayment, form.resetForm]);

  useEffect(() => {
    if (!isReady) return;
    
    if (amount && !form.touched.amount) {
      form.handleChange('amount', amount);
    }
    if (currency) {
      form.handleCurrencyChange(currency);
    }
  }, [isReady, amount, currency]);

  const paymentMutation = useMutation({
    mutationFn: submitPayment,
  });

  const handleSubmit = () => processPayment(form.values, paymentMutation.mutateAsync);
  const handleRetry = () => retryPayment(form.values, paymentMutation.mutateAsync);
  const handleNewPayment = () => {
    resetPayment();
    form.resetForm();
    onClose?.();
  };

  const showForm = status === 'idle';
  const showStatus = status !== 'idle';

  if (!isReady) return null;

  return (
    <div className={cn(
      "w-full bg-white dark:bg-slate-900 overflow-hidden flex flex-col md:flex-row border border-white/20 animate-in duration-500",
      isPage ? "min-h-screen" : "rounded-t-[2.5rem] md:rounded-[2.5rem] min-h-[70vh] md:min-h-[650px]"
    )}>
      {/* Sidebar */}
      <div className="w-full md:w-[280px] bg-[#f8f9fb] dark:bg-slate-800/40 p-6 md:p-8 flex flex-col gap-6 md:gap-10 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-slate-900 dark:bg-white flex items-center justify-center shadow-inner">
                <div className="w-6 h-6 rounded-full bg-white/10 dark:bg-black/10 backdrop-blur-md" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-white">PayWave</span>
            </div>
          </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Time remaining</span>
                <span className={cn(
                  "text-lg font-black tracking-tighter transition-colors",
                  timeLeft < 60 ? "text-destructive animate-pulse" : "text-slate-800 dark:text-white"
                )}>
                  {formatTime(timeLeft)}
                </span>
              </div>
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800",
                timeLeft < 60 && "border-destructive/30"
              )}>
                <svg className="w-6 h-6 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-2">Payment method:</h3>
            <nav className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 scrollbar-hide">
              {SIDEBAR_METHODS.map((method) => (
                <button 
                  key={method.id}
                  disabled={method.id !== 'cards'}
                  onClick={() => setActiveMethod(method.id)} 
                  className={cn(
                    "sidebar-item flex items-center gap-3 px-4 py-4 rounded-2xl text-sm font-bold transition-all shrink-0 md:shrink", 
                    activeMethod === method.id ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-md scale-[1.02]" : "text-slate-400 hover:text-slate-600",
                    method.id !== 'cards' && "opacity-40 cursor-not-allowed grayscale pointer-events-none"
                  )}
                >
                  {method.icon === 'CreditCard' && <CreditCard className="w-5 h-5" />}
                  {method.icon === 'Google' && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22.5 12c0-.8-.1-1.5-.2-2.2H12v4.3h5.9c-.3 1.4-1 2.5-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8.1z" fill="#4285F4"/><path d="M12 22.5c2.8 0 5.2-.9 7-2.5l-3.5-2.7c-1 .6-2.2 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.7v2.8c1.7 3.4 5.2 5.7 9.3 5.7z" fill="#34A853"/><path d="M6.2 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.2H2.7C2.1 8.6 1.8 10.3 1.8 12s.3 3.4.9 4.8L6.2 14z" fill="#FBBC05"/><path d="M12 5.8c1.5 0 2.9.5 4 1.5l3-3c-1.9-1.8-4.4-2.8-7-2.8-4.1 0-7.6 2.3-9.3 5.7l3.5 2.8c.8-2.5 3.1-4.2 5.8-4.2z" fill="#EA4335"/></svg>
                  )}
                  <span className="hidden md:inline flex-1 text-left">{method.label}</span>
                  {method.id !== 'cards' && <span className="hidden md:inline text-[8px] opacity-60 font-black uppercase tracking-tighter">Soon</span>}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 md:p-12 flex flex-col gap-6 md:gap-10 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col md:flex-row gap-4 flex-1">
              <div className="flex-1 p-4 md:p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between shadow-sm bg-[#fafbfc] dark:bg-slate-800/30">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">To pay</p>
                  <p className="text-lg md:text-xl font-black text-slate-800 dark:text-white">
                    {formatINR(form.values.amount || 0)}
                  </p>
                </div>
                <ReceiptText className="w-5 h-5 text-slate-300" />
              </div>
              <div className="flex-1 p-4 md:p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between shadow-sm bg-[#fafbfc] dark:bg-slate-800/30">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Recipient</p>
                  <p className="text-lg md:text-xl font-black text-slate-800 dark:text-white truncate max-w-[140px]">
                    Ecomapp
                  </p>
                </div>
                <ArrowLeftRight className="w-5 h-5 text-slate-300" />
              </div>
            </div>
          </div>

          <div className="flex-1">
            {showForm && (
               <CardInput
                values={form.values}
                errors={form.errors}
                touched={form.touched}
                isSubmitting={false}
                isValid={form.isValid}
                onSubmit={handleSubmit}
                onChange={form.handleChange}
                onBlur={form.handleBlur}
                onCurrencyChange={form.handleCurrencyChange}
              />
            )}

            {showStatus && (
              <div className="animate-in fade-in zoom-in-95 duration-500 h-full flex items-center justify-center">
                <StatusScreen
                  status={status}
                  message={resultMessage}
                  currentAttempt={currentAttempt}
                  amount={form.values.amount}
                  currency={form.values.currency}
                  transactionId={currentTransactionId}
                  onRetry={handleRetry}
                  onNewPayment={handleNewPayment}
                  canRetry={currentAttempt < 3}
                />
              </div>
            )}
          </div>

          <div className="pt-4 flex items-center justify-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5" />
              Secure 256-bit SSL encrypted payment
          </div>
        </div>
    </div>
  );
}
