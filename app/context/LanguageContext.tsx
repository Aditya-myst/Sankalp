'use client';
import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'hi' | 'kn' | 'en' | 'bn';

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
    hi: {
        appName: 'संकल्प',
        welcome: 'नमस्ते! आज आपकी आर्थिक आज़ादी का पहला दिन है। आप किस तरह का भविष्य बनाना चाहते हैं? (जैसे: बच्चों की पढ़ाई, नया घर, या रिटायरमेंट)',
        start: 'अपना लक्ष्य बोलिए',
        noSales: 'कोई सेल्स कॉल नहीं। पूरा नियंत्रण आपके पास।',
        journey: 'अपनी यात्रा शुरू करें',
        features: 'विशेषताएं',
        voiceFirst: 'आवाज पहले',
        vernacular: 'स्थानीय भाषा',
        goalDriven: 'लक्षय केंद्रित',
        trackTitle: 'प्रगति ट्रैक करें',
        milestones: 'पड़ाव',
        history: 'इतिहास',
        noGoals: 'कोई सक्रिय लक्ष्य नहीं मिला। संकल्प से बात करना शुरू करें!',
        dayCount: 'दिन %d',
    },
    kn: {
        appName: 'ಸಂಕಲ್ಪ',
        welcome: 'ನಮಸ್ತೆ! ಇಂದು ನಿಮ್ಮ ಆರ್ಥಿಕ ಸ್ವಾತಂತ್ರ್ಯದ ಮೊದಲ ದಿನ. ನೀವು ಯಾವ ರೀತಿಯ ಭವಿಷ್ಯವನ್ನು ನಿರ್ಮಿಸಲು ಬಯಸುತ್ತೀರಿ? (ಉದಾಹರಣೆಗೆ: ಮಕ್ಕಳ ಶಿಕ್ಷಣ, ಹೊಸ ಮನೆ)',
        start: 'ನಿಮ್ಮ ಗುರಿಯನ್ನು ತಿಳಿಸಿ',
        noSales: 'ಯಾವುದೇ ಮಾರಾಟ ಕರೆಗಳಿಲ್ಲ. ಸಂಪೂರ್ಣ ನಿಯಂತ್ರಣ ನಿಮ್ಮದು.',
        journey: 'ನಿಮ್ಮ ಪ್ರಯಾಣವನ್ನು ಪ್ರಾರಂಭಿಸಿ',
        features: 'ವಿಶೇಷತೆಗಳು',
        voiceFirst: 'ಧ್ವನಿ ಮೊದಲು',
        vernacular: 'ಸ್ಥಾನೀಯ ಭಾಷೆ',
        goalDriven: 'ಗುರಿ ಆಧಾರಿತ',
        trackTitle: 'ಪ್ರಗತಿ ಪಥ',
        milestones: 'ಮೈಲಿಗಲ್ಲುಗಳು',
        history: 'ಇತಿಹಾಸ',
        noGoals: 'ಯಾವುದೇ ಸಕ್ರಿಯ ಗುರಿ ಕಂಡುಬಂದಿಲ್ಲ. ಸಂಕಲ್ಪ ಜೊತೆ ಮಾತು ಪ್ರಾರಂಭಿಸಿ!',
        dayCount: 'ದಿನ %d',
    },
    en: {
        appName: 'Sankalp',
        welcome: "Hello! Today is Day 1 of your journey to financial freedom. What kind of future are you dreaming of? (e.g., Children's education, a new home, or retirement)",
        start: 'Speak your goal',
        noSales: 'No sales calls. Full control with you.',
        journey: 'Start Your Journey',
        features: 'Features',
        voiceFirst: 'Voice First',
        vernacular: 'Vernacular Support',
        goalDriven: 'Goal Driven',
        trackTitle: 'Track Progress',
        milestones: 'Milestones',
        history: 'History',
        noGoals: 'No active goals found. Start talking to Sankalp!',
        dayCount: 'Day %d',
    },
    bn: {
        appName: 'সঙ্কল্প',
        welcome: 'নমস্তে! আমি সঙ্কল্প সহকারী। আপনার লক্ষ্য বলুন - যেমন "মেয়ের বিয়ের জন্য ১০ লক্ষ"।',
        start: 'আপনার লক্ষ্য বলুন',
        noSales: 'কোনো সেলস কল নেই। সম্পূর্ণ নিয়ন্ত্রণ আপনার হাতে।',
        journey: 'আপনার যাত্রা শুরু করুন',
        features: 'বৈশিষ্ট্য',
        voiceFirst: 'ভয়েস আগে',
        vernacular: 'বাংলা সমর্থন',
        goalDriven: 'লক্ষ্য চালিত',
    },
};

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguage] = useState<Language>('hi');

    const t = (key: string) => translations[language][key] || key;

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) throw new Error('useLanguage must be used within LanguageProvider');
    return context;
}