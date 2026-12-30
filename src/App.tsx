import { BookOpen, FileText, ListChecks, MessageSquareText, Route, Wrench } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Ctx, type L, LANG_KEY, LANGS, type Lang, loadLocale } from './i18n';
import { load, relang, type S, save } from './state';
import { type App as AppT, AppCtx } from './ui';
import { useDictation, useReader } from './voice';
import { Path } from './tabs/Path';
import { Questions } from './tabs/Questions';
import { Guide } from './tabs/Guide';
import { Tools } from './tabs/Tools';
import { Docs, PrintSheet } from './tabs/Docs';
import { Infos } from './tabs/Infos';

const ICONS = [Route, MessageSquareText, ListChecks, Wrench, FileText, BookOpen];

/** Suit data-ab-theme, posé par la barre commune : aucun autre bouton jour/nuit dans l'appli. */
function useTheme() {
  useLayoutEffect(() => {
    const r = document.documentElement;
    const sync = () => { r.dataset.accent = r.getAttribute('data-ab-theme') === 'nuit' ? '#7DD3FC' : '#0F52BA'; };
    sync();
    const o = new MutationObserver(sync);
    o.observe(r, { attributes: true, attributeFilter: ['data-ab-theme'] });
    return () => o.disconnect();
  }, []);
}

export default function App({ lang0, L0 }: { lang0: Lang; L0: L }) {
  useTheme();
  const [{ lang, L }, setLoc] = useState({ lang: lang0, L: L0 });
  const [en, setEn] = useState<L | null>(lang0 === 'en' ? L0 : null);
  const [x, setX] = useState<S>(() => load(L0));
  const [tab, setTab] = useState(0);
  const [tool, setTool] = useState<number | null>(null);
  const [toast, setToast] = useState('');
  const timer = useRef(0);

  const say = useCallback((m: string) => { setToast(m); clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(''), 4500); }, []);
  const set = useCallback<AppT['set']>((p) => setX((s) => ({ ...s, ...(typeof p === 'function' ? p(s) : p) })), []);
  const read = useReader(L, lang, say), mic = useDictation(L, lang, say);

  useEffect(() => save(x), [x]);
  useEffect(() => { document.documentElement.lang = lang; document.title = L.meta.title; }, [lang, L]);
  useEffect(() => { if (x.out === 'en' && !en) loadLocale('en').then(setEn, () => {}); }, [x.out, en]);

  const change = async (l: Lang) => {
    try {
      const N = await loadLocale(l);
      read.stop();
      setX((s) => relang(s, L, N));
      setLoc({ lang: l, L: N });
      try { localStorage.setItem(LANG_KEY, l); } catch { /* refusé */ }
      say(N.ui.langOk);
    } catch { /* hors ligne : on garde la langue actuelle */ }
  };
  const go = useCallback((t: number, k?: number) => {
    read.stop(); setTab(t); if (k !== undefined) setTool(k);
    requestAnimationFrame(() => { const el = k !== undefined && document.getElementById(`tool-${k}`); if (el) el.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0); });
  }, [read]);

  const english = x.out === 'en' && en !== null;
  const loc = useMemo(() => ({ L, lang, O: english ? en : L, out: english ? ('en' as Lang) : lang }), [L, lang, en, english]);
  const y = useMemo(() => relang(x, L, loc.O), [x, L, loc.O]);
  const app: AppT = { x, y, set, say, read, mic, go };
  const nav = (short: boolean) => L.tabs.map((t, i) => {
    const I = ICONS[i];
    return <button key={i} type="button" aria-current={tab === i ? 'page' : undefined} aria-label={short ? t.full : undefined} onClick={() => go(i)}><I aria-hidden="true" /><span>{short ? t.short : t.full}</span></button>;
  });
  const View = [Path, Questions, Guide, Tools, Docs, Infos][tab];

  return (
    <Ctx.Provider value={loc}>
      <AppCtx.Provider value={app}>
        <div className="app">
          <div className="langbar">
            <label htmlFor="lang">{L.ui.lang}</label>
            <select id="lang" value={lang} onChange={(e) => change(e.target.value as Lang)}>
              {LANGS.map((l) => <option key={l.id} value={l.id} lang={l.id}>{l.id.toUpperCase()} {l.name}</option>)}
            </select>
          </div>
          <nav className="topnav" aria-label={L.ui.nav}>{nav(false)}</nav>
          <main>{tab === 3 ? <Tools open={tool} setOpen={setTool} /> : <View open={null} setOpen={setTool} />}</main>
          <p className="foot">{L.meta.foot}</p>
          <nav className="botnav" aria-label={L.ui.nav}>{nav(true)}</nav>
          <div className="toast" role="status" aria-live="polite">{toast && <span>{toast}</span>}</div>
        </div>
        <PrintSheet />
      </AppCtx.Provider>
    </Ctx.Provider>
  );
}
