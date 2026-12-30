import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { FIELDS } from '../data';
import { f, Rich, useT } from '../i18n';
import { tooBig } from '../state';
import { Card, Check, Field, flip, put, useApp } from '../ui';

function Stepper({ label, v, on, max }: { label: string; v: number; on: (n: number) => void; max: number }) {
  const { L } = useT();
  return (
    <div className="stepper"><span>{label}</span>
      <div className="row nowrap">
        <button type="button" className="btn sq" aria-label={f(L.scope.minus, { x: label })} disabled={v <= 1} onClick={() => on(v - 1)}><Minus aria-hidden="true" /></button>
        <output aria-live="polite">{v}</output>
        <button type="button" className="btn sq" aria-label={f(L.scope.more, { x: label })} disabled={v >= max} onClick={() => on(v + 1)}><Plus aria-hidden="true" /></button>
      </div>
    </div>
  );
}

export function Questions() {
  const { L } = useT(), { x, set, say, go } = useApp(), Q = L.q, sc = L.scope;
  const [ask, setAsk] = useState(-1);
  const apply = (i: number) => {
    const a = L.arch[i] as Record<string, string>;
    set({ name: a.name, f: x.f.map((_, k) => a[`f${k}`]), z: x.z.map((_, k) => a[`z${k}`]), h: [0, 1, 2, 3].map((k) => a[`h${k}`]) });
    setAsk(-1); say(f(Q.archOk, { x: a.label }));
  };
  const scope = (p: Partial<typeof x.scope>) => set({ scope: { ...x.scope, ...p } });
  return (
    <>
      <Card><h1>{Q.h}</h1><h2>{Q.h2}</h2><p><Rich t={Q.p} /></p>
        <div className="grid two">
          <div className="note warn"><p><b>{Q.lazyT}</b></p><p>{Q.lazy}</p><ul>{Q.lazyR.map((t) => <li key={t}>{t}</li>)}</ul></div>
          <div className="note ok"><p><b>{Q.goodT}</b></p><ul>{Q.goodR.map((t) => <li key={t}>{t}</li>)}</ul></div>
        </div>
      </Card>
      <Card><h2>{Q.arch}</h2><p>{Q.archP}</p>
        <div className="grid three">
          {L.arch.map((a, i) => (
            <div key={i} className="mini"><h3>{a.label}</h3><p className="mut">{a.genre}</p><p>{a.f0}</p>
              {ask === i ? (
                <div role="alert"><p><b>{Q.archAsk}</b></p><div className="row"><button type="button" className="btn main" onClick={() => apply(i)}>{Q.archYes}</button><button type="button" className="btn" onClick={() => setAsk(-1)}>{L.ui.cancel}</button></div></div>
              ) : (
                <button type="button" className="btn wide" aria-label={`${Q.archB} : ${a.label}`} onClick={() => (x.name.trim() || x.f.some((v) => v.trim()) ? setAsk(i) : apply(i))}>{Q.archB}</button>
              )}
            </div>
          ))}
        </div>
      </Card>
      <Card tone={tooBig(x) && !x.weekend ? 'warn' : undefined}><h2>{sc.h}</h2><p>{sc.p}</p>
        <div className="grid two">
          <Stepper label={sc.zones} v={x.scope.z} max={30} on={(z) => scope({ z })} />
          <Stepper label={sc.en} v={x.scope.e} max={30} on={(e) => scope({ e })} />
        </div>
        <Check on={x.scope.m} set={(m) => scope({ m })}>{sc.multi}</Check>
        <p role="status"><b>{x.weekend ? sc.is : tooBig(x) ? sc.warn : sc.ok}</b></p>
        <button type="button" className={`btn ${tooBig(x) && !x.weekend ? 'main' : ''}`} onClick={() => set({ weekend: !x.weekend })}>{x.weekend ? sc.off : sc.on}</button>
      </Card>
      <Card><Field label={Q.name} value={x.name} ph={Q.nameP} rows={1} on={(name) => set({ name })} /></Card>
      {L.cards.map((c, q) => (
        <Card key={q}>
          <p className="kick">{f(Q.n, { n: q + 1 })} · {c.s}</p><h2>{c.t}</h2>
          <p className="note"><b>{Q.tip}</b> · {c.tip}</p>
          {FIELDS[q].map((k) => <Field key={k} label={L.fields[k].l} ph={L.fields[k].p} value={x.f[k]} on={(v) => set((s) => ({ f: put(s.f, k, v) }))} />)}
          {q === 4 && <><h3>{Q.route}</h3><div className="grid two">{x.z.map((v, i) => <Field key={i} rows={1} label={f(Q.step, { n: i + 1 })} value={v} on={(t) => set((s) => ({ z: put(s.z, i, t) }))} />)}</div></>}
          <Check on={x.qo[q]} set={(v) => set({ qo: flip(x.qo, q, v) })}><b>{Q.open}</b><small>{c.open}</small></Check>
        </Card>
      ))}
      <Card><h2>{Q.c6}</h2><p><Rich t={Q.ozP} /></p><h3>{Q.ozH}</h3>
        {L.oz.map((o, i) => <Check key={i} on={x.oz[i]} set={(v) => set({ oz: flip(x.oz, i, v) })}><b>{o.l}</b><small>{o.d}</small></Check>)}
        <h3>{Q.heroH}</h3><p>{Q.heroP}</p>
        {x.h.map((v, i) => (
          <div key={i} className="row nowrap end"><Field rows={1} label={f(Q.hero, { n: i + 1 })} value={v} on={(t) => set((s) => ({ h: put(s.h, i, t) }))} />
            <button type="button" className="btn sq" disabled={x.h.length < 2} aria-label={f(L.ui.del, { x: f(Q.hero, { n: i + 1 }) })} onClick={() => set({ h: x.h.filter((_, k) => k !== i) })}><Trash2 aria-hidden="true" /></button></div>
        ))}
        <button type="button" className="btn" onClick={() => (x.h.length < 8 ? set({ h: [...x.h, ''] }) : say(Q.heroMax))}><Plus aria-hidden="true" /><span>{L.ui.add}</span></button>
      </Card>
      <button type="button" className="btn main wide" onClick={() => go(2)}><span>{Q.next}</span><ArrowRight aria-hidden="true" /></button>
    </>
  );
}
