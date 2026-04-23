'use client';
import React from 'react';
import { Target, TrendingUp, Shield, Banknote, Clock, Percent } from 'lucide-react';

interface ProductData {
    type: 'fd' | 'rd' | 'gold';
    amount: string;
    tenor: string;
    bank: string;
    interestRate: string;
    maturityAmount: string;
    interestEarned: string;
}

export default function ProductPlanCard({ data, onCommit }: { data: ProductData; onCommit?: () => void }) {
    return (
        <div className="bg-gradient-to-br from-amber-50 via-white to-orange-50 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800 p-6 rounded-[2rem] border border-amber-200 dark:border-zinc-700 shadow-xl shadow-amber-500/5 space-y-5 ml-12">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl text-white shadow-lg shadow-amber-500/20">
                    <Banknote className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="font-black text-lg text-zinc-900 dark:text-white tracking-tight">
                        {data.type === 'fd' ? 'Fixed Deposit' : data.type === 'rd' ? 'Recurring Deposit' : 'Gold Investment'}
                    </h3>
                    <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">{data.bank}</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
                <div className="p-4 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-100 dark:border-zinc-700">
                    <div className="flex items-center gap-2 mb-1">
                        <Banknote className="w-3.5 h-3.5 text-zinc-400" />
                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Principal</p>
                    </div>
                    <p className="text-lg font-black text-zinc-900 dark:text-white">{data.amount}</p>
                </div>
                <div className="p-4 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-100 dark:border-zinc-700">
                    <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Tenor</p>
                    </div>
                    <p className="text-lg font-black text-zinc-900 dark:text-white">{data.tenor}</p>
                </div>
                <div className="p-4 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-100 dark:border-zinc-700">
                    <div className="flex items-center gap-2 mb-1">
                        <Percent className="w-3.5 h-3.5 text-zinc-400" />
                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Interest Rate</p>
                    </div>
                    <p className="text-lg font-black text-amber-600">{data.interestRate}</p>
                </div>
                <div className="p-4 bg-amber-600 rounded-2xl shadow-lg shadow-amber-500/20">
                    <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-3.5 h-3.5 text-amber-200" />
                        <p className="text-[10px] text-amber-200 font-bold uppercase tracking-wider">Maturity</p>
                    </div>
                    <p className="text-lg font-black text-white">{data.maturityAmount}</p>
                </div>
            </div>

            {/* Interest Summary */}
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-2xl border border-green-100 dark:border-green-800/30 flex items-center justify-between">
                <div>
                    <p className="text-xs text-green-700 dark:text-green-400 font-bold">Total Interest Earned</p>
                    <p className="text-xl font-black text-green-700 dark:text-green-400">{data.interestEarned}</p>
                </div>
                <div className="text-3xl">💰</div>
            </div>

            {/* Book Button */}
            <button
                onClick={onCommit}
                className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-amber-500/20 hover:shadow-amber-500/30 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 text-sm uppercase tracking-widest"
            >
                <Shield className="w-5 h-5" />
                Book This {data.type.toUpperCase()}
            </button>
        </div>
    );
}
