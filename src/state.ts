import { type Cat, CATS, PROFILE_IDS, STACKS } from './data';
import type { L } from './i18n';

export const KEY = 'ab_atelier_jeu_ia_v2';
export const KEY_V1 = 'ab_atelier_jeu_ia_v1';
export interface Bug { id: number; t: string }
export interface Session { t: string; m: number; min: number; c: number; d: string }
export interface BuildLog { d: string; s: string; n: string; l: string; p: string[] }
export interface S {
  v: 2; prof: number; stack: Record<Cat, string>;
  name: string; f: string[]; z: string[]; h: string[]; oz: boolean[]; qo: boolean[];
  scope: { z: number; e: number; m: boolean }; weekend: boolean;
  steps: boolean[]; rules: boolean[]; polish: boolean[]; sim: number[]; out: 'ui' | 'en'; folder: string;
  fix: { kind: number; c: boolean[] }; anim: string[]; uv: { obj: string; v: boolean[] }; light: number[];
  music: { bpm: number; key: string; ins: string; mood: string }; roles: boolean[]; admin: boolean[];
  bugs: Bug[]; solved: Bug[]; sess: { t: string; m: number; c: number; start: number; acc: number }; log: Session[];
  builds: BuildLog[]; pub: { c: boolean[]; used: boolean[]; live: boolean }; pace: number;
}
const no = (n: number) => Array<boolean>(n).fill(false);
const yes = (n: number) => Array<boolean>(n).fill(true);
const txt = (n: number) => Array<string>(n).fill('');

export const fresh = (t: L): S => ({
  v: 2, prof: 0, stack: { ...STACKS[0] },
  name: '', f: txt(13), z: [...t.zones0], h: [...t.heroes0], oz: [true, true, false, true, true], qo: no(5),
  scope: { z: 6, e: 3, m: false }, weekend: false,
  steps: no(9), rules: no(10), polish: no(6), sim: [0, 0, 0, 0], out: 'ui', folder: 'MonJeu',
  fix: { kind: 0, c: no(6) }, anim: txt(5), uv: { obj: '', v: [true, true, false, true, true, false] }, light: [1, 1, 1, 1],
  music: { bpm: 100, key: '', ins: '', mood: '' }, roles: yes(8), admin: yes(7),
  bugs: [], solved: [], sess: { t: '', m: 1, c: 0, start: 0, acc: 0 }, log: [],
  builds: Array.from({ length: 5 }, () => ({ d: '', s: '', n: '', l: '', p: ['', '', ''] })),
  pub: { c: no(6), used: [true, true, true, true], live: false }, pace: 0,
});

type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Obj) : {});

/** Reprend une sauvegarde en gardant le type et la taille attendus : un fichier abîmé ne casse jamais l'appli. */
function merge<T>(base: T, got: unknown): T {
  if (Array.isArray(base)) {
    if (!Array.isArray(got)) return base;
    return base.map((b, i) => (i in got ? merge(b, got[i]) : b)) as T;
  }
  if (base && typeof base === 'object') {
    const g = obj(got);
    return Object.fromEntries(Object.entries(base).map(([k, b]) => [k, k in g ? merge(b, g[k]) : b])) as T;
  }
  if (typeof base === 'number') return (typeof got === 'number' && Number.isFinite(got) ? got : base) as T;
  return typeof got === typeof base ? (got as T) : base;
}
const list = <T,>(x: unknown, max: number, make: (o: Obj) => T): T[] => (Array.isArray(x) ? x.slice(0, max).map((i) => make(obj(i))) : []);
const s = (x: unknown) => (typeof x === 'string' ? x : '');
const n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, Math.round(x)));

export function clean(got: unknown, t: L): S {
  const g = obj(got);
  if (g.v !== 2) return fromV1(g, t);
  const r = merge(fresh(t), g);
  if (Array.isArray(g.h)) r.h = g.h.map(s).slice(0, 8);
  if (!r.h.length) r.h = [''];
  let id = 1;
  r.bugs = list(g.bugs, 10, (o) => ({ id: id++, t: s(o.t) })).filter((b) => b.t);
  r.solved = list(g.solved, 200, (o) => ({ id: id++, t: s(o.t) })).filter((b) => b.t);
  r.log = list(g.log, 500, (o) => ({ t: s(o.t), m: clamp(n(o.m), 0, 1), min: n(o.min), c: n(o.c), d: s(o.d) }));
  r.prof = clamp(r.prof, 0, 4); r.pace = clamp(r.pace, 0, 2); r.out = r.out === 'en' ? 'en' : 'ui';
  r.sim = r.sim.map((x) => clamp(x, 0, 2)); r.light = r.light.map((x) => clamp(x, 0, 2));
  r.fix.kind = clamp(r.fix.kind, 0, 1); r.sess.m = clamp(r.sess.m, 0, 1);
  r.scope.z = clamp(r.scope.z, 1, 30); r.scope.e = clamp(r.scope.e, 0, 30);
  for (const [c, ids] of CATS) if (!(ids as readonly string[]).includes(r.stack[c])) r.stack[c] = STACKS[r.prof][c];
  return r;
}

/** Migration douce : les réponses de la première version sont reprises, l'ancienne sauvegarde n'est pas effacée. */
function fromV1(g: Obj, t: L): S {
  const r = fresh(t), q = obj(g.questions), z = obj(q.openZones), sim = obj(g.simulator);
  if (!Object.keys(g).length) return r;
  r.prof = Math.max(0, PROFILE_IDS.indexOf(s(g.selectedProfileId)));
  r.stack = { ...STACKS[r.prof] };
  for (const [c, ids] of CATS) if ((ids as readonly string[]).includes(s(obj(g.stack)[c]))) r.stack[c] = s(obj(g.stack)[c]);
  r.name = s(q.projectName);
  r.f = ['q1PlaceEra', 'q1WeatherMood', 'q1BeforeDrama', 'q1ColorContrast', 'q2Enemies', 'q2HumanDetail', 'q2SortingRule', 'q3Weapon1', 'q3Weapon2', 'q3KeyMove', 'q4PlayerRole', 'q4FirstSecondHook', 'q5VisualLandmark'].map((k) => s(q[k]));
  if (Array.isArray(q.q5RouteSteps)) q.q5RouteSteps.slice(0, 6).forEach((x, i) => { if (s(x) && !/^Zone \d : L/.test(s(x))) r.z[i] = s(x); });
  const old = ['Arme ou outil principal du joueur', 'Arme ou outil secondaire', 'Le bâtiment final (repère visible de partout)', 'Un objet insolite propre à l’univers'];
  if (Array.isArray(q.heroAssets) && q.heroAssets.length) r.h = q.heroAssets.slice(0, 8).map((x) => (old.includes(s(x)) ? t.heroes0[old.indexOf(s(x))] : s(x)));
  r.oz = ['gameTitle', 'hudHealthDesign', 'secretWeapon', 'bonusEnemies', 'dynamicWeather'].map((k, i) => (typeof z[k] === 'boolean' ? (z[k] as boolean) : r.oz[i]));
  r.qo = [1, 2, 3, 4, 5].map((i) => q[`q${i}OpenZone`] === true);
  r.steps = r.steps.map((_, i) => obj(g.completedSteps)[`s${i}`] === true);
  r.rules = r.rules.map((_, i) => obj(g.completedStefanRules)[`r${i + 1}`] === true);
  r.polish = ['p_shadows', 'p_materials', 'p_organic', 'p_feedback', 'p_ui', 'p_export'].map((k) => obj(g.completedPolishChecks)[k] === true);
  r.sim = ['gameFormat', 'assetMethod', 'aiStrategy', 'hardwareTier'].map((k) => clamp(n(sim[k]), 0, 2));
  return r;
}

export function load(t: L): S {
  try {
    const v2 = localStorage.getItem(KEY);
    if (v2) return clean(JSON.parse(v2), t);
    const v1 = localStorage.getItem(KEY_V1);
    if (v1) return clean(JSON.parse(v1), t);
  } catch { /* stockage refusé ou abîmé */ }
  return fresh(t);
}
export function save(x: S) {
  try { localStorage.setItem(KEY, JSON.stringify(x)); } catch { /* quota */ }
}

const strings = (x: unknown): string[] => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : []);
/** Change de langue les textes fournis par l'appli (modèles, zones par défaut) ; ce que la personne a écrit reste intact. */
export function relang(x: S, a: L, b: L): S {
  if (a === b) return x;
  const pick = (t: L) => strings([t.arch, t.zones0, t.heroes0, t.animF]);
  const to = pick(b), map = new Map(pick(a).map((v, i) => [v, to[i]]));
  const tr = (v: string) => map.get(v) ?? v;
  return { ...x, name: tr(x.name), f: x.f.map(tr), z: x.z.map(tr), h: x.h.map(tr), anim: x.anim.map(tr) };
}
/** Trop grand pour un premier jeu ? */
export const tooBig = (x: S) => x.scope.m || x.scope.z > 6 || x.scope.e > 5;
