'use client';
import Link from "next/link";
import { MessageSquare, Mic, Globe, Target, Sparkles, ChevronDown, ArrowRight, ShieldCheck, HeartPulse } from "lucide-react";
import { useLanguage } from "./context/LanguageContext";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";


export default function Home() {
  const { language, setLanguage, t } = useLanguage();
  const [showLangMenu, setShowLangMenu] = useState(false);

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'kn', label: 'ಕನ್ನಡ' },
    { code: 'bn', label: 'বাংলা' }
  ] as const;

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 font-sans selection:bg-blue-100 dark:selection:bg-blue-900 transition-colors duration-700 overflow-x-hidden">
      {/* Premium Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-400/10 blur-[120px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-teal-400/10 blur-[120px] rounded-full animate-pulse [animation-delay:2s]"></div>
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 w-full p-6 flex justify-between items-center z-50 backdrop-blur-xl bg-white/50 dark:bg-zinc-950/50 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/30 text-white font-black text-2xl">
            S
          </div>
          <span className="font-black text-3xl tracking-tighter text-zinc-900 dark:text-white uppercase">{t('appName')}</span>
        </div>

        <div className="relative">
          <button 
            onClick={() => setShowLangMenu(!showLangMenu)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-white dark:hover:bg-zinc-900 transition-all font-bold text-sm shadow-sm"
          >
            <Globe className="w-4 h-4 text-blue-600" />
            {languages.find(l => l.code === language)?.label}
            <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showLangMenu ? 'rotate-180' : ''}`} />
          </button>
          
          <AnimatePresence>
            {showLangMenu && (
              <motion.div 
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                className="absolute right-0 mt-3 w-48 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[2rem] shadow-2xl overflow-hidden py-2"
              >
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setShowLangMenu(false);
                    }}
                    className={`w-full text-left px-5 py-3 text-sm hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors flex items-center justify-between ${
                      language === lang.code ? 'text-blue-600 font-black' : 'text-zinc-600 dark:text-zinc-400 font-bold'
                    }`}
                  >
                    {lang.label}
                    {language === lang.code && <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-40 pb-40 relative">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Column: Text */}
          <div className="flex flex-col items-start text-left space-y-10">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-black border border-blue-100 dark:border-blue-800 uppercase tracking-widest"
            >
              <Sparkles className="w-4 h-4" />
              <span>Voted #1 Vernacular AI Advisor 2026</span>
            </motion.div>
            
            <div className="space-y-6">
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-6xl md:text-8xl font-black tracking-tight text-zinc-900 dark:text-white leading-[0.95]"
              >
                Your Voice,<br />
                <span className="text-blue-600 relative">
                  Your Future.
                  <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 20" fill="none">
                    <path d="M5 15Q150 0 295 15" stroke="currentColor" strokeWidth="8" strokeLinecap="round" opacity="0.2" />
                  </svg>
                </span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="max-w-xl text-xl text-zinc-500 dark:text-zinc-400 leading-relaxed font-semibold"
              >
                Sankalp brings world-class financial planning to every Indian home. Speak in your mother tongue, and let our AI build your legacy.
              </motion.p>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto"
            >
              <Link
                href="/chat"
                className="px-12 py-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black rounded-[2.5rem] transition-all shadow-[0_20px_50px_rgba(37,99,235,0.3)] hover:scale-105 active:scale-95 flex items-center justify-center gap-4 text-xl group"
              >
                {t('journey')}
                <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
              </Link>
              <div className="flex -space-x-4 items-center pl-4">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-12 h-12 rounded-full border-4 border-white dark:border-zinc-950 bg-zinc-200 dark:bg-zinc-800 overflow-hidden shadow-xl">
                    <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" />
                  </div>
                ))}
                <div className="pl-8">
                  <p className="text-sm font-black text-zinc-900 dark:text-white">50,000+</p>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase">Happy Families</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: RELATABLE IMAGE */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: "spring", duration: 1.5 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-blue-600 blur-[100px] opacity-20 animate-pulse"></div>
            <div className="relative rounded-[3rem] p-4 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-3xl border border-white/20 shadow-2xl overflow-hidden ring-1 ring-zinc-900/5">
                <img 
                  src="/hero.png" 
                  alt="Sankalp Premium Assistant" 
                  className="rounded-[2.5rem] w-full h-auto object-cover transform hover:scale-105 transition-transform duration-1000"
                />
                
                {/* Floating Stats Card in Hero */}
                <motion.div 
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute bottom-8 left-8 p-6 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-2xl rounded-[2rem] shadow-2xl border border-white/20 flex items-center gap-4"
                >
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center">
                    <HeartPulse className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Active Plan</p>
                    <p className="text-lg font-black text-zinc-900 dark:text-white">98% Success Rate</p>
                  </div>
                </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Features Section */}
        <div className="mt-64 space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-4xl md:text-5xl font-black text-zinc-900 dark:text-white uppercase tracking-tighter">Engineered for Inclusion</h2>
            <p className="text-zinc-500 font-bold max-w-2xl mx-auto">Sankalp isn't just an app; it's a financial revolution in your pocket.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            <FeatureCard 
              icon={<ShieldCheck className="w-10 h-10" />}
              title="State Secured"
              description="Your goals are cryptographically secured on the Polygon network for permanent tracking."
            />
            <FeatureCard 
              icon={<Globe className="w-10 h-10" />}
              title="Vernacular AI"
              description="Speak in Hindi, Kannada, Bengali or English. Our AI natively understands your local nuances."
            />
            <FeatureCard 
              icon={<Target className="w-10 h-10" />}
              title="Zero Jargon"
              description="We explain finance in terms of land, gold, and family goals. No confusing charts."
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-20 border-t border-zinc-100 dark:border-zinc-800 text-center">
        <p className="text-xs font-black text-zinc-400 uppercase tracking-widest">© 2026 Sankalp Technologies • Built with Love for India</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div 
      whileHover={{ y: -20, rotate: 2 }}
      className="p-12 rounded-[3.5rem] bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 space-y-8 transition-all hover:shadow-[0_40px_80px_rgba(0,0,0,0.05)] text-left group"
    >
      <div className="w-20 h-20 bg-white dark:bg-zinc-800 rounded-[2rem] flex items-center justify-center border border-zinc-200 dark:border-zinc-700 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-xl group-hover:shadow-blue-500/40">
        {icon}
      </div>
      <div>
        <h3 className="text-3xl font-black text-zinc-900 dark:text-white mb-4 tracking-tighter uppercase">{title}</h3>
        <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed font-bold">{description}</p>
      </div>
      <div className="pt-4 flex items-center gap-2 text-blue-600 font-black text-sm opacity-0 group-hover:opacity-100 transition-opacity">
        LEARN MORE <ArrowRight className="w-4 h-4" />
      </div>
    </motion.div>
  );
}
