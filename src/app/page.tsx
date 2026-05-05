'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { PaymentGatewayContent } from '@root/components/PaymentGatewayContent';
import TransactionHistory, { TransactionDetail } from '@root/components/TransactionHistory';
import { usePaymentStore } from '@root/store/usePaymentStore';
import { ModeToggle } from '@root/components/mode-toggle';
import { useMediaQuery } from '@root/hooks/useMediaQuery';
import {
  X,
  History,
  ShieldCheck,
  Search,
  ShoppingBag,
  CheckCircle2,
  ChevronLeft,
  MapPin,
  Pencil,
  Banknote,
  AlertCircle
} from 'lucide-react';
import { cn } from '@root/lib/utils';
import { Currency } from '@root/types/payment';
import { Button } from '@root/components/ui/button';
import { FloatingInput } from '@root/components/ui/floating-input';
import { FloatingTextarea } from '@root/components/ui/floating-textarea';
import {
  NAVBAR_LINKS,
  ORDER_ITEMS,
  PAYMENT_METHODS,
  ORDER_SUMMARY,
  SUPPORTED_CARDS
} from '@root/data/checkout';
import { formatINR } from '@root/utils/stringUtils';


function PaymentGatewayModal({ onClose, amount, currency }: { onClose: () => void, amount: string, currency: Currency }) {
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
      className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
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
        <div className="absolute inset-0 z-[110] flex items-center justify-center bg-black/40 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 max-w-[340px] w-full mx-4 shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200">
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

function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('online');
  const isMobile = useMediaQuery("(max-width: 768px)");

  const subtotal = ORDER_ITEMS.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const checkoutAmount = (subtotal + 15 - 15).toString(); // Adjusting for delivery/promo
  const currency: Currency = 'INR';

  const {
    transactions, selectedTransaction,
    initializeFromStorage, selectTransaction,
  } = usePaymentStore();

  useEffect(() => {
    initializeFromStorage();
  }, [initializeFromStorage]);

  useEffect(() => {
    // Check if we should open modal from a redirect
    if (searchParams.get('openModal') === 'true') {
      setIsPaymentOpen(true);
      // Clean up the URL
      router.replace('/');
    }
  }, [searchParams, router]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedTransaction) selectTransaction(null);
        // PaymentGatewayModal handles its own Escape key
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTransaction, selectTransaction]);

  const handlePay = () => {
    if (paymentMethod === 'online') {
      if (isMobile) {
        router.push('/payment');
      } else {
        setIsPaymentOpen(true);
      }
    } else {
      alert("This demo only supports Online Payment mode.");
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="h-20 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between px-8 bg-white dark:bg-slate-900 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center text-2xl font-black tracking-tighter">
            <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center mr-2">
              <div className="w-3 h-3 bg-white rounded-full"></div>
            </div>
            Ecomapp
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-500">
          {NAVBAR_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={cn("transition-colors", link.active ? "text-black dark:text-white" : "hover:text-black dark:hover:text-white")}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4 md:gap-6">
          <button className="hidden sm:block text-slate-600 hover:text-black dark:text-slate-400 dark:hover:text-white transition-colors">
            <Search className="w-5 h-5" />
          </button>

          <button
            onClick={() => selectTransaction({} as any)}
            className="flex items-center gap-2 text-slate-600 hover:text-black dark:text-slate-400 dark:hover:text-white transition-colors relative group"
            title="Recent History"
          >
            <div className="relative">
              <History className="w-5 h-5" />
              {transactions.length > 0 && (
                <span className="absolute -top-1 -right-1.5 bg-black dark:bg-white dark:text-black text-white text-[9px] font-bold px-1.5 rounded-full ring-2 ring-white dark:ring-slate-900">
                  {transactions.length}
                </span>
              )}
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.1em] hidden md:block">History</span>
          </button>

          <button className="text-slate-600 hover:text-black dark:text-slate-400 dark:hover:text-white relative">
            <ShoppingBag className="w-5 h-5" />
            <span className="absolute -top-1 -right-1.5 bg-black dark:bg-white text-white dark:text-black text-[9px] font-bold px-1.5 rounded-full">2</span>
          </button>

          <div className="w-10 h-10 rounded-full border-2 border-slate-100 dark:border-slate-800 p-0.5 cursor-pointer hover:border-black dark:hover:border-white transition-all group">
            <div className="w-full h-full rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=John"
                alt="User"
                className="w-full h-full object-cover transition-all"
              />
            </div>
          </div>
          <ModeToggle />
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] mx-auto w-full p-6 md:p-12 flex flex-col lg:flex-row gap-12 xl:gap-20">
        <div className="flex-1">
          <div className="flex items-center gap-2 text-sm font-bold mb-10">
            <button className="w-6 h-6 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-black dark:text-white">Home</span>
            <span className="text-slate-400">/</span>
            <span className="text-slate-400">Checkout</span>
          </div>

          <div className="flex border-b border-slate-200 dark:border-slate-800 mb-10">
            <button className="flex-1 pb-4 border-b-2 border-slate-900 dark:border-slate-100 font-bold flex items-center justify-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Customer Information
            </button>
            <button className="flex-1 pb-4 text-slate-400 font-bold flex items-center justify-center gap-2 text-sm">
              <div className="w-4 h-4 rounded-full border-2 border-slate-300 dark:border-slate-700 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700"></div>
              </div>
              Payment Details
            </button>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-black mb-2 text-slate-900 dark:text-white">Check Out Your Items</h1>
            <p className="text-sm text-slate-500 font-medium">For a better experience, check your item and choose your shipping before ordering.</p>
          </div>

          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  </div>
                  <FloatingInput
                    label="First Name"
                    defaultValue="Satvik"
                    className="h-14 pl-10 rounded-2xl border-slate-200 bg-white shadow-sm font-semibold"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  </div>
                  <FloatingInput
                    label="Last Name"
                    defaultValue="Sharma"
                    className="h-14 pl-10 rounded-2xl border-slate-200 bg-white shadow-sm font-semibold"
                  />
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute left-3 top-5 text-slate-400 z-10">
                <MapPin className="w-4 h-4" />
              </div>
              <FloatingTextarea
                label="Delivery Address"
                defaultValue="DLF Cyberhub, Gurugram, Haryana - 122010"
                className="pl-10"
              />
              <button className="absolute right-4 top-5 text-slate-300 z-10">
                <Pencil className="w-4 h-4" />
              </button>
            </div>

            <div className="pt-8">
              <h3 className="text-xl font-black mb-2 text-slate-900 dark:text-white">Payment Method</h3>
              <p className="text-sm text-slate-500 font-medium mb-6">Select the bank for payment of your item</p>

              <div className="space-y-3">
                {PAYMENT_METHODS.map((method) => (
                  <div
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={cn(
                      "flex items-center justify-between p-5 rounded-2xl border cursor-pointer transition-all",
                      paymentMethod === method.id ? "border-slate-900 bg-slate-50/50 dark:border-slate-100 dark:bg-slate-800/50 shadow-md" : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {method.type === 'cod' && <Banknote className="w-5 h-5 text-slate-600" />}
                      {method.type === 'online' && (
                        <div className="w-8 rounded bg-[#1434CB] text-white font-bold text-[8px] italic px-1 py-0.5 text-center leading-none">VISA</div>
                      )}
                      {method.type === 'bkash' && (
                        <svg viewBox="0 0 100 100" className="w-5 h-5 fill-[#e2136e]"><path d="M49.1,1.5L25.3,15.2v27.5L49.1,56.5l23.8-13.8V15.2L49.1,1.5z M49.1,49.1l-16.5-9.5v-19l16.5-9.5l16.5,9.5v19L49.1,49.1z" /><path d="M72.9,56.5L49.1,70.2L25.3,56.5V84l23.8,13.8l23.8-13.8V56.5z" /></svg>
                      )}
                      <span className="font-bold text-sm">{method.label}</span>
                    </div>
                    <div className={cn("w-5 h-5 rounded-full border flex items-center justify-center", paymentMethod === method.id ? "border-black dark:border-white" : "border-slate-300 dark:border-slate-600")}>
                      {method.id === paymentMethod && <div className="w-2.5 h-2.5 rounded-full bg-black dark:bg-white" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </form>
        </div>

        <div className="w-full lg:w-[420px] shrink-0 mt-8 lg:mt-0">
          <div className="bg-[#f8f9fb] dark:bg-slate-900/60 rounded-[2rem] p-8 border border-slate-100 dark:border-slate-800 shadow-sm sticky top-28">
            <h2 className="text-xl font-black mb-1">Current Order</h2>
            <p className="text-xs text-slate-400 font-medium mb-8">The sum of all total payments for goods there</p>

            <div className="space-y-4 mb-8">
              {ORDER_ITEMS.map((item) => (
                <div key={item.id} className="bg-white dark:bg-slate-800/80 p-4 rounded-2xl flex items-center gap-4 shadow-sm border border-slate-50 dark:border-slate-700/50">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center p-1 shrink-0 overflow-hidden">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <h4 className="font-bold text-sm leading-tight text-slate-800 dark:text-slate-100">{item.name}</h4>
                      <span className="font-black text-sm whitespace-nowrap ml-2">{formatINR(item.price)}</span>
                    </div>
                    <div className="flex items-center mt-3">
                      <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 rounded-xl px-3 py-1.5 ml-auto border border-slate-100 dark:border-slate-800">
                        <button className="text-slate-400 hover:text-black dark:hover:text-white cursor-pointer font-bold text-base w-5 h-5 flex items-center justify-center transition-colors">-</button>
                        <span className="font-black text-sm min-w-[1ch] text-center text-slate-800 dark:text-white">{item.quantity}</span>
                        <button className="text-slate-400 hover:text-black dark:hover:text-white cursor-pointer font-bold text-base w-5 h-5 flex items-center justify-center transition-colors">+</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between font-black text-xl mb-6">
              <span>Subtotal</span>
              <span>{formatINR(checkoutAmount)}</span>
            </div>

            <div className="space-y-3 text-sm border-t border-slate-200 dark:border-slate-700/50 pt-6 mb-8">
              {ORDER_SUMMARY.map((detail) => (
                <div key={detail.label} className="flex justify-between items-center text-slate-500">
                  <span className="font-medium">{detail.label}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{detail.value}</span>
                </div>
              ))}
            </div>

            <Button
              onClick={handlePay}
              className="w-full h-14 bg-slate-900 hover:bg-black text-white rounded-xl text-lg font-bold shadow-lg dark:bg-white dark:text-black dark:hover:bg-slate-200 transition-all"
            >
              Pay {formatINR(checkoutAmount)}
            </Button>
          </div>
        </div>
      </main>

      <footer className="mt-auto py-8 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="max-w-[1200px] mx-auto px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-xs md:text-sm font-bold text-slate-400 uppercase tracking-widest">
            <ShieldCheck className="w-4 h-4" />
            Secure checkout powered by PayWave. Made by <a href="http://satviksharma.in" target="_blank" rel="noopener noreferrer" className='underline'>Satvik Sharma</a>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">We support:</span>
            <div className="flex items-center gap-4">
              {SUPPORTED_CARDS.map((card) => (
                <div key={card.name} className="h-6 w-10 flex items-center justify-center transition-all duration-300" title={card.name}>
                  <img src={card.logo} alt={card.name} className="h-full w-full object-contain" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Shared History Modal Overlay */}
      {selectedTransaction && (
        <div
          className="fixed inset-0 z-[150] flex items-end md:items-center justify-center p-0 md:p-4 bg-black/60 backdrop-blur-md animate-in fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) selectTransaction(null);
          }}
        >
          <div className="relative w-full max-w-[500px] flex flex-col items-center">
            <div className="w-full flex justify-end mb-4 px-6 md:px-0">
              <button onClick={() => selectTransaction(null)} className="w-10 h-10 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-xl">
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            <div className="w-full bg-white dark:bg-slate-900 rounded-t-[2rem] md:rounded-[2rem] shadow-2xl p-8 flex flex-col gap-6 animate-in slide-in-from-bottom-full md:zoom-in-95 duration-300 border border-white/10">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white">Transaction History</h2>
              </div>
              <div className="flex-1 overflow-y-auto max-h-[60vh] pr-2 custom-scrollbar">
                <TransactionHistory
                  transactions={transactions}
                  onSelectTransaction={(tx) => selectTransaction(tx)}
                />
              </div>
              {selectedTransaction.id && (
                <TransactionDetail
                  transaction={selectedTransaction}
                  onClose={() => selectTransaction({} as any)}
                />
              )}
              <Button variant="outline" className="w-full h-12 rounded-xl font-bold" onClick={() => selectTransaction(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {isPaymentOpen && (
        <PaymentGatewayModal
          onClose={() => setIsPaymentOpen(false)}
          amount={checkoutAmount}
          currency={currency}
        />
      )}
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading Checkout...</div>}>
      <CheckoutPage />
    </Suspense>
  );
}
