import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { LINKS, TERM_CAT } from '../data';
import { f, tagOf, useT } from '../i18n';
import { Card, Choice, put, useApp } from '../ui';

const ASSET = [[0, 15], [25, 140], [350, 950]], AI = [[0, 25], [45, 220], [1200, 4200]], HW = [[0, 0], [15, 120], [380, 900]];

function Bar({ label, v, max, money }: { label: string; v: number; max: number; money: (n: number) => string }) {
  return <div className="bar"><p><span>{label}</span><b>{money(v)}</b></p><div aria-hidden="true"><i style={{ width: `${(v / max) * 100}%` }} /></div></div>;
}
function Budget() {
  const { L, lang } = useT(), { x, set } = useApp(), B = L.bud, P = L.pay, [g, a, i, h] = x.sim;
  const money = (n: number, c = 'EUR') => new Intl.NumberFormat(tagOf(lang), { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(n);
  const usd = (n: number) => money(n, 'USD'), k = [0.85, 1, 1.25][g], sum = (n: 0 | 1) => Math.round((ASSET[a][n] + AI[i][n] + HW[h][n]) * k);
  const time = g === 0 ? (i === 2 ? 0 : 1) : g === 1 ? (h === 2 ? 2 : 3) : i === 2 && h === 2 ? 4 : i === 1 ? 5 : 6;
  const vram = h === 2 ? 4 : h === 1 ? 3 : g, adv = i === 2 ? 1 : h === 2 ? 2 : g === 2 && a === 2 ? 3 : 0;
  return (
    <><Card><h1>{B.h}</h1><p>{B.p}</p>{L.sim.map((s, n) => <Choice key={n} label={s.l} opts={[s.a, s.b, s.c]} value={x.sim[n]} on={(v) => set({ sim: put(x.sim, n, v) })} />)}</Card>
      <Card tone="accent"><div role="status"><p>{B.range}</p><p className="price xl">{money(sum(0))} – {money(sum(1))}</p><p><b>{B.time}</b> · {L.simT[time]}</p><p><b>{B.vram}</b> · {L.simV[vram]}</p><p><b>{B.adv}</b> · {L.simA[adv]}</p></div><p className="mut">{B.note}</p></Card>
      <Card><h2>{P.h}</h2><p>{P.p}</p>
        <h3>{P.g1}</h3><Bar label={P.g1a} v={21000} max={21000} money={usd} /><Bar label={P.g1b} v={4000} max={21000} money={usd} />
        <h3>{P.g2}</h3>{[3913, 686, 436, 76].map((v, n) => <Bar key={n} label={L.bill.rows[n].l} v={v} max={3913} money={usd} />)}<p>{P.g2p}</p>
        <div className="grid three">{L.pays.map((p) => <div key={p.t} className="mini"><h3>{p.t}</h3><p>{p.h}</p><p><b>{P.good}</b> · {p.g}</p><p><b>{P.trap}</b> · {p.x}</p></div>)}</div>
        <Choice label={P.pick} opts={L.pace.map((p) => p.l)} value={x.pace} on={(pace) => set({ pace })} /><p className="note ok" role="status">{L.pace[x.pace].r}</p></Card></>
  );
}
function Glossary() {
  const { L } = useT(), G = L.glo, [q, setQ] = useState(''), [c, setC] = useState(0);
  const hit = L.terms.filter((t, i) => (!c || TERM_CAT[i] === c - 1) && `${t.t} ${t.d} ${t.e}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <><Card><h1>{G.h}</h1><div className="field"><label htmlFor="gq">{G.search}</label><input id="gq" type="search" placeholder={G.sp} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <Choice hide label={G.h} opts={[G.all, ...L.gcat]} value={c} on={setC} /><p role="status">{hit.length ? f(G.n, { n: hit.length }) : G.zero}</p></Card>
      <div className="grid two">{hit.map((t) => <article key={t.t} className="card"><h3>{t.t}</h3><p>{t.d}</p><p><b>{L.ui.example}</b> · {t.e}</p></article>)}</div>
      <h2>{G.links}</h2>{L.lgrp.map((g, k) => <Card key={k}><h3>{g}</h3><ul className="links">{LINKS.map(([u, n], i) => n === k && <li key={u}><a href={u} target="_blank" rel="noopener noreferrer"><span><b>{L.links[i]}</b><small>{u.replace(/^https:\/\/(www\.)?/, '')} ({G.ext})</small></span><ExternalLink aria-hidden="true" /></a></li>)}</ul></Card>)}</>
  );
}
export function Infos() {
  const { L } = useT(), [v, setV] = useState(0);
  return <><Choice hide label={L.tabs[5].full} opts={[L.bud.s0, L.bud.s1]} value={v} on={setV} />{v ? <Glossary /> : <Budget />}</>;
}
