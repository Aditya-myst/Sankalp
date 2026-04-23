'use client';
import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import VoiceRecorder from '@/components/VoiceRecorder';
import ChatMessage from '@/components/ChatMessage';
import PlanCard from '@/components/PlanCard';
import ProductPlanCard from '@/components/ProductPlanCard';
import { motion, AnimatePresence } from 'framer-motion';
import { speak } from '@/utils/speech';
import { saveGoal } from '@/utils/storage';
import { hashGoal, commitGoalToChain } from '@/utils/blockchain';
import { addCommitDate } from '@/utils/heatmap';
import AAMockCard from '@/components/AAMockCard';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Send, Globe } from 'lucide-react';

interface Message {
    role: 'user' | 'bot';
    text: string;
    planData?: any;
    productData?: any;
}

export default function ChatPage() {
    const { language, t } = useLanguage();
    const [messages, setMessages] = useState<Message[]>([]);
    const [isListening, setIsListening] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showAA, setShowAA] = useState(false);
    const [inputText, setInputText] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    useEffect(() => {
        setMessages([{ role: 'bot', text: t('welcome') }]);
        speak(t('welcome'), language as any);
    }, [language]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleUserInput = async (text: string) => {
        if (!text.trim()) return;
        setMessages(prev => [...prev, { role: 'user', text }]);
        setIsLoading(true);

        try {
            const res = await fetch('/api/bedrock', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: text, language, history: messages })
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);

            const botMsg: Message = {
                role: 'bot',
                text: data.response,
                planData: data.plan || undefined,
                productData: data.productData || undefined,
            };
            setMessages(prev => [...prev, botMsg]);
            speak(data.response, language as any);

            if (data.plan || data.productData) {
                setTimeout(() => setShowAA(true), 1500);
            }
        } catch (error) {
            console.error(error);
            const errorMsg = language === 'hi' ? 'क्षमा करें, कुछ गड़बड़ हुई।' :
                            language === 'kn' ? 'ಕ್ಷಮಿಸಿ, ಏನೋ ತಪ್ಪಾಗಿದೆ.' :
                            'Sorry, something went wrong.';
            setMessages(prev => [...prev, { role: 'bot', text: errorMsg }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSend = () => {
        if (!inputText.trim()) return;
        handleUserInput(inputText.trim());
        setInputText('');
    };

    // Commit a goal-based plan
    const handleCommitGoal = async (plan: any) => {
        setIsLoading(true);
        try {
            const h = await hashGoal(plan.goal, plan.targetAmount);
            const result = await commitGoalToChain(h);
            saveGoal({ ...plan, ...result });
            addCommitDate(); // Record this commitment in heatmap
            const msg = language === 'hi' ? '🎉 आपका लक्ष्य सुरक्षित हो गया!' :
                        language === 'kn' ? '🎉 ನಿಮ್ಮ ಗುರಿ ಸುರಕ್ಷಿತವಾಗಿದೆ!' :
                        '🎉 Your goal is now secured!';
            setMessages(prev => [...prev, { role: 'bot', text: msg }]);
            speak(msg, language as any);
            setTimeout(() => router.push('/progress'), 2000);
        } catch (e) { console.error(e); }
        finally { setIsLoading(false); }
    };

    // Commit a product (FD/RD) — stored separately
    const handleCommitProduct = (productData: any) => {
        if (typeof window !== 'undefined') {
            const existing = JSON.parse(localStorage.getItem('sankalp_products') || '[]');
            existing.push({ ...productData, createdAt: new Date().toISOString() });
            localStorage.setItem('sankalp_products', JSON.stringify(existing));
            addCommitDate(); // Record commitment in heatmap
        }
        const msg = language === 'hi' ? `🎉 आपका ${productData.type.toUpperCase()} बुक हो गया! (सिम्युलेटेड)` :
                    language === 'kn' ? `🎉 ನಿಮ್ಮ ${productData.type.toUpperCase()} ಬುಕ್ ಆಗಿದೆ! (ಸಿಮ್ಯುಲೇಟೆಡ್)` :
                    `🎉 Your ${productData.type.toUpperCase()} has been booked! (Simulated)`;
        setMessages(prev => [...prev, { role: 'bot', text: msg }]);
        speak(msg, language as any);
    };

    const langLabel: Record<string, string> = { hi: 'हिन्दी', kn: 'ಕನ್ನಡ', bn: 'বাংলা', en: 'EN' };

    return (
        <div className="flex flex-col h-screen max-w-2xl mx-auto bg-zinc-50 dark:bg-zinc-950 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl sticky top-0 z-10">
                <button onClick={() => router.push('/')} className="p-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-2xl transition-colors">
                    <ArrowLeft className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
                </button>
                <div className="text-center">
                    <h1 className="font-black text-lg tracking-tight text-zinc-900 dark:text-white">{t('appName')}</h1>
                    <div className="flex items-center justify-center gap-2 mt-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">AI Assistant</span>
                    </div>
                </div>
                <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-bold text-zinc-600 dark:text-zinc-400">
                    <Globe className="w-3.5 h-3.5" />
                    {langLabel[language] || 'EN'}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5" style={{ scrollbarWidth: 'none' }}>
                <AnimatePresence>
                    {messages.map((msg, idx) => (
                        <motion.div key={idx} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                            <ChatMessage role={msg.role} text={msg.text} />
                            {msg.planData && (
                                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                                    <PlanCard data={msg.planData} onCommit={() => handleCommitGoal(msg.planData)} />
                                </motion.div>
                            )}
                            {msg.productData && (
                                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                                    <ProductPlanCard data={msg.productData} onCommit={() => handleCommitProduct(msg.productData)} />
                                </motion.div>
                            )}
                        </motion.div>
                    ))}
                    {showAA && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                            <AAMockCard onConsent={() => setShowAA(false)} onDecline={() => setShowAA(false)} />
                        </motion.div>
                    )}
                </AnimatePresence>
                {isLoading && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        </div>
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl rounded-tl-lg px-5 py-3.5 shadow-lg flex gap-1.5">
                            <span className="w-2 h-2 bg-zinc-300 dark:bg-zinc-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
                            <span className="w-2 h-2 bg-zinc-300 dark:bg-zinc-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
                            <span className="w-2 h-2 bg-zinc-300 dark:bg-zinc-600 rounded-full animate-bounce" />
                        </div>
                    </motion.div>
                )}
                <div ref={chatEndRef} className="h-2" />
            </div>

            {/* Input Area */}
            <div className="px-4 py-4 border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <div className="flex items-center gap-3">
                    <div className="flex-1 h-12 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 flex items-center px-4 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder={language === 'hi' ? 'अपना लक्ष्य लिखें या "FD 1 lakh 1 year"...' : language === 'kn' ? 'ನಿಮ್ಮ ಗುರಿ ಬರೆಯಿರಿ...' : 'Type goal or "FD 1 lakh 1 year"...'}
                            className="w-full bg-transparent border-none outline-none text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400"
                        />
                        <button onClick={handleSend} disabled={!inputText.trim()} className={`p-1.5 rounded-xl transition-all ${inputText.trim() ? 'text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30' : 'text-zinc-300 dark:text-zinc-600'}`}>
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                    <VoiceRecorder
                        onResult={handleUserInput}
                        language={language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : language === 'bn' ? 'bn-IN' : 'en-US'}
                        isListening={isListening}
                        setIsListening={setIsListening}
                    />
                </div>
            </div>
        </div>
    );
}