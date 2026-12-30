import { ArrowDown, ArrowUp, Check as Tick, Pause, Play, Save, Trash2 } from 'lucide-react';
import { type ComponentType, useEffect, useState } from 'react';
import { TOOL_GROUPS } from '../data';
import { bugsMd } from '../docs';
import { f, useT } from '../i18n';
import { Card, Check, Choice, CopyBtn, Drawer, Field, flip, Num, PromptBox, put, useApp } from '../ui';

const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

function Fix3d() {
  const { L, O } = useT(), { x, set } = useApp(), F = L.fix3d, { kind, c } = x.fix, n = c.filter(Boolean).length;
  const at = (T: typeof L, i: number) => (kind === 1 && i === 1 ? { l: T.fixb.b1, p: T.fixb.p1 } : kind === 1 && i === 4 ? { l: T.fixb.b4, p: T.fixb.p4 } : T.fix[i]);
  const miss = c.flatMap((ok, i) => (ok ? [] : [at(O, i).p]));
  return (
    <><Choice label={F.kind} opts={[F.k0, F.k1]} value={kind} on={(k) => set({ fix: { kind: k, c: c.map(() => false) } })} />
      {c.map((v, i) => <Check key={i} on={v} set={(o) => set({ fix: { kind, c: flip(c, i, o) } })}>{at(L, i).l}</Check>)}
      <p role="status"><b>{f(F.score, { n })}</b></p><progress value={n} max={6} aria-label={f(F.score, { n })} />
      {miss.length ? <><p>{F.ko}</p><PromptBox title={L.ui.prompt} text={miss.join(' ')} /></> : <p className="note ok">{F.ok}</p>}</>
  );
}
function Anim() {
  const { L, O } = useT(), { x, set } = useApp();
  // Une proposition choisie suit la langue de sortie ; un texte libre reste tel quel.
  const val = (i: number) => { const o = L.animF[i], v = x.anim[i].trim(); const k = (['a', 'b', 'c'] as const).find((z) => o[z] === v) ?? (v ? null : 'a'); return k ? O.animF[i][k] : v; };
  return (
    <><p>{L.anim.p}</p>
      {L.animF.map((o, i) => (
        <div key={i} className="mini"><Field rows={1} label={o.l} ph={o.a} value={x.anim[i]} on={(v) => set((s) => ({ anim: put(s.anim, i, v) }))} />
          <div className="row">{[o.a, o.b, o.c].map((v) => <button key={v} type="button" className={`btn ${(x.anim[i] || o.a) === v ? 'on' : ''}`} aria-pressed={(x.anim[i] || o.a) === v} onClick={() => set({ anim: put(x.anim, i, v) })}>{v}</button>)}</div></div>
      ))}
      <PromptBox title={L.ui.result} text={f(O.anim.tpl, { who: val(0), verb: val(1), pace: val(2), detail: val(3), cam: val(4) })} /></>
  );
}
function Uv() {
  const { L, O } = useT(), { x, set } = useApp(), U = L.uv, obj = x.uv.obj.trim() || O.uv.objP.replace(/^\S+(\s[A-Z]\.)?\s/, '');
  return (
    <><p>{U.p1}</p><p>{U.p2}</p><Field rows={1} label={U.obj} ph={U.objP} value={x.uv.obj} on={(v) => set((s) => ({ uv: { ...s.uv, obj: v } }))} />
      <h4>{U.pick}</h4>{L.uvv.map((v, i) => <Check key={i} on={x.uv.v[i]} set={(o) => set({ uv: { ...x.uv, v: flip(x.uv.v, i, o) } })}><b>{v.l}</b><small>{v.v}</small></Check>)}
      {L.uvv.map((v, i) => x.uv.v[i] && <PromptBox key={i} title={v.l} text={f(O.uv.tpl, { obj, v: O.uvv[i].v })} />)}</>
  );
}
const Added = ({ to }: { to: string }) => <p className="note ok">✓ {f(useT().L.tools.md, { x: to })}</p>;
function Light() {
  const { L, O, out } = useT(), { x, set } = useApp();
  return (
    <><p>{L.light.p}</p>
      {L.lights.map((l, i) => <div key={i} className="mini"><Choice label={l.l} opts={[l.a, l.b, l.c]} value={x.light[i]} on={(k) => set({ light: put(x.light, i, k) })} /><p lang={out}>{[O.lights[i].ka, O.lights[i].kb, O.lights[i].kc][x.light[i]]}</p></div>)}
      <Added to="GAME.md" /></>
  );
}
function Music() {
  const { L, O } = useT(), { x, set } = useApp(), M = L.music, m = x.music, up = (p: Partial<typeof m>) => set((s) => ({ music: { ...s.music, ...p } }));
  const v = { bpm: m.bpm || 100, key: m.key.trim() || O.music.keyD, ins: m.ins.trim() || O.music.insD, mood: m.mood.trim() || O.music.moodD };
  return (
    <><p>{M.p}</p><div className="grid two"><Num label={M.bpm} value={m.bpm} max={240} on={(bpm) => up({ bpm })} /><Field rows={1} label={M.key} ph={M.keyD} value={m.key} on={(key) => up({ key })} />
      <Field rows={1} label={M.ins} ph={M.insD} value={m.ins} on={(ins) => up({ ins })} /><Field rows={1} label={M.mood} ph={M.moodD} value={m.mood} on={(mood) => up({ mood })} /></div>
      <p className="note">{M.note}</p>{L.layers.map((l, i) => <PromptBox key={i} title={l.t} text={f(O.music.tpl, { ...v, l: O.layers[i].l })} />)}</>
  );
}
function Roles() {
  const { L } = useT(), { x, set } = useApp();
  return <><p>{L.rolesP.p}</p>{L.roles.map((r, i) => <Check key={i} on={x.roles[i]} set={(v) => set({ roles: flip(x.roles, i, v) })}><b>{r.t}</b><small>{r.b}</small></Check>)}<p><b>{x.prof === 4 ? L.rolesP.par : L.rolesP.seq}</b></p><Added to="HOW_TO_WORK.md" /></>;
}
function Admin() {
  const { L } = useT(), { x, set } = useApp();
  return <><p>{L.adminP.p}</p>{L.admin.map((r, i) => <Check key={i} on={x.admin[i]} set={(v) => set({ admin: flip(x.admin, i, v) })}><b>{r.l}</b><small>{r.s}</small></Check>)}<p className="mut">{L.adminP.rm}</p><Added to="GAME.md + HOW_TO_WORK.md" /></>;
}
function Bugs() {
  const { L, O } = useT(), { x, y, set, say } = useApp(), B = L.bugs, [t, setT] = useState('');
  const add = () => { if (!t.trim()) return; if (x.bugs.length >= 10) return say(B.full); set({ bugs: [...x.bugs, { id: Date.now(), t: t.trim() }] }); setT(''); };
  const move = (i: number, d: number) => { const b = [...x.bugs]; [b[i], b[i + d]] = [b[i + d], b[i]]; set({ bugs: b }); };
  return (
    <><p>{B.p}</p><Field label={B.new} ph={B.newP} value={t} on={setT} /><button type="button" className="btn main" onClick={add}>{L.ui.add} ({x.bugs.length}/10)</button>
      {!x.bugs.length && <p>{B.empty}</p>}
      <ol className="bugs">{x.bugs.map((b, i) => (
        <li key={b.id}><p><b>#{i + 1}</b> {b.t}</p><div className="row">
          <button type="button" className="btn sq" disabled={!i} aria-label={f(L.ui.up, { x: b.t })} onClick={() => move(i, -1)}><ArrowUp aria-hidden="true" /></button>
          <button type="button" className="btn sq" disabled={i === x.bugs.length - 1} aria-label={f(L.ui.down, { x: b.t })} onClick={() => move(i, 1)}><ArrowDown aria-hidden="true" /></button>
          <button type="button" className="btn sq" aria-label={f(B.fix, { x: b.t })} onClick={() => set({ bugs: x.bugs.filter((k) => k !== b), solved: [...x.solved, b] })}><Tick aria-hidden="true" /></button>
          <button type="button" className="btn sq" aria-label={f(L.ui.del, { x: b.t })} onClick={() => set({ bugs: x.bugs.filter((k) => k !== b) })}><Trash2 aria-hidden="true" /></button></div></li>
      ))}</ol>
      {x.bugs.length > 0 && <CopyBtn text={bugsMd(y, O)} name="BUGS_TOP10.md" label={B.copy} />}
      {x.solved.length > 0 && <><p>{f(B.solved, { n: x.solved.length })}</p><button type="button" className="btn" onClick={() => set({ solved: [] })}>{B.clear}</button></>}</>
  );
}
function Sessions() {
  const { L, lang } = useT(), { x, set, say } = useApp(), Z = L.sess, s = x.sess, up = (p: Partial<typeof s>) => set((o) => ({ sess: { ...o.sess, ...p } }));
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (!s.start) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [s.start]);
  const sec = Math.floor((s.acc + (s.start ? Math.max(0, now - s.start) : 0)) / 1000), clock = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  const keep = () => { if (!s.t.trim()) return say(Z.need); set({ log: [{ t: s.t.trim(), m: s.m, min: Math.max(1, Math.round(sec / 60)), c: s.c, d: today() }, ...x.log], sess: { t: '', m: s.m, c: 0, start: 0, acc: 0 } }); };
  const tot = x.log.reduce((a, l) => [a[0] + l.min, a[1] + l.c], [0, 0]);
  return (
    <><p>{Z.p}</p><Field rows={1} label={Z.task} ph={Z.taskP} value={s.t} on={(t) => up({ t })} /><Choice label={Z.model} opts={[Z.m0, Z.m1]} value={s.m} on={(m) => up({ m })} />
      <p className="clock" role="timer">{clock}</p>{sec >= 2700 && <p className="note warn" role="status">{Z.long}</p>}
      <div className="grid two"><Num label={Z.min} value={Math.floor(sec / 60)} max={1440} on={(m) => up({ acc: m * 6e4, start: s.start ? Date.now() : 0 })} /><Num label={Z.cred} value={s.c} on={(c) => up({ c })} /></div>
      <div className="row"><button type="button" className="btn main" onClick={() => { setNow(Date.now()); up(s.start ? { acc: s.acc + Date.now() - s.start, start: 0 } : { start: Date.now() }); }}>{s.start ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}<span>{s.start ? Z.pause : Z.start}</span></button>
        <button type="button" className="btn" onClick={keep}><Save aria-hidden="true" /><span>{Z.save}</span></button></div>
      {x.log.length > 0 && <><p><b>{f(Z.tot, { n: x.log.length, m: tot[0], c: tot[1].toLocaleString(lang) })}</b></p>
        <ul className="log">{x.log.map((l, i) => <li key={i}><span><b>{l.t}</b><br />{l.d} · {l.min} min · {[Z.m0, Z.m1][l.m]}{l.c ? ` · ${l.c.toLocaleString(lang)}` : ''}</span><button type="button" className="btn sq" aria-label={f(L.ui.del, { x: l.t })} onClick={() => set({ log: x.log.filter((_, k) => k !== i) })}><Trash2 aria-hidden="true" /></button></li>)}</ul></>}</>
  );
}
function Builds() {
  const { L } = useT(), { x, set } = useApp(), B = L.buildP;
  return (
    <><p>{B.p}</p>{L.builds.map((name, i) => { const b = x.builds[i], up = (p: Partial<typeof b>) => set((s) => ({ builds: put(s.builds, i, { ...s.builds[i], ...p }) })); return (
      <fieldset key={i} className="mini"><legend><b>{name}</b></legend>
        <div className="grid two"><div className="field"><label htmlFor={`bd${i}`}>{L.ui.date}</label><input id={`bd${i}`} type="date" value={b.d} onChange={(e) => up({ d: e.target.value })} /></div><Field rows={1} label={B.spent} value={b.s} on={(s) => up({ s })} /></div>
        {[0, 1, 2].map((k) => <Field key={k} rows={1} label={f(B.prog, { n: k + 1 })} value={b.p[k]} on={(v) => up({ p: put(b.p, k, v) })} />)}
        <Field label={B.note} value={b.n} on={(n) => up({ n })} />
        <div className="field"><label htmlFor={`bl${i}`}>{B.link}</label><input id={`bl${i}`} type="url" inputMode="url" value={b.l} onChange={(e) => up({ l: e.target.value })} /></div>
        {/^https:\/\//.test(b.l) && <a className="btn" href={b.l} target="_blank" rel="noopener noreferrer">{L.glo.visit} ({L.glo.ext})</a>}
      </fieldset>); })}</>
  );
}
function Sos() {
  const { L, O } = useT(), P = L.sosP, [q, setQ] = useState(''), id = 'sosq';
  const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), hit = L.sos.map((s, i) => [s, i] as const).filter(([s]) => norm(`${s.t} ${s.c} ${s.p}`).includes(norm(q.trim())));
  const [open, setOpen] = useState(-1);
  return (
    <><div className="field"><label htmlFor={id}>{P.q}</label><input id={id} type="search" placeholder={P.qp} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {!hit.length && <p role="status">{P.zero}</p>}
      {hit.map(([s, i]) => <Drawer key={i} id={`sos-${i}`} title={s.t} open={open === i} toggle={() => setOpen(open === i ? -1 : i)}><p><b>{P.cause}</b> · {s.c}</p><PromptBox title={L.ui.prompt} text={O.sos[i].p} /></Drawer>)}</>
  );
}
function Publish() {
  const { L, O } = useT(), { x, set } = useApp(), P = L.pub, p = x.pub, up = (o: Partial<typeof p>) => set({ pub: { ...p, ...o } });
  const uses = (T: typeof P) => [T.u0, T.u1, T.u2, T.u3];
  const text = f(O.pub.tpl, { list: uses(O.pub).filter((_, i) => p.used[i]).join(', '), live: p.live ? O.pub.l1 : O.pub.l0 });
  return (
    <><h4>{P.h1}</h4>{L.pubC.map((t, i) => <Check key={i} on={p.c[i]} set={(v) => up({ c: flip(p.c, i, v) })}>{t}</Check>)}
      <h4>{P.h2}</h4><p>{P.p2}</p><p><b>{P.used}</b></p>{uses(P).map((t, i) => <Check key={i} on={p.used[i]} set={(v) => up({ used: flip(p.used, i, v) })}>{t}</Check>)}
      <Check on={p.live} set={(live) => up({ live })}>{P.live}</Check><p className="mut">{P.own}</p>
      {p.used.some(Boolean) && <PromptBox title={P.h2} text={text} />}
      <h4>{P.h3}</h4><ol>{L.pubQ.map((t) => <li key={t}>{t}</li>)}</ol><CopyBtn text={L.pubQ.map((t, i) => `${i + 1}. ${t}`).join('\n')} name={P.h3} /></>
  );
}
const ALL: ComponentType[] = [Fix3d, Anim, Uv, Light, Music, Roles, Admin, Bugs, Sessions, Builds, Sos, Publish];

export function Tools({ open, setOpen }: { open: number | null; setOpen: (n: number | null) => void }) {
  const { L } = useT(), T = L.tools as Record<string, string>;
  return (
    <><Card><h1>{T.h}</h1><p>{T.p}</p></Card>
      {TOOL_GROUPS.map((g, k) => <section key={k}><h2>{T[`g${k}`]}</h2>{g.map((i) => { const C = ALL[i]; return <Drawer key={i} id={`tool-${i}`} title={L.tl[i].t} sub={L.tl[i].s} open={open === i} toggle={() => setOpen(open === i ? null : i)}><C /></Drawer>; })}</section>)}</>
  );
}
