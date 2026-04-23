'use client';
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { generateHeatmapGrid, getCommitDates } from '@/utils/heatmap';

export default function CommitmentHeatmap() {
    const [grid, setGrid] = useState<{ date: string; level: number }[][]>([]);
    const [totalCommits, setTotalCommits] = useState(0);

    useEffect(() => {
        const g = generateHeatmapGrid(15);
        setGrid(g);
        setTotalCommits(getCommitDates().length);
    }, []);

    const getColor = (level: number) => {
        if (level === -1) return 'bg-transparent'; // future
        switch (level) {
            case 0: return 'bg-zinc-100 dark:bg-zinc-800/50';
            case 1: return 'bg-teal-300 dark:bg-teal-700/60';
            case 2: return 'bg-teal-500 dark:bg-teal-500';
            case 3: return 'bg-teal-700 dark:bg-teal-400';
            case 4: return 'bg-teal-900 dark:bg-teal-300';
            default: return 'bg-zinc-100 dark:bg-zinc-800';
        }
    };

    return (
        <div className="w-full p-6 bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-100 dark:border-zinc-800 shadow-xl space-y-4">
            <div className="flex justify-between items-center px-2">
                <div>
                    <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-widest">Goal Commitment</h3>
                    <p className="text-[10px] text-zinc-400 font-bold mt-0.5">
                        {totalCommits === 0 
                            ? 'No commitments yet — start your journey!' 
                            : `${totalCommits} commitment${totalCommits > 1 ? 's' : ''} made`
                        }
                    </p>
                </div>
                <div className="flex gap-1 items-center">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase mr-1">Less</span>
                    {[0, 1, 2, 3, 4].map(l => (
                        <div key={l} className={`w-3 h-3 rounded-sm ${getColor(l)}`} />
                    ))}
                    <span className="text-[10px] text-zinc-400 font-bold uppercase ml-1">More</span>
                </div>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
                {grid.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1.5 flex-shrink-0">
                        {week.map((day, dIdx) => (
                            <motion.div
                                key={dIdx}
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: (wIdx * 7 + dIdx) * 0.003 }}
                                className={`w-4 h-4 rounded-[4px] ${getColor(day.level)} transition-colors ${day.level > 0 ? 'cursor-pointer' : ''}`}
                                title={day.level > 0 ? `Committed on ${day.date}` : day.level === -1 ? '' : day.date}
                            />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
