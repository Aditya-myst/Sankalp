import React from 'react';
import { Bot, User } from 'lucide-react';

interface ChatMessageProps {
    role: 'user' | 'bot';
    text: string;
}

export default function ChatMessage({ role, text }: ChatMessageProps) {
    const isBot = role === 'bot';

    // Parse text to detect option lines (A), B), etc.)
    const lines = text.split('\n');
    const hasOptions = lines.some(l => /^[A-D]\)/.test(l.trim()));

    return (
        <div className={`flex gap-3 ${isBot ? 'justify-start' : 'justify-end'}`}>
            {isBot && (
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shrink-0 mt-1 shadow-lg shadow-blue-500/20">
                    <Bot className="w-5 h-5 text-white" />
                </div>
            )}
            <div className={`max-w-[80%] rounded-[1.5rem] px-5 py-4 ${
                isBot 
                ? 'bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-lg text-zinc-800 dark:text-zinc-200 rounded-tl-lg' 
                : 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20 rounded-tr-lg'
            }`}>
                {hasOptions ? (
                    <div className="space-y-3">
                        {lines.map((line, i) => {
                            const trimmed = line.trim();
                            if (!trimmed) return null;
                            const isOption = /^[A-D]\)/.test(trimmed);
                            if (isOption) {
                                return (
                                    <div key={i} className={`px-4 py-3 rounded-2xl border transition-all cursor-pointer hover:scale-[1.02] active:scale-95 ${
                                        isBot 
                                        ? 'border-zinc-200 dark:border-zinc-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 dark:hover:border-blue-700' 
                                        : 'border-white/20 hover:bg-white/10'
                                    }`}>
                                        <p className="text-sm font-semibold leading-relaxed">{trimmed}</p>
                                    </div>
                                );
                            }
                            return <p key={i} className="text-sm leading-relaxed">{trimmed}</p>;
                        })}
                    </div>
                ) : (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{text}</p>
                )}
            </div>
            {!isBot && (
                <div className="w-9 h-9 rounded-2xl bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
                </div>
            )}
        </div>
    );
}
