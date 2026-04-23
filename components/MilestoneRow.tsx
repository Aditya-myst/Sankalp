import React from 'react';
import { Star, CheckCircle2, ChevronRight, ExternalLink } from 'lucide-react';

interface MilestoneRowProps {
  label: string;
  isCompleted: boolean;
  isAchievement?: boolean;
  txHash?: string;
}

export default function MilestoneRow({ label, isCompleted, isAchievement, txHash }: MilestoneRowProps) {
  return (
    <div className={`flex items-center justify-between p-4 rounded-3xl border transition-all ${
      isCompleted 
      ? 'bg-teal-50 dark:bg-teal-900/20 border-teal-100 dark:border-teal-800' 
      : 'bg-white dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700'
    }`}>
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-2xl ${
          isCompleted 
          ? 'bg-teal-600 text-white' 
          : 'bg-zinc-100 dark:bg-zinc-700 text-zinc-400'
        }`}>
          {isAchievement ? <Star className="w-5 h-5 fill-current" /> : <CheckCircle2 className="w-5 h-5" />}
        </div>
        <div>
          <p className={`font-bold ${isCompleted ? 'text-teal-900 dark:text-teal-100' : 'text-zinc-900 dark:text-white'}`}>
            {label}
          </p>
          {txHash && (
            <a 
              href={`https://amoy.polygonscan.com/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-teal-600 dark:text-teal-400 font-medium flex items-center gap-1 mt-0.5 hover:underline"
            >
              On-chain verified <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
      
      {isCompleted ? (
        <div className="text-teal-600 dark:text-teal-400 font-black text-xs px-3 py-1 bg-teal-100 dark:bg-teal-900/40 rounded-full">DONE</div>
      ) : (
        <ChevronRight className="w-5 h-5 text-zinc-300" />
      )}
    </div>
  );
}
