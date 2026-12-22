import { useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { speechChunks } from '@/lib/speech';

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith('en'));
  return (
    english.find((voice) => voice.default) ??
    english.find((voice) => /samantha|daniel|aria|google us english/i.test(voice.name)) ??
    english[0] ??
    null
  );
}

/**
 * Reads text out loud with the system speech synthesizer. It is free and works
 * offline on macOS and in most browsers. The button hides itself when speech
 * is not available.
 */
export function ReadAloudButton({ text, label = 'Listen' }: { text: string; label?: string }) {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [speaking, setSpeaking] = useState(false);
  const sessionRef = useRef(0);

  // Stop reading when the text changes (for example after moving to another step).
  useEffect(() => {
    if (!supported) return;
    sessionRef.current += 1;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [text, supported]);

  useEffect(() => {
    if (!supported) return;
    return () => {
      sessionRef.current += 1;
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  if (!supported) return null;

  const stop = () => {
    sessionRef.current += 1;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const toggle = () => {
    if (speaking) {
      stop();
      return;
    }
    const chunks = speechChunks(text);
    if (chunks.length === 0) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const session = sessionRef.current + 1;
    sessionRef.current = session;
    const voice = pickVoice();
    let remaining = chunks.length;
    for (const chunk of chunks) {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = voice?.lang || 'en-US';
      utterance.rate = 0.98;
      if (voice) utterance.voice = voice;
      const finish = () => {
        if (sessionRef.current !== session) return;
        remaining -= 1;
        if (remaining <= 0) setSpeaking(false);
      };
      utterance.onend = finish;
      utterance.onerror = finish;
      synth.speak(utterance);
    }
    setSpeaking(true);
  };

  return (
    <Button
      variant={speaking ? 'secondary' : 'ghost'}
      size="sm"
      onClick={toggle}
      aria-pressed={speaking}
      title={speaking ? 'Stop reading' : 'Read this out loud'}
    >
      {speaking ? <Square className="h-3.5 w-3.5" aria-hidden="true" /> : <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />}
      {speaking ? 'Stop' : label}
    </Button>
  );
}
