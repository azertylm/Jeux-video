/** Les 6 langues ont exactement la même forme : aucune clé absente, vide, en trop, ni variable {x} perdue. */
import { readFileSync } from 'node:fs';
const lire = (l) => JSON.parse(readFileSync(new URL(`../src/locales/${l}.json`, import.meta.url), 'utf8'));
const plat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[p + k, v]] : plat(v, `${p}${k}.`)));
const vars = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
const ref = plat(lire('fr')), fautes = [];
for (const l of ['fr', 'en', 'es', 'de', 'pt', 'it']) {
  const m = new Map(plat(lire(l)));
  if (m.size !== ref.length) fautes.push(`${l} : ${m.size} textes au lieu de ${ref.length}`);
  for (const [k, v] of ref) {
    const t = m.get(k);
    if (!t?.trim()) fautes.push(`${l} : ${k} manque`);
    else if (vars(t) !== vars(v)) fautes.push(`${l} : ${k} variables ${vars(t)} ≠ ${vars(v)}`);
    // Une phrase longue identique au français n'a sûrement pas été traduite.
    else if (l !== 'fr' && !k.endsWith('.stack') && t === v && v.split(' ').length > 6) fautes.push(`${l} : ${k} non traduit`);
  }
}
if (fautes.length) { console.error(fautes.join('\n')); process.exit(1); }
console.log(`Langues : 6 × ${ref.length} textes, tous présents.`);
