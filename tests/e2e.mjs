/**
 * Contrôle complet du build statique, dans un vrai navigateur.
 *   bun run build:static && PLAYWRIGHT=<paquet> HUB=<dépôt Alphabette> node tests/e2e.mjs
 * HUB sert les vrais fichiers de la barre commune. Variables : CHROME_PATH, CAPTURES.
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';

const racine = path.resolve(import.meta.dirname, '..'), dist = path.join(racine, 'dist');
const HUB = path.resolve(process.env.HUB ?? path.join(racine, '../alphabette')), CAP = process.env.CAPTURES;
if (CAP) mkdirSync(CAP, { recursive: true });
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const serveur = createServer((q, r) => {
  const u = new URL(q.url, 'http://x').pathname, m = /^\/(?:apps\/)?atelier-jeu-ia\/(.*)$/.exec(u);
  // En local, la barre commune cherche ses images et son API sur la même adresse : on lui sert les fichiers du hub.
  if (u.startsWith('/api/')) return r.writeHead(200, { 'content-type': 'application/json' }).end(u === '/api/apps' ? readFileSync(path.join(HUB, 'data/apps-registry.json')) : '{}');
  const f = m ? path.join(dist, m[1] || 'index.html') : path.join(HUB, 'public', decodeURIComponent(u));
  if (!(f.startsWith(dist) || f.startsWith(path.join(HUB, 'public'))) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }).end(readFileSync(f));
}).listen(0);
const base = `http://127.0.0.1:${serveur.address().port}`, URLP = `${base}/atelier-jeu-ia/`;
const nav = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {});
const erreurs = [], externes = new Set();

async function page(vp, langue, prefs = {}) {
  const ctx = await nav.newContext({ viewport: vp, locale: 'fr-FR', acceptDownloads: true, serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] });
  await ctx.addInitScript(([l, p]) => { try { if (l && !localStorage.getItem('ab_atelier_jeu_ia_lang')) localStorage.setItem('ab_atelier_jeu_ia_lang', l); if (!localStorage.getItem('alphabette.prefs')) localStorage.setItem('alphabette.prefs', JSON.stringify(p)); } catch {} }, [langue, prefs]);
  await ctx.route((u) => u.origin !== base, (r) => {
    const u = new URL(r.request().url());
    if (/^(blob|data):/.test(u.protocol)) return r.continue();
    if (!/(^|\.)alphabette\.(fr|eu)$/.test(u.hostname)) externes.add(u.origin);
    const f = path.join(HUB, 'public', decodeURIComponent(u.pathname));
    return existsSync(f) && statSync(f).isFile() ? r.fulfill({ path: f, headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{}' });
  });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erreurs.push(`JS ${e.message}`));
  p.on('console', (m) => m.type() === 'error' && erreurs.push(`console ${m.text()} ${m.location().url}`));
  p.on('response', (r) => r.status() >= 400 && erreurs.push(`${r.status()} ${r.url()}`));
  await p.goto(URLP); await p.waitForSelector('main h1'); await p.waitForSelector('#ab-barres');
  return p;
}

/** Débordement, taille des zones tactiles, contraste, texte brut non traduit : tout l'écran de l'appli. */
const inspecter = (p) => p.evaluate(() => {
  const out = [], app = document.querySelector('dialog[open]') ?? document.querySelector('.app'), z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
  const de = document.documentElement;
  if (de.scrollWidth > de.clientWidth) {
    const w = innerWidth; const c = [...app.querySelectorAll('*')].find((e) => e.getBoundingClientRect().right > w + 1);
    out.push(`déborde ${de.scrollWidth - de.clientWidth}px ${c?.className || c?.tagName} ${c?.textContent?.slice(0, 40)}`);
  }
  const rgb = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { c: m.slice(0, 3), a: m[3] ?? 1 }; };
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const fond = (e) => { for (; e; e = e.parentElement) { const b = rgb(getComputedStyle(e).backgroundColor); if (b.a > 0.99) return b.c; } return [255, 255, 255]; };
  for (const e of app.querySelectorAll('*')) {
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('svg,.sr')) continue;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    const actif = e.matches('button,a,select,textarea,label.check,.choice label,input:not([type=checkbox],[type=radio])');
    if (actif && (r.width / z < 47.9 || r.height / z < 47.9)) out.push(`petit ${Math.round(r.width / z)}×${Math.round(r.height / z)} ${e.tagName} ${e.textContent.slice(0, 30)}`);
    if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && !['PRE'].includes(e.tagName) && s.display !== 'inline') out.push(`coupé ${e.scrollWidth - e.clientWidth}px ${e.className || e.tagName} ${e.textContent.slice(0, 40)}`);
    const t = [...e.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()).map((n) => n.data).join(' ');
    if (t) {
      const a = lum(rgb(s.color).c), b = lum(fond(e)), k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (k <= 7) out.push(`contraste ${k.toFixed(2)} ${e.className || e.tagName} « ${t.slice(0, 30)} »`);
      if (/undefined|\[object|\bNaN\b|\{\w+\}/.test(t)) out.push(`brut « ${t.slice(0, 60)} »`);
      if (parseFloat(s.fontSize) < 16 && !e.closest('.botnav')) out.push(`police ${s.fontSize} « ${t.slice(0, 30)} »`);
    }
    if (e.matches('button,a,select') && !(e.getAttribute('aria-label') || e.textContent.trim() || e.labels?.length)) out.push('bouton sans nom');
  }
  return [...new Set(out)];
});

const VP = { mobile: { width: 360, height: 800 }, bureau: { width: 1280, height: 800 } };
const onglets = (p, vp) => p.locator(vp === 'mobile' ? '.botnav button' : '.topnav button');
let ecrans = 0; const defauts = [];
async function tout(vp, theme, langue, density = 'normal') {
  const p = await page(VP[vp], langue, { theme, density }), ou = `${vp}/${theme}/${langue}/${density}`;
  assert.equal(await p.getAttribute('html', 'data-ab-theme'), theme); assert.equal(await p.getAttribute('html', 'lang'), langue);
  assert.equal(await p.getAttribute('html', 'data-accent'), theme === 'nuit' ? '#7DD3FC' : '#0F52BA');
  const voir = async (n) => { ecrans++; for (const d of await inspecter(p)) defauts.push(`${ou}/${n} : ${d}`); };
  for (let i = 0; i < 6; i++) {
    await onglets(p, vp).nth(i).click(); await voir(`onglet ${i}`);
    if (CAP && density === 'normal' && (langue === 'fr' || langue === 'de')) await p.screenshot({ path: path.join(CAP, `${vp}-${theme}-${langue}-${i}.png`) });
    const n = await p.locator('main .drawer > .row > h3 > button').count();
    for (let k = 0; k < n; k++) {
      const b = p.locator('main .drawer > .row > h3 > button').nth(k);
      if ((await b.getAttribute('aria-expanded')) === 'false') await b.click();
      await voir(`onglet ${i} tiroir ${k}`);
      const ch = p.locator('main .drawer .body .choice').first(), c = i === 2 ? await ch.locator('input').count() : 0;
      for (let m = 1; m < c; m++) { await ch.locator('label').nth(m).click(); await voir(`onglet ${i} tiroir ${k} choix ${m}`); }
    }
    if (i === 4) for (const m of [1, 2]) { await p.locator('main .card').nth(1).locator('.choice label').nth(m).click(); await voir(`documents ${m}`); }
    if (i === 5) { await p.locator('main > .choice label').nth(1).click(); await voir('glossaire'); }
  }
  await onglets(p, vp).nth(2).click(); await p.locator('main .card .btn.main').first().click(); await p.waitForSelector('dialog[open]');
  for (let k = 0; k < 9; k++) {
    await voir(`mains libres ${k}`);
    if (k === 0) for (const h of await p.locator('.four button').evaluateAll((b) => b.map((x) => x.offsetHeight))) assert.ok(h >= 56);
    if (CAP && k === 3 && density === 'normal') await p.screenshot({ path: path.join(CAP, `mains-libres-${vp}-${theme}-${langue}.png`) });
    await p.locator('.four button.main').click();
  }
  await p.context().close();
}
for (const vp of ['mobile', 'bureau']) for (const theme of ['jour', 'nuit']) for (const l of ['fr', 'en', 'de']) await tout(vp, theme, l);
for (const l of ['es', 'pt', 'it']) await tout('mobile', 'jour', l);
for (const d of ['large', 'xlarge']) await tout('mobile', 'jour', 'de', d);
assert.deepEqual(defauts, []);
console.log(`Points 1 à 3 : ${ecrans} écrans contrôlés, aucun défaut.`);

// 4. Parcours complet
{
  const p = await page(VP.mobile, 'fr'), t = (i) => onglets(p, 'mobile').nth(i).click();
  const lire = async (b) => { const [d] = await Promise.all([p.waitForEvent('download'), b.click()]); return { nom: d.suggestedFilename(), f: await d.path() }; };
  const vers = async (l) => { await p.selectOption('#lang', l); await p.waitForFunction((x) => document.documentElement.lang === x, l); };
  await t(1); await p.locator('.grid.three .btn').nth(1).click();
  const lieu = () => p.locator('main textarea').nth(1).inputValue();
  assert.match(await lieu(), /archipel/); await vers('en'); assert.match(await lieu(), /archipelago/); assert.match(await p.title(), /From zero/);
  await vers('de'); assert.match(await lieu(), /Inselgruppe/); await vers('fr'); assert.match(await lieu(), /archipel/);
  await p.locator('main textarea').nth(2).fill('Ma météo à moi | {f0}');
  await vers('en'); assert.equal(await p.locator('main textarea').nth(2).inputValue(), 'Ma météo à moi | {f0}'); await vers('fr');
  // Ambition trop grande → alerte → format léger, sans rien perdre
  await p.getByText('Multijoueur ou MMO').click(); await p.getByText('C’est un beau rêve').waitFor();
  await p.getByRole('button', { name: 'Activer le format Premier Week-End' }).click();
  await t(4); let pre = await p.locator('main pre').first().textContent();
  assert.match(pre, /Premier Week-End/); assert.match(pre, /Plus tard/); assert.match(pre, /multijoueur/);
  await t(1); await p.getByRole('button', { name: 'Revenir au rêve complet' }).click();
  // Sortie en anglais, interface en français
  await t(4); await p.locator('.choice label', { hasText: 'Anglais optimisé pour l’IA' }).click(); await p.waitForFunction(() => /The 5 answers/.test(document.querySelector('main pre').textContent));
  pre = await p.locator('main pre').first().textContent();
  assert.match(pre, /A small 1950s archipelago/); assert.match(pre, /Ma météo à moi \| \{f0\}/); assert.match(pre, /another language/);
  assert.equal(await p.getAttribute('html', 'lang'), 'fr');
  // Top 10 des bugs
  await t(3); await p.locator('#tool-7 h3 button').click();
  for (let i = 1; i <= 11; i++) { await p.locator('#tool-7 textarea').fill(`Bug ${i}`); await p.locator('#tool-7 .btn.main').first().click(); }
  assert.equal(await p.locator('.bugs li').count(), 10, 'jamais plus de 10');
  await p.getByRole('button', { name: 'Monter en priorité : Bug 2', exact: true }).click(); assert.match(await p.locator('.bugs li').first().textContent(), /#1 Bug 2/);
  await p.getByRole('button', { name: 'Marquer comme résolu : Bug 1', exact: true }).click(); assert.equal(await p.locator('.bugs li').count(), 9);
  await p.getByRole('button', { name: 'Copier le rapport Top 10' }).click();
  const presse = await p.evaluate(() => navigator.clipboard.readText()); assert.match(presse, /FORBIDDEN/); assert.match(presse, /#1 — Bug 2/);
  // Anti-ratés 3D
  await p.locator('#tool-0 h3 button').click(); assert.match(await p.locator('#tool-0').textContent(), /0 sur 6/);
  for (let i = 0; i < 6; i++) await p.locator('#tool-0 .check').nth(i).click(); assert.match(await p.locator('#tool-0').textContent(), /6 sur 6/);
  // Les réglages arrivent bien dans les documents
  await p.locator('#tool-5 h3 button').click(); await p.locator('#tool-5 .check').nth(4).click();
  await p.locator('#tool-6 h3 button').click(); await p.locator('#tool-6 .check').nth(5).click();
  await p.locator('#tool-8 h3 button').click(); await p.locator('#tool-8 textarea').fill('Régler la caméra'); await p.getByRole('button', { name: 'Démarrer' }).click(); await p.waitForTimeout(1200); await p.getByRole('button', { name: 'Terminer et enregistrer' }).click();
  assert.match(await p.locator('.log').textContent(), /Régler la caméra/);
  await t(4);
  const g = await lire(p.getByRole('button', { name: 'Télécharger GAME.md' })); assert.equal(g.nom, 'GAME.md'); const gm = readFileSync(g.f, 'utf8'); assert.match(gm, /Invincibility/); assert.doesNotMatch(gm, /Photo mode/);
  await p.locator('main .card').nth(1).locator('.choice label').nth(1).click();
  const h = await lire(p.getByRole('button', { name: 'Télécharger HOW_TO_WORK.md' })); assert.doesNotMatch(readFileSync(h.f, 'utf8'), /Layered audio/);
  await p.locator('main .card').nth(3).locator('textarea').fill('Mon Jeu"; rm -rf ~');
  await p.locator('.choice label', { hasText: 'Windows (.bat)' }).click(); const bat = await lire(p.getByRole('button', { name: 'setup_folders.bat' }));
  await p.locator('.choice label', { hasText: 'Mac et Linux (.sh)' }).click(); const sh = await lire(p.getByRole('button', { name: 'setup_folders.sh' }));
  const { execFileSync } = await import('node:child_process'), { mkdtempSync, copyFileSync, readdirSync } = await import('node:fs'), os = await import('node:os');
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'atelier-')); copyFileSync(sh.f, path.join(tmp, 's.sh')); execFileSync('sh', [path.join(tmp, 's.sh')]);
  assert.deepEqual(readdirSync(tmp).sort(), ['MonJeurm-rf', 's.sh']); assert.equal(readdirSync(path.join(tmp, 'MonJeurm-rf/MODELS')).length, 8);
  assert.match(readFileSync(bat.f, 'latin1'), /\r\nif not exist "MonJeurm-rf\\MODELS\\ennemis" mkdir/);
  const z = await lire(p.getByRole('button', { name: 'Télécharger le pack .zip' })); assert.equal(z.nom, 'mon-jeu-atelier-ia.zip');
  const noms = execFileSync('python3', ['-I', '-c', 'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print("\\n".join(z.namelist()));z.read("GAME.md").decode()', z.f], { encoding: 'utf8' }).trim().split('\n');
  assert.deepEqual(noms.sort(), ['BUGS_TOP10.md', 'GAME.md', 'HOW_TO_WORK.md', 'PROMPTS_ETAPE_PAR_ETAPE.md', 'project_backup.json', 'setup_folders.bat', 'setup_folders.sh']);
  // Persistance, puis aller-retour de la sauvegarde
  await p.reload(); await p.waitForSelector('main h1'); await t(1); assert.match(await lieu(), /archipel/); await t(3); await p.locator('#tool-7 h3 button').click(); assert.equal(await p.locator('.bugs li').count(), 9);
  await t(4); const sv = await lire(p.getByRole('button', { name: 'Exporter (.json)' }));
  await p.getByRole('button', { name: 'Tout effacer' }).click(); await p.getByRole('button', { name: 'Oui, tout effacer' }).click(); await t(1); assert.equal(await lieu(), '');
  await t(4); await p.setInputFiles('input[type=file]', sv.f); await p.getByText('Sauvegarde importée.').waitFor(); await t(1); assert.match(await lieu(), /archipel/);
  await t(4); await p.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('[1]') }); await p.getByText('Fichier illisible').waitFor();
  // Bascule jour/nuit par la barre commune
  const avant = await p.getAttribute('html', 'data-ab-theme'); await p.locator('#ab-theme').click(); await p.waitForFunction((a) => document.documentElement.dataset.abTheme !== a && document.documentElement.dataset.accent === (a === 'nuit' ? '#0F52BA' : '#7DD3FC'), avant);
  await p.context().close(); console.log('Point 4 : parcours complet, téléchargements réels et persistance.');
}
// 4 bis. Reprise d'une sauvegarde de la première version ; langue détectée
{
  const p = await page(VP.mobile, null);
  await p.evaluate(() => { localStorage.removeItem('ab_atelier_jeu_ia_v2'); localStorage.setItem('ab_atelier_jeu_ia_v1', JSON.stringify({ version: 1, selectedProfileId: 'indie-godot', stack: { engine: 'unity' }, questions: { projectName: 'Vieux projet', q1PlaceEra: 'Un vieux port', q5RouteSteps: ['Zone 1 : Le point d’arrivée', 'Ma rue', '', '', '', ''], openZones: { gameTitle: false } }, completedSteps: { s0: true } })); });
  await p.evaluate(() => { window.addEventListener('beforeunload', () => {}); }); await p.reload(); await p.waitForSelector('main h1'); await onglets(p, 'mobile').nth(1).click();
  assert.equal(await p.locator('main textarea').nth(1).inputValue(), 'Un vieux port');
  const v2 = await p.evaluate(() => [JSON.parse(localStorage.getItem('ab_atelier_jeu_ia_v2')), !!localStorage.getItem('ab_atelier_jeu_ia_v1')]);
  assert.equal(v2[0].prof, 2); assert.equal(v2[0].stack.engine, 'unity'); assert.equal(v2[0].z[1], 'Ma rue'); assert.equal(v2[0].steps[0], true); assert.ok(v2[1]);
  await p.context().close();
  const c = await nav.newContext({ locale: 'it-IT' }); await c.route((u) => u.origin !== base, (r) => r.abort()); const q = await c.newPage(); await q.goto(URLP); await q.waitForSelector('main h1'); assert.equal(await q.getAttribute('html', 'lang'), 'it'); await c.close();
  console.log('Migration v1 → v2 et détection de la langue.');
}
// 4 ter. Voix et dictée : la bonne langue
{
  const p = await page(VP.mobile, 'de');
  await p.evaluate(() => { window.dit = []; Object.defineProperty(window.speechSynthesis, 'getVoices', { value: () => [{ lang: 'de-DE' }] }); const U = window.SpeechSynthesisUtterance; window.SpeechSynthesisUtterance = function (t) { const u = new U(t); let v; Object.defineProperty(u, 'voice', { set: (x) => { v = x; }, get: () => v }); return u; }; const s = (u) => window.dit.push([u.lang, u.text]); if (window.alphabetteAudio) window.alphabetteAudio.speakOrigine = s; const a = window.speechSynthesis; Object.defineProperty(a, 'speak', { value: s, configurable: true }); window.webkitSpeechRecognition = class { start() { window.rec = this.lang; setTimeout(() => { this.onresult({ results: [[{ transcript: 'Hallo Welt' }]] }); this.onend(); }, 50); } stop() {} }; window.SpeechRecognition = window.webkitSpeechRecognition; });
  await onglets(p, 'mobile').nth(2).click(); await p.locator('#step-0 .body .btn').first().click();
  const dit = await p.evaluate(() => window.dit); assert.ok(dit.length > 1 && dit.every((d) => d[0] === 'de-DE'), 'lecture en allemand');
  await onglets(p, 'mobile').nth(1).click(); await p.locator('main .field .btn.sq').nth(1).click(); await p.waitForFunction(() => document.querySelectorAll('main textarea')[1].value === 'Hallo Welt'); assert.equal(await p.evaluate(() => window.rec), 'de-DE');
  await p.context().close(); console.log('Voix et dictée suivent la langue.');
}
// 4 quater. Octet ne cache aucun onglet ; le bouton Abonnement mène aux tarifs officiels
for (const density of ['normal', 'large', 'xlarge']) {
  const p = await page(VP.mobile, 'fr', { density }); await p.waitForSelector('.ab-octet', { state: 'attached', timeout: 15000 }); await p.addStyleTag({ content: 'html body div#ab-octet.ab-octet{display:flex!important}' }); /* visible sur lidarsol.fr, caché sur alphabette.eu */ await p.waitForTimeout(500);
  const caches = await p.evaluate(() => [...document.querySelectorAll('.botnav button')].filter((b) => { const r = b.getBoundingClientRect(); return [0.15, 0.5, 0.85].some((k) => !b.contains(document.elementFromPoint(r.left + r.width * k, r.top + r.height / 2))); }).map((b) => b.textContent));
  assert.deepEqual(caches, [], `onglets cachés (${density})`); assert.match(await p.locator('.ab-abonner').first().getAttribute('href'), /#tarifs$/);
  if (CAP) await p.screenshot({ path: path.join(CAP, `octet-${density}.png`) });
  await p.context().close();
}
console.log('Octet ne cache aucun onglet.');
// 5. Impression
{
  const p = await page(VP.bureau, 'fr', { theme: 'nuit' }); await onglets(p, 'bureau').nth(1).click(); await p.locator('.grid.three .btn').first().click();
  await p.emulateMedia({ media: 'print' });
  const v = await p.evaluate(() => ({ app: getComputedStyle(document.querySelector('.app')).display, barre: getComputedStyle(document.querySelector('#ab-barres')).display, fiche: document.querySelector('.sheet').innerText, encre: getComputedStyle(document.querySelector('.sheet')).color, fond: getComputedStyle(document.body).backgroundColor }));
  assert.equal(v.app, 'none'); assert.equal(v.barre, 'none'); assert.equal(v.encre, 'rgb(0, 0, 0)'); assert.equal(v.fond, 'rgb(255, 255, 255)'); assert.match(v.fiche, /Tramontane/); assert.match(v.fiche, /La gare enneigée/);
  const pdf = await p.pdf({ format: 'A4', path: CAP && path.join(CAP, 'fiche.pdf') }), n = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length; assert.ok(n >= 1 && n <= 2, `${n} pages`);
  await p.context().close(); console.log(`Point 5 : mode mains libres et fiche imprimée (${n} page${n > 1 ? 's' : ''}).`);
}
assert.deepEqual([...externes], [], 'aucun appel vers un autre site'); assert.deepEqual(erreurs, []);
console.log('Aucune erreur JavaScript, aucun 404, aucun appel extérieur.');
await nav.close(); serveur.close();
