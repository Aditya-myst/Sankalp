import React from 'react';
import { ShieldCheck, ArrowRight, Wallet } from 'lucide-react';

interface AAMockCardProps {
  onConsent: () => void;
  onDecline: () => void;
}

export default function AAMockCard({ onConsent, onDecline }: AAMockCardProps) {
  return (
    <div className="bg-white dark:bg-zinc-800 p-6 rounded-3xl border border-blue-100 dark:border-zinc-700 shadow-sm space-y-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-100 dark:bg-zinc-700 rounded-xl text-blue-600 dark:text-blue-400">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <h3 className="font-bold text-base text-zinc-900 dark:text-white">Link Bank Accounts (Sample)</h3>
      </div>

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        We can automatically adjust your plan by safely viewing your existing savings and FDs. 
        <span className="font-semibold text-blue-600 dark:text-blue-400"> No login shared.</span>
      </p>

      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-700">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-zinc-400" />
            <span className="text-sm font-medium">SBI Savings •••• 4291</span>
          </div>
          <span className="text-sm font-bold text-zinc-900 dark:text-white">₹1.2L</span>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button 
          onClick={onConsent}
          className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-colors text-sm flex items-center justify-center gap-2"
        >
          Allow Consent
          <ArrowRight className="w-4 h-4" />
        </button>
        <button 
          onClick={onDecline}
          className="px-4 py-3 bg-zinc-100 dark:bg-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-600 text-zinc-500 dark:text-zinc-400 font-bold rounded-2xl transition-colors text-sm"
        >
          Skip
        </button>
      </div>
    </div>
  );
}
