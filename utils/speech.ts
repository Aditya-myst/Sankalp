/**
 * Text-to-Speech (TTS) helpers for Sankalp
 */

export function speak(text: string, language: 'hi' | 'en' | 'kn' | 'bn' | 'bho' = 'hi') {
  if (typeof window === 'undefined') return;

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Mapping language to BCP47 codes
  const langMap: Record<string, string> = {
    hi: 'hi-IN',
    kn: 'kn-IN',
    bn: 'bn-IN',
    en: 'en-IN',
    bho: 'hi-IN', // Fallback for Bhojpuri as most TTS engines don't support it natively
  };

  utterance.lang = langMap[language] || 'hi-IN';
  utterance.rate = 0.9; // Slightly slower for clarity
  utterance.pitch = 1.0;

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window === 'undefined') return;
  window.speechSynthesis.cancel();
}
