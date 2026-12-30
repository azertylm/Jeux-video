import { Check as Tick, ChevronLeft, Copy, Headphones, Square, Volume2, VolumeX, Wrench, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MCP_URL, optIndex, STEP_PROMPTS, STEP_TOOLS } from '../data';
import { prompts } from '../docs';
import { copyText } from '../files';
import { f, plain, Rich, useT } from '../i18n';
import { Card, Check, Choice, CopyBtn, Drawer, flip, PromptBox, ReadBtn, useApp } from '../ui';

const Frames = () => {
  const { frame: F } = useT().L;
  const man = (x: number, arms: number) => <g stroke="#1e293b" strokeWidth="9" strokeLinecap="round"><circle cx={x} cy="42" r="12" fill="#1e293b" stroke="none" /><path d={`M${x} 62V100M${x} 100l-10 38M${x} 100l10 38M${x - 9} 66l-${arms} 34M${x + 9} 66l${arms} 34`} fill="none" /><path d={`M${x} 64V98`} strokeWidth="22" /></g>;
  return (
    <div className="grid two">
      <figure><figcaption><b>{F.c1}</b></figcaption>
        <svg viewBox="0 0 320 150" role="img" aria-label={F.a1}><rect x="2" y="2" width="154" height="146" rx="8" fill="#cbd5e1" stroke="#065f46" strokeWidth="4" /><rect x="164" y="2" width="154" height="146" rx="8" fill="#e2e8f0" stroke="#991b1b" strokeWidth="4" /><path d="M176 80h24v66h-24zM290 60l18 40h-36z" fill="#94a3b8" />{man(79, 28)}{man(241, 3)}<path d="m212 40 58 80m0-80-58 80" stroke="#b91c1c" strokeWidth="5" /></svg>
        <p className="row between"><b className="t-ok">✓ {F.ok}</b><b className="t-bad">✕ {F.bad}</b></p><p>{F.p1}</p></figure>
      <figure><figcaption><b>{F.c2}</b></figcaption>
        <svg viewBox="0 0 320 150" role="img" aria-label={F.a2}><rect x="2" y="2" width="316" height="146" rx="8" fill="#cbd5e1" stroke="#065f46" strokeWidth="4" /><path d="M100 60 180 50v76l-80 8zM180 50l50 14v62l-50 0z" fill="#475569" stroke="#0f172a" strokeWidth="2" /><path d="M90 62 138 24l52 26zM138 24l54 10 46 32-48-16z" fill="#7c2d12" stroke="#0f172a" strokeWidth="2" /><path d="M112 74h18v20h-18zM146 70h18v20h-18z" fill="#fbbf24" /></svg>
        <p>{F.p2}</p></figure>
    </div>
  );
};

function Bullets({ i }: { i: number }) {
  const { L } = useT(), { x } = useApp();
  const list = (L.body as Record<string, string[]>)[`s${i}`] ?? [];
  const n = (c: 'brain' | 'engine' | 'hardware' | 'images2d' | 'assets3d') => L.opts[optIndex(c, x.stack[c])].n;
  const v = { brain: n('brain'), engine: n('engine'), hw: n('hardware'), img: n('images2d'), a3d: n('assets3d') };
  return list.length ? <ul>{list.map((t) => <li key={t}><Rich t={f(t, v)} /></li>)}</ul> : null;
}

function Companion({ at, setAt, close }: { at: number; setAt: (n: number) => void; close: () => void }) {
  const { L, O, out, lang } = useT(), { x, y, set, say, read } = useApp(), G = L.guide, ref = useRef<HTMLDialogElement>(null);
  const [k, setK] = useState(0);
  useEffect(() => { ref.current?.showModal(); document.documentElement.classList.add('locked'); return () => document.documentElement.classList.remove('locked'); }, []);
  useEffect(() => { setK(0); ref.current?.querySelector('.scroll')?.scrollTo(0, 0); }, [at]);
  const s = L.steps[at], ps = prompts(y, O, out !== lang), mine = STEP_PROMPTS[at].map((i) => ps[i]), p = mine[k] ?? mine[0], id = `comp-${at}`, on = read.on === id;
  const move = (n: number) => { read.stop(); setAt(n); };
  return (
    <dialog ref={ref} className="comp" aria-labelledby="comp-t" onCancel={(e) => { e.preventDefault(); close(); }}>
      <div className="row between nowrap"><b>{f(G.step, { n: at })} / 8 · {s.time}</b><button type="button" className="btn sq" aria-label={G.quit} onClick={close}><X aria-hidden="true" /></button></div>
      <div className="scroll"><h2 id="comp-t">{s.t}</h2><p>{s.say}</p><Bullets i={at} />
        {at === 1 && <ol>{L.alts.a0.map((t) => <li key={t}><Rich t={t} /></li>)}</ol>}
        <p className="note warn"><b>{G.pit}</b> · {s.pit}</p>
        {mine.length > 1 && <Choice hide label={L.ui.prompt} opts={mine.map((m) => m.code)} value={k} on={setK} />}
        {p && <><h3>{p.code} · {p.t}</h3><pre lang={out}>{p.c}</pre></>}
      </div>
      <div className="four">
        <button type="button" disabled={at === 0} onClick={() => move(at - 1)}><ChevronLeft aria-hidden="true" /><span>{G.prev}</span></button>
        <button type="button" aria-pressed={on} onClick={() => read.toggle(id, `${s.t}. ${s.say} ${G.pit}. ${s.pit}`)}>{on ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}<span>{on ? L.ui.stop : L.ui.listen}</span></button>
        <button type="button" disabled={!p} onClick={async () => say((await copyText(p.c)) ? f(L.ui.copied, { x: p.code }) : L.ui.copyFail)}><Copy aria-hidden="true" /><span>{p ? G.cp : G.nop}</span></button>
        <button type="button" className="main" onClick={() => { set({ steps: flip(x.steps, at, true) }); if (at < 8) move(at + 1); }}><Tick aria-hidden="true" /><span>{x.steps[at] ? G.okd : G.ok}</span></button>
      </div>
    </dialog>
  );
}

export function Guide() {
  const { L, O, out, lang } = useT(), { x, y, set, go, read } = useApp(), G = L.guide;
  const first = Math.max(0, x.steps.indexOf(false));
  const [open, setOpen] = useState(first), [comp, setComp] = useState(-1), [alt, setAlt] = useState(0), [vg, setVg] = useState(0);
  const done = x.steps.filter(Boolean).length, ps = prompts(y, O, out !== lang);
  return (
    <>
      <Card><h1>{G.h}</h1><p className="mut">{G.for} · {L.profiles[x.prof].title}</p>
        <p><b>{f(G.prog, { n: done })}</b></p><progress value={done} max={9} aria-label={f(G.prog, { n: done })} /><p>{G.tip}</p>
        <button type="button" className="btn main" onClick={() => setComp(open < 0 ? first : open)}><Headphones aria-hidden="true" /><span>{G.comp}</span></button></Card>
      {L.steps.map((s, i) => (
        <Drawer key={i} id={`step-${i}`} title={`${i}. ${s.t}`} sub={`${s.time}${x.steps[i] ? ` · ${G.done}` : ''}`} open={open === i} toggle={() => { read.stop(); setOpen(open === i ? -1 : i); }}
          left={<button type="button" className={`btn sq ${x.steps[i] ? 'main' : ''}`} aria-pressed={x.steps[i]} aria-label={f(x.steps[i] ? G.unmark : G.mark, { x: s.t })} onClick={() => set({ steps: flip(x.steps, i) })}>{x.steps[i] ? <Tick aria-hidden="true" /> : <Square aria-hidden="true" />}</button>}>
          <div className="row"><ReadBtn id={`s-${i}`} name={s.t} text={`${s.t}. ${s.say} ${((L.body as Record<string, string[]>)[`s${i}`] ?? []).length && i !== 0 && i !== 2 && i !== 3 ? (L.body as Record<string, string[]>)[`s${i}`].map(plain).join(' ') : ''} ${G.pit}. ${s.pit}`} />
            <button type="button" className="btn" onClick={() => setComp(i)}><Headphones aria-hidden="true" /><span>{G.comp}</span></button></div>
          <p>{s.say}</p>
          <Bullets i={i} />
          {i === 0 && <button type="button" className="btn" onClick={() => go(4)}><span>{L.doc.sh}</span></button>}
          {i === 1 && <><Choice hide label={s.t} opts={L.alt.map((a) => a.l)} value={alt} on={setAlt} /><h4>{L.alt[alt].t}</h4><ol>{(L.alts as Record<string, string[]>)[`a${alt}`].map((t) => <li key={t}><Rich t={t} /></li>)}</ol>{alt === 0 && <CopyBtn text={MCP_URL} name={MCP_URL} label={`${L.ui.copy} URL MCP`} />}</>}
          {i === 3 && <Frames />}
          {i === 4 && <><h4>{L.vague.h}</h4><Choice hide label={L.vague.h} opts={L.vagues.map((v) => v.t)} value={vg} on={setVg} /><div className="grid two"><p className="note warn"><b>{L.vague.bad}</b><br />{L.vagues[vg].a}</p><p className="note ok"><b>{L.vague.good}</b><br />{L.vagues[vg].b}</p></div></>}
          {i === 5 && L.rules.map((r, k) => <Check key={k} on={x.rules[k]} set={(v) => set({ rules: flip(x.rules, k, v) })}><b>{k + 1}. {r.t}</b><small>{r.b}</small></Check>)}
          {i === 8 && L.polish.map((t, k) => <Check key={k} on={x.polish[k]} set={(v) => set({ polish: flip(x.polish, k, v) })}>{t}</Check>)}
          {STEP_PROMPTS[i].map((k) => <PromptBox key={k} code={ps[k].code} title={L.pr[k].t} when={L.pr[k].w.includes('{') ? ps[k].w : L.pr[k].w} text={ps[k].c} />)}
          {STEP_TOOLS[i].length > 0 && <><h4>{G.tools}</h4><div className="row">{STEP_TOOLS[i].map((t) => <button key={t} type="button" className="btn" aria-label={f(L.ui.open, { x: L.tl[t].t })} onClick={() => go(3, t)}><Wrench aria-hidden="true" /><span>{L.tl[t].t}</span></button>)}</div></>}
          <p className="note warn"><b>{G.pit}</b> · {s.pit}</p>
        </Drawer>
      ))}
      {comp >= 0 && <Companion at={comp} setAt={setComp} close={() => { read.stop(); setOpen(comp); setComp(-1); }} />}
    </>
  );
}
