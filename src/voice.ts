import { useCallback, useEffect, useRef, useState } from 'react';
import { type L, type Lang, tagOf } from './i18n';

/** Voix commune d'Alphabette (alphabette-audio.js, chargée par la barre) : français et anglais seulement. */
interface AbAudio {
  play(t: string, id: string, o: { langue: 'fr' | 'en'; onFin?: () => void }): void;
  stop(): void;
  cancelOrigine?: () => void;
}
const ab = () => (window as unknown as { alphabetteAudio?: AbAudio }).alphabetteAudio;
const ID = 'atelier-jeu-ia';

export function useReader(L: L, lang: Lang, say: (m: string) => void) {
  const [on, setOn] = useState<string | null>(null);
  const run = useRef(0);
  const stop = useCallback(() => {
    run.current++;
    ab()?.stop();
    try { (ab()?.cancelOrigine ?? (() => window.speechSynthesis?.cancel()))(); } catch { /* rien */ }
    setOn(null);
  }, []);
  const toggle = useCallback((id: string, text: string) => {
    const was = on === id;
    stop();
    if (was) return say(L.ui.readStop);
    const me = run.current, end = () => { if (me === run.current) setOn(null); };
    const a = ab();
    if (a && (lang === 'fr' || lang === 'en')) {
      a.play(text, ID, { langue: lang, onFin: end });
      setOn(id);
      return say(L.ui.reading);
    }
    const synth = window.speechSynthesis;
    if (!synth) return say(L.ui.noRead);
    const tag = tagOf(lang), voices = synth.getVoices();
    const voice = voices.find((v) => v.lang.replace('_', '-') === tag) ?? voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    // Phrase par phrase : certains navigateurs coupent les lectures longues.
    const parts = text.match(/[^.!?…]+[.!?…]*\s*/g) ?? [text];
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = tag; u.rate = 0.98;
      if (voice) u.voice = voice;
      if (i === parts.length - 1) u.onend = end;
      u.onerror = end;
      (u as SpeechSynthesisUtterance & { __ab?: boolean }).__ab = true; // voix de l'appareil : la voix commune ne parle que français et anglais
      synth.speak(u);
    });
    setOn(id);
    say(voice || !voices.length ? L.ui.reading : L.ui.noVoice);
  }, [on, L, lang, say, stop]);
  useEffect(() => {
    // Lecture arrêtée depuis la barre du haut : nos boutons reviennent à « Écouter ».
    const h = (e: Event) => { if ((e as CustomEvent<{ etat?: string }>).detail?.etat === 'repos' && (lang === 'fr' || lang === 'en')) setOn(null); };
    window.addEventListener('alphabette:audio', h);
    return () => { window.removeEventListener('alphabette:audio', h); stop(); };
  }, [lang, stop]);
  return { on, toggle, stop };
}

interface Rec { lang: string; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start(): void; stop(): void }
export function useDictation(L: L, lang: Lang, say: (m: string) => void) {
  const [on, setOn] = useState<string | null>(null);
  const rec = useRef<Rec | null>(null);
  const stop = useCallback(() => { const r = rec.current; rec.current = null; setOn(null); try { r?.stop(); } catch { /* déjà arrêté */ } }, []);
  const toggle = useCallback((id: string, add: (t: string) => void) => {
    if (on) stop();
    if (on === id) return say(L.ui.dictOff);
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!C) return say(L.ui.dictNo);
    try {
      const r = new C();
      r.lang = tagOf(lang);
      r.onresult = (e) => {
        const t = Array.from(e.results).map((x) => x[0]?.transcript.trim() ?? '').join(' ').trim();
        if (t) { add(t); say(L.ui.dictOk); }
      };
      r.onerror = () => { if (rec.current === r) { say(L.ui.dictErr); setOn(null); } };
      r.onend = () => { if (rec.current === r) { rec.current = null; setOn(null); } };
      rec.current = r;
      r.start(); setOn(id); say(L.ui.dictOn);
    } catch { setOn(null); say(L.ui.dictErr); }
  }, [on, L, lang, say, stop]);
  useEffect(() => stop, [stop, lang]);
  return { on, toggle };
}
