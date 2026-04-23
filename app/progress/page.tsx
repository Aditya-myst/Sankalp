"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import ProgressCircle from '@/components/ProgressCircle';
import MilestoneRow from '@/components/MilestoneRow';
import { getGoals } from '@/utils/storage';
import { Trophy, ArrowLeft, Home, Wallet, History, Target } from 'lucide-react';
import Link from 'next/link';
import ReactConfetti from 'react-confetti';

import CommitmentHeatmap from '@/components/CommitmentHeatmap';

export default function ProgressPage() {
  const { language, t } = useLanguage();
  const [goals, setGoals] = useState<any[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setGoals(getGoals());
    if (typeof window !== 'undefined') {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    }
  }, []);

  const currentGoal = goals[0] || null;
  const progressPercent = currentGoal ? 35 : 0; // Mocked for demo

  const getDayCount = () => {
    if (!currentGoal?.createdAt) return 1;
    const created = new Date(currentGoal.createdAt);
    const now = new Date();
    const diff = now.getTime() - created.getTime();
    return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)) + 1);
  };

  const dayNumber = getDayCount();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans pb-32 selection:bg-teal-100 transition-colors duration-500">
      {showConfetti && <ReactConfetti width={windowSize.width} height={windowSize.height} recycle={false} />}
      
      {/* Header */}
      <header className="p-6 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-50 flex items-center justify-between">
        <Link href="/chat" className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <div className="text-center">
            <h1 className="text-xl font-black tracking-tight uppercase leading-none">{t('trackTitle')}</h1>
            {currentGoal && (
                <div className="inline-block mt-1 px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                    {t('dayCount').replace('%d', dayNumber.toString())}
                </div>
            )}
        </div>
        <div className="w-10" />
      </header>

      <main className="max-w-2xl mx-auto p-6 space-y-8">
        {/* Main Progress Card */}
        {currentGoal ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 bg-white dark:bg-zinc-900 rounded-[3rem] shadow-2xl shadow-teal-500/10 border border-zinc-100 dark:border-zinc-800 flex flex-col items-center text-center space-y-6"
          >
            <div className="relative">
                <ProgressCircle percentage={progressPercent} size={180} strokeWidth={16} />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Trophy className="w-8 h-8 text-amber-500 opacity-20" />
                </div>
            </div>
            
            <div>
              <h2 className="text-3xl font-black text-zinc-900 dark:text-white uppercase tracking-tighter mb-1">
                {currentGoal.goal}
              </h2>
              <p className="text-zinc-500 font-bold text-lg leading-none">{currentGoal.targetAmount}</p>
            </div>
            
            <div className="w-full flex justify-between p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-3xl border border-zinc-100 dark:border-zinc-800">
              <div className="text-left">
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1">Time Left</p>
                <p className="font-black text-zinc-900 dark:text-white text-lg">{currentGoal.duration}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1">Status</p>
                <p className="font-black text-teal-600 text-lg">On Track</p>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-16 text-center text-zinc-400 bg-white dark:bg-zinc-900 rounded-[3rem] border-2 border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col items-center gap-4"
          >
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-3xl">
                <Target className="w-10 h-10 opacity-20" />
            </div>
            <p className="font-bold text-lg max-w-[200px]">{t('noGoals')}</p>
            <Link href="/chat" className="mt-2 px-6 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-full text-sm font-bold hover:bg-teal-600 hover:text-white transition-all">
                Start Planning
            </Link>
          </motion.div>
        )}

        {/* heatmap section */}
        <CommitmentHeatmap />

        {/* Milestones */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
                <Trophy className="w-4 h-4 text-amber-600" />
            </div>
            <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-[0.2em]">{t('milestones')}</h3>
          </div>
          
          <div className="grid gap-3">
            <MilestoneRow 
              label={language === 'hi' ? 'लक्ष्य निर्धारित और सुरक्षित' : 'Goal Defined & Secured'} 
              isCompleted={!!currentGoal} 
              txHash={currentGoal?.txHash}
            />
            <MilestoneRow 
              label={language === 'hi' ? 'योजना तैयार है' : 'Financial Plan Ready'} 
              isCompleted={!!currentGoal} 
            />
          </div>
        </div>

        {/* Past History */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg flex items-center justify-center">
                <History className="w-4 h-4 text-zinc-500" />
            </div>
            <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-[0.2em]">{t('history')}</h3>
          </div>
          {goals.slice(1).map((goal, i) => (
            <motion.div 
                key={i} 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-5 bg-white dark:bg-zinc-900 rounded-[2rem] border border-zinc-100 dark:border-zinc-800 flex justify-between items-center hover:shadow-xl transition-all group"
            >
              <div className="flex gap-4 items-center">
                <div className="w-12 h-12 bg-zinc-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center group-hover:bg-teal-600 transition-colors">
                    <Target className="w-5 h-5 text-zinc-400 group-hover:text-white" />
                </div>
                <div>
                    <p className="font-black text-zinc-900 dark:text-white">{goal.goal}</p>
                    <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">{new Date(goal.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-black text-teal-600 text-lg">{goal.targetAmount}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-2xl border-t border-zinc-100 dark:border-zinc-800 flex justify-around items-center rounded-t-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.05)] z-50">
        <Link href="/" className="p-4 text-zinc-400 hover:text-teal-600 transition-colors"><Home className="w-7 h-7" /></Link>
        <Link href="/chat" className="p-4 text-zinc-400 hover:text-teal-600 transition-colors"><Wallet className="w-7 h-7" /></Link>
        <div className="relative -mt-12">
            <div className="absolute inset-0 bg-teal-500 blur-2xl opacity-20 animate-pulse"></div>
            <Link href="/progress" className="relative p-5 bg-teal-600 text-white rounded-[2rem] shadow-2xl shadow-teal-500/40 flex items-center justify-center transition-transform hover:scale-110 active:scale-95">
                <Trophy className="w-10 h-10" />
            </Link>
        </div>
        <div className="w-14 h-14 flex items-center justify-center opacity-20"><History className="w-7 h-7" /></div>
        <div className="w-14 h-14 flex items-center justify-center opacity-20"><Wallet className="w-7 h-7" /></div>
      </nav>
    </div>
  );
}
