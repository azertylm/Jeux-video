import { DIRS, optIndex, type Cat } from './data';
import { f, type L } from './i18n';
import { type S, tooBig } from './state';

const or = (v: string, d: string) => v.trim() || d;
const cell = (v: string) => v.replace(/\|/g, '/').replace(/\s+/g, ' ');
export const dirName = (x: S) => x.folder.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40) || 'MonJeu';

function vars(x: S, O: L, note: boolean) {
  const opt = (c: Cat) => O.opts[optIndex(c, x.stack[c])].n;
  const ans = x.f.map((v, i) => or(v, O.defs[i]));
  const z = x.z.map((v, i) => or(v, O.zones0[i]));
  const h = x.h.filter((v) => v.trim());
  const heroes = h.length ? h : O.heroes0;
  const eco = x.prof < 3;
  const admin = O.admin.filter((_, i) => x.admin[i]).map((a) => `- **${a.l}** — ${a.s}`);
  const light = O.lights.map((l, i) => `- ${[l.ka, l.kb, l.kc][x.light[i]]}`).join('\n');
  const open = [
    ...O.oz.filter((_, i) => x.oz[i]).map((o) => `- ${o.md}`),
    ...O.cards.filter((_, i) => x.qo[i]).map((c) => f(O.gameX.oq, { x: c.t })),
  ];
  const amb = f(O.gameX.amb, { z: x.scope.z, e: x.scope.e, m: x.scope.m ? O.gameX.multi : '' });
  return {
    eco, ans, heroes, z,
    v: {
      name: or(x.name, O.gameX.untitled), profile: O.profiles[x.prof].title, note: note ? O.gameX.note : '',
      brain: opt('brain'), judge: opt('judge'), img: opt('images2d'), a3d: opt('assets3d'), engine: opt('engine'), audio: opt('audio'), hw: opt('hardware'),
      ...Object.fromEntries(ans.map((a, i) => [`f${i}`, a])), ...Object.fromEntries(z.map((a, i) => [`z${i}`, cell(a)])),
      route: z.map((a, i) => `${i + 1}. ${a}`).join(' → '), heroL: heroes.join(', '), light, amb,
      open: open.join('\n') || O.gameX.open0, admin: `${admin.join('\n') || O.gameX.adm0}\n- ${O.adminP.rm}`,
      dir: dirName(x),
    } as Record<string, string>,
  };
}

export function gameMd(x: S, O: L, note = false) {
  const { v, heroes } = vars(x, O, note);
  if (x.weekend) return f(O.wk, v);
  const md = f(O.game, { ...v, heroes: heroes.map((h) => `- [ ] ${h}`).join('\n') });
  return tooBig(x) ? md.replace(/\n\n## 1\./, `\n\n${v.amb}\n\n## 1.`) : md;
}

export function howMd(x: S, O: L, note = false) {
  const { v, eco } = vars(x, O, note);
  const X = O.howX;
  const roles = O.roles.filter((_, i) => x.roles[i]);
  return f(O.how, {
    ...v, nimg: eco ? 6 : 12,
    mode: x.prof === 4 ? O.rolesP.par : O.rolesP.seq,
    roles: (roles.length ? roles : O.roles).map((r, i) => `${i + 1}. **${r.t}** — ${r.b}`).join('\n'),
    org: f(x.prof === 4 ? X.org2 : x.prof === 3 ? X.org1 : X.org0, v),
    video: eco ? X.v0 : X.v1, bots: eco ? X.b0 : X.b1,
  });
}

export function prompts(x: S, O: L, note = false) {
  const { v, eco, heroes } = vars(x, O, note);
  const all = { ...v, batch: eco ? O.prX.b0 : O.prX.b1, hero: heroes[0], heroes: heroes.slice(1).join(', ') || v.f12 };
  return O.pr.map((p, i) => ({ code: `P${i + 1}`, t: p.t, s: p.s, w: f(p.w, all), c: f(p.c, all) + (note ? O.gameX.note : '') }));
}
export const promptsMd = (x: S, O: L, note = false) =>
  `# PROMPTS\n\n${prompts(x, O, note).map((p) => `## ${p.code} — ${p.t}\n${p.w}\n\n\`\`\`text\n${p.c}\n\`\`\``).join('\n\n')}\n`;

export const bugsMd = (x: S, O: L) =>
  f(O.bugsR, { name: or(x.name, O.gameX.untitled), list: x.bugs.map((b, i) => `#${i + 1} — ${b.t}`).join('\n') || `- ${O.ui.none}` });

/** Scripts lisibles : ils créent des dossiers vides, rien d'autre. Le nom est limité aux lettres simples, chiffres, - et _. */
export function setupSh(x: S) {
  const d = dirName(x);
  return `#!/bin/sh\n# Atelier Jeu IA : cree les dossiers de "${d}" a cote de ce fichier. N'efface rien.\nset -e\ncd "$(dirname "$0")"\nmkdir -p "${d}/docs"\n${DIRS.map((k) => `mkdir -p "${d}/MODELS/${k}"`).join('\n')}\necho "OK : ${d}"\n`;
}
export function setupBat(x: S) {
  const d = dirName(x);
  return ['@echo off', `rem Atelier Jeu IA : cree les dossiers de "${d}" a cote de ce fichier. N'efface rien.`, 'cd /d "%~dp0"',
    ...['docs', ...DIRS.map((k) => `MODELS\\${k}`)].map((k) => `if not exist "${d}\\${k}" mkdir "${d}\\${k}"`), `echo OK : ${d}`, 'pause', ''].join('\r\n');
}
