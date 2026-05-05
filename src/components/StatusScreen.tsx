'use client';

import { useEffect, useRef, useState } from 'react';
import { CURRENCY_SYMBOLS } from '@root/utils/cardUtils';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@root/components/ui/card';
import { Button } from '@root/components/ui/button';
import { Badge } from '@root/components/ui/badge';
import { CheckCircle2, XCircle, AlertCircle, Loader2, RefreshCcw, Plus, Timer } from 'lucide-react';
import { cn } from '@root/lib/utils';

import { StatusScreenProps } from '@root/interfaces';

export default function StatusScreen({
  status, message, currentAttempt, amount, currency,
  transactionId, onRetry, onNewPayment, canRetry,
}: StatusScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoCloseTimer, setAutoCloseTimer] = useState(15);
  const [isSlowNetwork, setIsSlowNetwork] = useState(false);

  useEffect(() => {
    let slowTimer: NodeJS.Timeout;
    if (status === 'processing') {
      setIsSlowNetwork(false);
      slowTimer = setTimeout(() => {
        setIsSlowNetwork(true);
      }, 3500); // Trigger slow network warning after 3.5 seconds
    }
    return () => clearTimeout(slowTimer);
  }, [status]);

  useEffect(() => {
    if (containerRef.current) containerRef.current.focus();
  }, [status]);

  useEffect(() => {
    if (status !== 'success') return;

    const interval = setInterval(() => {
      setAutoCloseTimer((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [status]);

  useEffect(() => {
    if (status === 'success' && autoCloseTimer === 0) {
      onNewPayment();
    }
  }, [status, autoCloseTimer, onNewPayment]);

  const isSuccess = status === 'success';
  const isFailed = status === 'failed';
  const isTimeout = status === 'timeout';
  const isProcessing = status === 'processing';

  return (
    <Card 
      className={cn(
        "border-2 transition-all duration-300 w-full max-w-md mx-auto",
        isSuccess && "border-green-500/20 bg-green-500/5 shadow-lg shadow-green-500/10",
        (isFailed || isTimeout) && "border-destructive/20 bg-destructive/5"
      )}
      ref={containerRef}
      tabIndex={-1}
    >
      <CardHeader className="text-center pb-2">
        <div className="flex justify-center mb-4 relative">
          {isProcessing && <Loader2 className="h-20 w-20 text-primary animate-spin" />}
          {isSuccess && (
            <div className="relative">
              <CheckCircle2 className="h-20 w-20 text-green-500 animate-in zoom-in duration-500" />
            </div>
          )}
          {isFailed && <XCircle className="h-20 w-20 text-destructive animate-in zoom-in duration-300" />}
          {isTimeout && <AlertCircle className="h-20 w-20 text-orange-500 animate-in zoom-in duration-300" />}
        </div>
        <CardTitle className="text-2xl font-black tracking-tight">
          {isProcessing && "Processing Payment"}
          {isSuccess && "Payment Successful!"}
          {isFailed && "Payment Failed"}
          {isTimeout && "Request Timed Out"}
        </CardTitle>
        <CardDescription className="text-base font-medium">
          {message}
        </CardDescription>
      </CardHeader>

      <CardContent className="text-center space-y-6">
        <div className="space-y-1">
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-black">Transaction Amount</p>
          <div className={cn(
            "text-4xl md:text-5xl font-black tracking-tighter",
            isSuccess ? "text-green-600 dark:text-green-400" : "text-slate-900 dark:text-white"
          )}>
            {CURRENCY_SYMBOLS[currency]}{amount}
          </div>
        </div>

        {isSuccess && (
           <div className="flex flex-col items-center gap-2 p-4 bg-green-500/10 rounded-2xl border border-green-500/20 animate-in fade-in slide-in-from-bottom-2 duration-700">
             <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-bold text-sm">
                <Timer className="w-4 h-4 animate-pulse" />
                <span>Closing in {autoCloseTimer} seconds</span>
             </div>
             <div className="w-full h-1.5 bg-green-500/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 transition-all duration-1000 ease-linear" 
                  style={{ width: `${(autoCloseTimer / 15) * 100}%` }}
                />
             </div>
           </div>
        )}

        {currentAttempt && currentAttempt > 1 && (
          <div className="flex justify-center">
            <Badge variant="outline" className="px-3 py-1 text-sm font-semibold border-orange-500/50 text-orange-600 dark:text-orange-400">
              Attempt {currentAttempt} of 3
            </Badge>
          </div>
        )}

        {transactionId && (
          <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 font-mono text-[10px] text-slate-500 flex items-center justify-between border border-slate-200 dark:border-slate-700">
            <span className="font-bold uppercase tracking-wider">Ref ID:</span>
            <span className="truncate ml-2">{transactionId}</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-3 pt-4">
        {(isFailed || isTimeout) && (
          <div className="w-full flex gap-3">
            {currentAttempt && currentAttempt < 3 ? (
              <>
                <Button className="flex-1 h-12 rounded-xl font-bold" onClick={onRetry} disabled={!canRetry}>
                  <RefreshCcw className="mr-2 h-4 w-4" />
                  Retry Payment
                </Button>
                <Button variant="outline" className="flex-1 h-12 rounded-xl font-bold" onClick={onNewPayment}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button className="w-full h-12 rounded-xl font-bold" variant="destructive" onClick={onNewPayment}>
                <Plus className="mr-2 h-4 w-4" />
                Start New Payment
              </Button>
            )}
          </div>
        )}

        {isSuccess && (
          <Button 
            className="w-full h-12 rounded-xl font-bold bg-green-600 hover:bg-green-700 text-white" 
            onClick={onNewPayment}
          >
            <Plus className="mr-2 h-4 w-4" />
            Make Another Payment
          </Button>
        )}

        {isProcessing && (
          <div className="flex flex-col items-center gap-2 w-full">
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest animate-pulse">
              {isSlowNetwork ? "Network is slow, still processing..." : "Verifying transaction..."}
            </p>
            <div className="w-32 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
               <div className="h-full bg-primary animate-progress-indeterminate" />
            </div>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
