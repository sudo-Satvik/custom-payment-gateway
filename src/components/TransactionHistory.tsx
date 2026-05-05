'use client';

import { Transaction } from '@root/types/payment';
import { CURRENCY_SYMBOLS, CARD_DISPLAY_NAMES } from '@root/utils/cardUtils';
import { Badge } from '@root/components/ui/badge';
import { 
  CreditCard, 
  Calendar, 
  User, 
  Fingerprint, 
  Activity, 
  MessageSquare,
  Clock,
  History,
  X
} from 'lucide-react';
import { cn } from '@root/lib/utils';
import { Button } from '@root/components/ui/button';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onSelectTransaction: (transaction: Transaction) => void;
}

interface TransactionDetailProps {
  transaction: Transaction;
  onClose: () => void;
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
    success: 'default',
    failed: 'destructive',
    timeout: 'outline',
    processing: 'secondary',
    idle: 'outline',
  };
  
  return (
    <Badge 
      variant={variants[status] || 'outline'} 
      className={cn(
        "capitalize font-semibold",
        status === 'success' && "bg-green-600 hover:bg-green-600 text-white",
        status === 'timeout' && "border-orange-500 text-orange-600 dark:text-orange-400"
      )}
    >
      {status}
    </Badge>
  );
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function TransactionDetail({ transaction, onClose }: TransactionDetailProps) {
  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-card border shadow-xl rounded-xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-xl font-bold">Transaction Details</h3>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-y-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Fingerprint className="h-4 w-4" />
              <span>Reference ID</span>
            </div>
            <div className="text-right font-mono text-[11px] font-semibold truncate">
              {transaction.id}
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <Activity className="h-4 w-4" />
              <span>Status</span>
            </div>
            <div className="text-right">
              <StatusBadge status={transaction.status} />
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Amount</span>
            </div>
            <div className="text-right font-bold text-lg">
              {CURRENCY_SYMBOLS[transaction.currency]}{transaction.amount.toFixed(2)} {transaction.currency}
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="h-4 w-4" />
              <span>Cardholder</span>
            </div>
            <div className="text-right font-medium">
              {transaction.cardholderName}
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <CreditCard className="h-4 w-4" />
              <span>Payment Method</span>
            </div>
            <div className="text-right">
              {CARD_DISPLAY_NAMES[transaction.cardType]} •••• {transaction.cardLastFour}
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <MessageSquare className="h-4 w-4" />
              <span>Message</span>
            </div>
            <div className="text-right italic">
              {transaction.message}
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Date & Time</span>
            </div>
            <div className="text-right">
              {formatDate(transaction.timestamp)}
            </div>
          </div>
        </div>
        
        <div className="p-6 pt-0">
          <Button className="w-full" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function TransactionHistory({ transactions, onSelectTransaction }: TransactionHistoryProps) {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center space-y-4">
        <div className="bg-muted p-4 rounded-full">
          <History className="h-8 w-8 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-lg">No transactions yet</p>
          <p className="text-sm text-muted-foreground max-w-[200px]">
            Your payment history will appear here once you start.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {transactions.map((tx) => (
        <button
          key={`${tx.id}-${tx.timestamp}`}
          className="w-full group flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent transition-all text-left"
          onClick={() => onSelectTransaction(tx)}
        >
          <div className="flex gap-4 items-center min-w-0">
            <div className={cn(
              "w-2 h-10 rounded-full shrink-0",
              tx.status === 'success' ? "bg-green-500" : 
              tx.status === 'failed' ? "bg-destructive" : 
              tx.status === 'timeout' ? "bg-orange-500" : "bg-muted"
            )} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  ID: {tx.id.slice(0, 8)}...{tx.id.slice(-4)}
                </span>
                <StatusBadge status={tx.status} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {formatDate(tx.timestamp)}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="font-bold text-base">
              {CURRENCY_SYMBOLS[tx.currency]}{tx.amount.toFixed(2)}
            </p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
              {tx.currency}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}
