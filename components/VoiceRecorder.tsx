'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, AlertTriangle } from 'lucide-react';
import { isSpeechRecognitionSupported, getBrowserName, getSpeechUnsupportedMessage } from '@/utils/browserCheck';

interface VoiceRecorderProps {
    onResult: (text: string) => void;
    language: string;
    isListening: boolean;
    setIsListening: (val: boolean) => void;
}

export default function VoiceRecorder({ onResult, language, isListening, setIsListening }: VoiceRecorderProps) {
    const [recognition, setRecognition] = useState<any>(null);
    const [supported, setSupported] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        if (typeof window === 'undefined') return;

        // Check support first
        if (!isSpeechRecognitionSupported()) {
            setSupported(false);
            setErrorMsg(getSpeechUnsupportedMessage(getBrowserName()));
            return;
        }

        try {
            const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            const recog = new SR();
            recog.lang = language;
            recog.continuous = false;
            recog.interimResults = false;

            recog.onresult = (event: any) => {
                const text = event.results[0][0].transcript;
                onResult(text);
                setIsListening(false);
            };
            recog.onerror = (e: any) => {
                console.warn('Speech recognition error:', e.error);
                setIsListening(false);
                if (e.error === 'not-allowed') {
                    setSupported(false);
                    setErrorMsg('Microphone access was denied. Please allow it in browser settings, or type your goal below.');
                }
            };
            recog.onend = () => setIsListening(false);
            setRecognition(recog);
        } catch (err) {
            console.warn('Speech recognition init failed:', err);
            setSupported(false);
            setErrorMsg(getSpeechUnsupportedMessage(getBrowserName()));
        }
    }, [language]);

    const toggleListening = useCallback(() => {
        if (!supported || !recognition) return;
        try {
            if (isListening) {
                recognition.stop();
            } else {
                recognition.start();
                setIsListening(true);
            }
        } catch (err) {
            console.warn('Speech toggle error:', err);
            setIsListening(false);
        }
    }, [recognition, isListening, supported]);

    // Unsupported state — show warning icon
    if (!supported) {
        return (
            <div className="relative group">
                <div className="w-14 h-14 rounded-2xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center cursor-not-allowed opacity-60">
                    <MicOff className="w-6 h-6 text-zinc-400" />
                </div>
                {/* Tooltip */}
                <div className="absolute bottom-full right-0 mb-2 w-72 p-3 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-2xl text-xs text-amber-800 dark:text-amber-300 font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl z-50">
                    <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{errorMsg}</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative">
            {isListening && (
                <div className="absolute inset-0 bg-red-500 blur-xl opacity-30 animate-pulse rounded-full" />
            )}
            <motion.button
                onClick={toggleListening}
                className={`relative w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-all ${
                    isListening
                        ? 'bg-red-500 shadow-red-500/30'
                        : 'bg-gradient-to-br from-blue-600 to-indigo-700 shadow-blue-500/30 hover:shadow-blue-500/50'
                }`}
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.05 }}
            >
                {isListening ? (
                    <MicOff className="w-6 h-6 text-white" />
                ) : (
                    <Mic className="w-6 h-6 text-white" />
                )}
            </motion.button>
        </div>
    );
}