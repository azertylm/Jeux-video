import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function useVoiceDictation(onNotify: (message: string) => void) {
  const [listeningField, setListeningField] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const supported = typeof window !== 'undefined' && getSpeechRecognitionCtor() !== null;

  const stopDictation = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setListeningField(null);
  }, []);

  const toggleDictation = useCallback(
    (fieldId: string, onTranscript: (spokenText: string) => void) => {
      if (listeningField === fieldId) {
        stopDictation();
        onNotify('Dictée vocale arrêtée.');
        return;
      }

      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        onNotify('Dictée vocale indisponible sur ce navigateur : vous pouvez saisir le texte au clavier.');
        return;
      }

      stopDictation();

      try {
        const rec = new Ctor();
        rec.lang = 'fr-FR';
        rec.interimResults = false;
        rec.continuous = false;

        rec.onresult = (event) => {
          let spoken = '';
          for (let i = 0; i < event.results.length; i++) {
            const first = event.results[i]?.[0];
            if (first?.transcript) {
              spoken += (spoken ? ' ' : '') + first.transcript.trim();
            }
          }
          if (spoken) {
            onTranscript(spoken);
            onNotify('Texte dicté ajouté avec succès.');
          }
        };

        rec.onerror = () => {
          setListeningField(null);
          onNotify('Micro non autorisé ou inaudible : vérifiez la permission micro du navigateur.');
        };

        rec.onend = () => {
          setListeningField(null);
          recognitionRef.current = null;
        };

        recognitionRef.current = rec;
        setListeningField(fieldId);
        onNotify('Écoute en cours… parlez naturellement en français.');
        rec.start();
      } catch {
        setListeningField(null);
        onNotify('Impossible de démarrer la dictée vocale sur cet appareil.');
      }
    },
    [listeningField, onNotify, stopDictation]
  );

  useEffect(() => {
    return () => stopDictation();
  }, [stopDictation]);

  return { listeningField, supported, toggleDictation, stopDictation };
}

export function useVoiceReader(onNotify: (message: string) => void) {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopReading = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const toggleRead = useCallback(
    (id: string, text: string) => {
      if (!supported) {
        onNotify('La lecture audio n’est pas prise en charge par ce navigateur.');
        return;
      }

      if (speakingId === id) {
        stopReading();
        onNotify('Lecture audio arrêtée.');
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR';
      utterance.rate = 0.98;
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
      onNotify('Lecture audio de l’étape démarrée.');
    },
    [onNotify, speakingId, stopReading, supported]
  );

  useEffect(() => {
    return () => stopReading();
  }, [stopReading]);

  return { speakingId, supported, toggleRead, stopReading };
}
