import { Printer, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { CATS, optIndex } from '../data';
import { bugsMd, dirName, gameMd, howMd, prompts, promptsMd, setupBat, setupSh } from '../docs';
import { zip } from '../files';
import { f, Rich, useT } from '../i18n';
import { clean, fresh } from '../state';
import { Card, Choice, CopyBtn, DlBtn, Field, PromptBox, useApp } from '../ui';

export function Docs() {
  const { L, O, lang, out } = useT(), { x, y, set, say } = useApp(), D = L.doc;
  const [v, setV] = useState(0), [os, setOs] = useState(/Mac|Linux/.test(navigator.platform) && !/Android/.test(navigator.userAgent) ? 1 : 0), [ask, setAsk] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const note = out !== lang, md = [() => gameMd(y, O, note), () => howMd(y, O, note)], names = ['GAME.md', 'HOW_TO_WORK.md'];
  const sh = os ? setupSh(x) : setupBat(x), shName = os ? 'setup_folders.sh' : 'setup_folders.bat', text = v < 2 ? md[v]() : '';
  const pack = () => zip([['GAME.md', md[0]()], ['HOW_TO_WORK.md', md[1]()], ['PROMPTS_ETAPE_PAR_ETAPE.md', promptsMd(y, O, note)], ['BUGS_TOP10.md', bugsMd(y, O)], ['setup_folders.sh', setupSh(x)], ['setup_folders.bat', setupBat(x)], ['project_backup.json', JSON.stringify(x, null, 2)]]);
  const imp = async (fl?: File) => {
    if (!fl) return;
    try { const g = JSON.parse(await fl.text()); if (!g || typeof g !== 'object' || !('v' in g || 'questions' in g)) throw 0; set(clean(g, L)); say(D.impOk); } catch { say(D.impKo); }
    if (file.current) file.current.value = '';
  };
  return (
    <>
      <Card><h1>{D.h}</h1><p>{D.p}</p><Choice label={D.out} opts={[D.o0, D.o1]} value={x.out === 'en' ? 1 : 0} on={(i) => set({ out: i ? 'en' : 'ui' })} /><p className="mut">{D.outP}</p></Card>
      <Card><Choice hide label={D.h} opts={[D.v0, D.v1, D.v2]} value={v} on={setV} />
        {v < 2 ? <><p>{v ? D.howP : D.gameP} {f(L.ui.words, { n: text.split(/\s+/).length })}</p>
          <div className="row"><CopyBtn text={text} name={names[v]} /><DlBtn file={names[v]} data={() => text} label={`${L.ui.dl} ${names[v]}`} /></div><pre lang={out} tabIndex={0} aria-label={names[v]}>{text}</pre></>
          : <><DlBtn file="PROMPTS_ETAPE_PAR_ETAPE.md" data={() => promptsMd(y, O, note)} label={D.allP} />{prompts(y, O, note).map((p, i) => <PromptBox key={i} code={p.code} title={L.pr[i].t} when={L.pr[i].w.includes('{') ? p.w : L.pr[i].w} text={p.c} />)}</>}
      </Card>
      <Card tone="accent"><h2>{D.zipH}</h2><p>{D.zipP}</p><DlBtn main file="mon-jeu-atelier-ia.zip" data={pack} label={D.zip} /></Card>
      <Card><h2>{D.sh}</h2><p>{D.shP}</p><Field rows={1} label={D.folder} ph="MonJeu" value={x.folder} on={(folder) => set({ folder })} />
        <Choice hide label={D.sh} opts={[D.win, D.mac]} value={os} on={setOs} />{os === 1 && <p><Rich t={D.macP} /></p>}
        <pre tabIndex={0} aria-label={shName}>{sh}</pre><DlBtn file={shName} data={() => sh} label={`${L.ui.dl} ${shName}`} /></Card>
      <Card><h2>{D.print}</h2><p>{D.printP}</p><button type="button" className="btn" onClick={() => window.print()}><Printer aria-hidden="true" /><span>{D.print}</span></button></Card>
      <Card><h2>{D.save}</h2><p>{D.saveP}</p><div className="row"><DlBtn file={`${dirName(x)}-atelier.json`} data={() => JSON.stringify(x, null, 2)} label={D.exp} />
        <button type="button" className="btn" onClick={() => file.current?.click()}><Upload aria-hidden="true" /><span>{D.imp}</span></button><input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => imp(e.target.files?.[0])} />
        {!ask && <button type="button" className="btn" onClick={() => setAsk(true)}>{D.reset}</button>}</div>
        {ask && <div className="note warn" role="alert"><p><b>{D.resetQ}</b></p><div className="row"><button type="button" className="btn" onClick={() => { set(fresh(L)); setAsk(false); say(D.resetOk); }}>{D.resetY}</button><button type="button" className="btn main" onClick={() => setAsk(false)}>{L.ui.cancel}</button></div></div>}</Card>
    </>
  );
}

/** Visible seulement à l'impression : 1 à 2 pages, encre noire sur fond blanc. */
export function PrintSheet() {
  const { L } = useT(), { x } = useApp(), H = L.sheet, or = (v: string) => v.trim() || H.blank;
  return (
    <div className="sheet" aria-hidden="true">
      <h1>{x.name.trim() || L.gameX.untitled}</h1><p>{H.h} · Atelier Jeu IA · {L.profiles[x.prof].title}</p>
      {L.cards.map((c, q) => <section key={q}><h2>{c.t}</h2>{([[0, 1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11], [12]][q]).map((k) => <p key={k}><b>{L.fields[k].l}</b> · {or(x.f[k])}</p>)}</section>)}
      <section><h2>{H.route}</h2><ol>{x.z.map((z, i) => <li key={i}>{or(z)}</li>)}</ol></section>
      <section><h2>{H.hero}</h2><ul>{x.h.filter((h) => h.trim()).map((h, i) => <li key={i}>{h}</li>)}</ul></section>
      <section><h2>{H.stack}</h2><ul>{CATS.map(([c], i) => <li key={c}><b>{L.cats[i].t}</b> · {L.opts[optIndex(c, x.stack[c])].n}</li>)}</ul></section>
    </div>
  );
}
