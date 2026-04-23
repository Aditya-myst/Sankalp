// utils/browserCheck.ts
// Detects browser capabilities for speech recognition

export function isSpeechRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    return !!SR;
}

export function getBrowserName(): string {
    if (typeof navigator === 'undefined') return 'unknown';
    const ua = navigator.userAgent;
    // Brave sets navigator.brave
    if ((navigator as any).brave && typeof (navigator as any).brave.isBrave === 'function') return 'brave';
    if (ua.includes('Edg/')) return 'edge';
    if (ua.includes('Chrome/') && !ua.includes('Edg/')) return 'chrome';
    if (ua.includes('Firefox/')) return 'firefox';
    if (ua.includes('Safari/') && !ua.includes('Chrome/')) return 'safari';
    return 'unknown';
}

export function isBraveBrowser(): boolean {
    return getBrowserName() === 'brave';
}

export function getSpeechUnsupportedMessage(browserName: string): string {
    if (browserName === 'brave') {
        return 'Brave browser blocks microphone by default. Go to brave://settings/privacy → allow microphone, or use Chrome/Edge. You can type below instead.';
    }
    return 'Voice input is not available in your browser. Please use Chrome or Edge for voice, or type your goal below.';
}
