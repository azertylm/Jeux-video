import { createContext, Fragment, useContext } from 'react';
import type fr from './locales/fr.json';

/** Le français fait référence : tests/i18n.mjs refuse la construction si une langue s'en écarte. */
export type L = typeof fr;
export const LANGS = [
  { id: 'fr', name: 'Français', tag: 'fr-FR' },
  { id: 'en', name: 'English', tag: 'en-US' },
  { id: 'es', name: 'Español', tag: 'es-ES' },
  { id: 'de', name: 'Deutsch', tag: 'de-DE' },
  { id: 'pt', name: 'Português', tag: 'pt-BR' },
  { id: 'it', name: 'Italiano', tag: 'it-IT' },
] as const;
export type Lang = (typeof LANGS)[number]['id'];
export const LANG_KEY = 'ab_atelier_jeu_ia_lang';
export const tagOf = (l: Lang) => LANGS.find((x) => x.id === l)!.tag;

const files = import.meta.glob<{ default: L }>('./locales/*.json');
export const loadLocale = async (l: Lang): Promise<L> => (await files[`./locales/${l}.json`]()).default;

const known = (x: unknown): Lang | null => LANGS.find((l) => l.id === x)?.id ?? null;
export function firstLang(): Lang {
  try {
    const saved = known(localStorage.getItem(LANG_KEY));
    if (saved) return saved;
  } catch { /* stockage refusé */ }
  return known((navigator.language || 'fr').slice(0, 2).toLowerCase()) ?? 'fr';
}

/** Remplace {x} en une seule passe : un texte saisi qui contient des accolades n'est jamais réinterprété. */
export const f = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));

export const Ctx = createContext<{ L: L; O: L; lang: Lang; out: Lang }>(null as never);
export const useT = () => useContext(Ctx);

/** Mise en forme légère des textes : **gras** et `code`. */
export function Rich({ t }: { t: string }) {
  return (
    <>
      {t.split(/(\*\*.+?\*\*|`[^`]+`)/g).map((p, i) =>
        p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  );
}
export const plain = (t: string) => t.replace(/\*\*|`/g, '');
