import { useCallback, useEffect, useRef, useState } from 'react';
import { getLangKey, TRANSLATIONS } from '../data/crops';
import type { LanguageCode, VoiceProvider, VoiceState } from '../types/mandi';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

interface UseVoiceAssistantOptions {
  language: LanguageCode;
  voiceOutputEnabled: boolean;
  getCurrentText: () => string;
  onTranscriptChange: (nextText: string) => void;
  onSpeechComplete: (finalText: string) => void;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error('Failed to encode audio'));
    reader.readAsDataURL(blob);
  });
}

export function useVoiceAssistant({
  language,
  voiceOutputEnabled,
  getCurrentText,
  onTranscriptChange,
  onSpeechComplete
}: UseVoiceAssistantOptions) {
  const t = TRANSLATIONS[getLangKey(language)];
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [hint, setHint] = useState<string>(t.hintDefault);
  const [whisperConfigured, setWhisperConfigured] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const lastErrorRef = useRef<string | null>(null);
  const latestTextRef = useRef<string>('');
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  const hasBrowserSR =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const provider: VoiceProvider = hasBrowserSR
    ? 'browser'
    : whisperConfigured
      ? 'whisper'
      : 'unsupported';

  useEffect(() => {
    setHint(t.hintDefault);
  }, [language, t.hintDefault]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  useEffect(() => {
    fetch('/api/health')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && typeof data.whisperConfigured === 'boolean') {
          setWhisperConfigured(data.whisperConfigured);
        }
      })
      .catch(() => {
        // Offline or dev mode without backend; browser SpeechRecognition still works.
      });
  }, []);

  const speak = useCallback(
    (text: string, force = false) => {
      if (!voiceOutputEnabled && !force) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language;
      utterance.rate = 0.92;
      const voices = voicesRef.current.length ? voicesRef.current : window.speechSynthesis.getVoices();
      const langPrefix = language.slice(0, 2).toLowerCase();
      const match =
        voices.find(v => v.lang.toLowerCase() === language.toLowerCase()) ??
        voices.find(v => v.lang.toLowerCase().startsWith(langPrefix));
      if (match) utterance.voice = match;
      window.speechSynthesis.speak(utterance);
    },
    [language, voiceOutputEnabled]
  );

  const getErrorMessage = useCallback(
    (code: string) => {
      if (code === 'not-allowed' || code === 'service-not-allowed') return t.micDenied;
      if (code === 'no-speech') return t.micNoSpeech;
      if (code === 'audio-capture') return t.micNoDevice;
      if (code === 'network') return t.micNetwork;
      return `${t.micError} (${code})`;
    },
    [t]
  );

  const startWhisperRecording = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceState('error');
      setHint(t.micUnsupported);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = e => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach(track => track.stop());
        setVoiceState('transcribing');
        setHint(t.transcribing);

        try {
          const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          const base64 = await blobToBase64(blob);
          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: blob.type,
              language: language.slice(0, 2)
            })
          });
          const data = await res.json();
          if (!res.ok || !data.text) {
            throw new Error(data.error || 'Transcription failed');
          }
          const prefix = getCurrentText().trim();
          const combined = prefix ? `${prefix} ${data.text.trim()}` : data.text.trim();
          onTranscriptChange(combined);
          setVoiceState('idle');
          setHint(t.transcribed);
          onSpeechComplete(combined);
        } catch {
          setVoiceState('error');
          setHint(t.micError);
        }
      };

      recorder.start();
      setVoiceState('listening');
      setHint(t.listen);
    } catch {
      setVoiceState('error');
      setHint(t.micDenied);
    }
  }, [getCurrentText, language, onSpeechComplete, onTranscriptChange, t]);

  const toggleListening = useCallback(() => {
    if (voiceState === 'listening') {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      } else if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (whisperConfigured) {
        void startWhisperRecording();
      } else {
        setVoiceState('error');
        setHint(t.micUnsupported);
      }
      return;
    }

    try {
      lastErrorRef.current = null;
      const prefix = getCurrentText().trim();
      latestTextRef.current = prefix;

      const recognition = new SR();
      recognitionRef.current = recognition;
      recognition.lang = language;
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setVoiceState('listening');
        setHint(t.listen);
      };

      recognition.onerror = event => {
        lastErrorRef.current = event.error;
        setVoiceState('error');
        if (event.error === 'network' && whisperConfigured) {
          recognitionRef.current = null;
          void startWhisperRecording();
          return;
        }
        if (event.error !== 'aborted') {
          setHint(getErrorMessage(event.error));
        }
      };

      recognition.onresult = event => {
        let finalText = '';
        let interimText = '';
        for (let i = 0; i < event.results.length; i++) {
          const segment = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalText += segment + ' ';
          } else {
            interimText += segment;
          }
        }
        const spoken = (finalText + interimText).trim();
        const combined = prefix && spoken ? `${prefix} ${spoken}` : spoken || prefix;
        latestTextRef.current = combined;
        onTranscriptChange(combined);
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        setVoiceState('idle');
        const finalValue = latestTextRef.current.trim();
        if (!lastErrorRef.current && finalValue) {
          setHint(t.transcribed);
          onSpeechComplete(finalValue);
        } else if (!lastErrorRef.current && !finalValue) {
          setHint(t.empty);
        }
      };

      recognition.start();
    } catch {
      setVoiceState('error');
      setHint(t.micError);
    }
  }, [
    getCurrentText,
    getErrorMessage,
    language,
    onSpeechComplete,
    onTranscriptChange,
    startWhisperRecording,
    t,
    voiceState,
    whisperConfigured
  ]);

  return {
    voiceState,
    hint,
    provider,
    toggleListening,
    speak,
    setHint
  };
}
