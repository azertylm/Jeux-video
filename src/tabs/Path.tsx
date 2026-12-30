import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { CATS, LEVELS, optIndex, STACKS } from '../data';
import { f, Rich, useT } from '../i18n';
import { Card, Drawer, useApp } from '../ui';

export function Path() {
  const { L } = useT(), { x, set, say, go } = useApp(), P = L.path;
  const [open, setOpen] = useState(-1);
  return (
    <>
      <Card><h1>{P.h}</h1><p><Rich t={P.p1} /></p><p className="mut">{P.p2}</p></Card>
      <h2>{P.h2}</h2><p className="mut">{P.p3}</p>
      <div className="grid two">
        {L.profiles.map((p, i) => {
          const on = x.prof === i;
          return (
            <article key={i} className={`card ${on ? 'accent' : ''}`}>
              <h3>{p.title}</h3>
              <p className="price">{p.budget}</p>
              <p><b>{L.ui.time}</b> · {p.time}<br /><b>{L.ui.hw}</b> · {p.hw}</p>
              <p><b>{P.insp}</b> · {p.insp}</p><p>{p.desc}</p>
              <p><b>{P.stack}</b> · {p.stack}</p><p><b>{P.ideal}</b> · {p.ideal}</p>
              {i === 4 && (
                <div className="note warn"><p><b>{L.bill.h}</b></p><p>{L.bill.total}</p>
                  <dl>{L.bill.rows.map((r) => <div key={r.l}><dt>{r.l}</dt><dd>{r.v}</dd></div>)}</dl><p>{L.bill.cmp}</p></div>
              )}
              <button type="button" className={`btn wide ${on ? 'main' : ''}`} aria-pressed={on} onClick={() => { set({ prof: i, stack: { ...STACKS[i] } }); say(f(P.done, { x: p.title })); }}>
                {on && <Check aria-hidden="true" />}<span>{on ? P.on : P.pick}</span>
              </button>
            </article>
          );
        })}
      </div>
      <h2>{P.h3}</h2><p className="mut">{P.p4}</p>
      {CATS.map(([c, ids], k) => (
        <Drawer key={c} id={`cat-${c}`} title={L.cats[k].t} sub={`${P.now} · ${L.opts[optIndex(c, x.stack[c])].n}`} open={open === k} toggle={() => setOpen(open === k ? -1 : k)}>
          <p>{L.cats[k].s}</p>
          <div className="grid two">
            {ids.map((id) => {
              const n = optIndex(c, id), o = L.opts[n], on = x.stack[c] === id;
              return (
                <button key={id} type="button" className={`opt ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => { set((s) => ({ stack: { ...s.stack, [c]: id } })); say(P.brick); }}>
                  <b>{on && <Check aria-hidden="true" />}{o.n}</b>
                  <span><b>{L.ui.cost}</b> · {o.c}</span><span><b>{L.ui.level}</b> · {L.levels[LEVELS[n]]}</span>
                  <span><b>{L.ui.plus}</b> · {o.p}</span><span><b>{L.ui.limit}</b> · {o.m}</span>
                </button>
              );
            })}
          </div>
        </Drawer>
      ))}
      <button type="button" className="btn main wide" onClick={() => go(1)}><span>{P.next}</span><ArrowRight aria-hidden="true" /></button>
    </>
  );
}
