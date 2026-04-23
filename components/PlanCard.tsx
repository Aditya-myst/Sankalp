import React from 'react';
import { Target, TrendingUp, Calendar, ArrowRight, Shield, Sparkles } from 'lucide-react';

interface PlanData {
    goal: string;
    targetAmount: string;
    duration: string;
    monthlySavings: string;
    steps?: string[];
}

export default function PlanCard({ data, onCommit }: { data: PlanData; onCommit?: () => void }) {
    return (
        <div className="bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800 p-6 rounded-[2rem] border border-blue-100 dark:border-zinc-700 shadow-xl shadow-blue-500/5 space-y-5 ml-12">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl text-white shadow-lg shadow-blue-500/20">
                    <Target className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="font-black text-lg text-zinc-900 dark:text-white tracking-tight">{data.goal}</h3>
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Your Personalized Plan</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-100 dark:border-zinc-700 text-center">
                    <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-1">Target</p>
                    <p className="text-base font-black text-zinc-900 dark:text-white">{data.targetAmount}</p>
                </div>
                <div className="p-3 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-100 dark:border-zinc-700 text-center">
                    <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-1">Duration</p>
                    <p className="text-base font-black text-zinc-900 dark:text-white">{data.duration}</p>
                </div>
                <div className="p-3 bg-blue-600 rounded-2xl text-center shadow-lg shadow-blue-500/20">
                    <p className="text-[10px] text-blue-200 font-bold uppercase tracking-wider mb-1">Monthly</p>
                    <p className="text-base font-black text-white">{data.monthlySavings}</p>
                </div>
            </div>

            {/* Steps */}
            {data.steps && data.steps.length > 0 && (
                <div className="space-y-2">
                    <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest px-1 flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3" /> Action Steps
                    </p>
                    <div className="space-y-2">
                        {data.steps.map((step, i) => (
                            <div key={i} className="flex items-start gap-3 p-3 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-100 dark:border-zinc-700 group hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
                                <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-blue-600 transition-colors">
                                    <span className="text-xs font-black text-blue-600 group-hover:text-white transition-colors">{i + 1}</span>
                                </div>
                                <span className="text-sm text-zinc-700 dark:text-zinc-300 font-medium leading-relaxed">{step}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Commit Button */}
            <button
                onClick={onCommit}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-500/20 hover:shadow-blue-500/30 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 text-sm uppercase tracking-widest"
            >
                <Shield className="w-5 h-5" />
                Commit & Secure This Goal
            </button>
        </div>
    );
}
