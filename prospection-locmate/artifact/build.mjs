// Assemble l'artefact : une seule page HTML autonome (styles, logo, règles communes, moteur, interface).
// Usage : node artifact/build.mjs            -> artifact/dist/index.html (à publier)
//         node artifact/build.mjs --test     -> ajoute artifact/dist/test.html, avec une fausse base en mémoire pour les essais locaux
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const core = read('lib/core.js').replace(/^export \{/m, 'return {');
if (core.includes('export ')) throw new Error('lib/core.js : un seul « export { … } » final est attendu.');
const logo = 'data:image/svg+xml;base64,' + Buffer.from(read('public/logo-mark.svg')).toString('base64');

const sig = 'data:image/png;base64,' + readFileSync(join(root, 'public/logo-signature.png')).toString('base64');

function page(extraHead = '') {
  let html = read('public/index.html')
    .replace('<link rel="icon" href="logo-mark.svg">\n', '')
    .replace('<link rel="stylesheet" href="app.css">', () => `<style>\n${read('public/app.css')}</style>${extraHead}`)
    .replaceAll('src="logo-mark.svg"', `src="${logo}"`)
    .replace('<script src="app.js"></script>', () =>
      `<script>\nwindow.LM_LOGO = '${sig}';\nconst Core = (function () {\n${core}\n})();\n${read('artifact/backend.js')}\n</script>\n<script>\n${read('public/app.js')}\n</script>`);
  if (/(src|href)="(?!https:\/\/fonts\.|data:|#)[^"]*"/.test(html.replace(/<script>[\s\S]*?<\/script>/g, ''))) throw new Error('Une ressource locale n’a pas été intégrée.');
  return html;
}

mkdirSync(join(root, 'artifact/dist'), { recursive: true });
writeFileSync(join(root, 'artifact/dist/index.html'), page());
console.log('artifact/dist/index.html', (page().length / 1024).toFixed(0) + ' Ko');

if (process.argv.includes('--test')) {
  const { parseCsv, rowToAgency } = await import('../lib/core.js');
  const seed = parseCsv(read('data/agences.csv')).map(rowToAgency).filter(Boolean);
  const mock = `<script>
/* Fausse base en mémoire, pour les essais hors de claude.ai uniquement. */
(function () {
  const docs = new Map(), subs = new Set();
  ${JSON.stringify(seed)}.forEach((a, i) => docs.set('agencies/a' + String(i + 1).padStart(3, '0'), a));
  const snapDoc = (path) => ({ id: path.split('/').pop(), exists: docs.has(path), data: () => docs.get(path), metadata: { fromCache: false, hasPendingWrites: false } });
  const fire = () => subs.forEach((f) => setTimeout(f, 0));
  const db = {
    doc: (path) => ({ id: path.split('/').pop(), path,
      get: async () => snapDoc(path),
      set: async (data) => { docs.set(path, JSON.parse(JSON.stringify(data))); fire(); },
      delete: async () => { docs.delete(path); fire(); },
      onSnapshot: (next) => { const f = () => next(snapDoc(path)); subs.add(f); setTimeout(f, 30); return () => subs.delete(f); } }),
    collection: (coll) => { const q = {
      limit: () => q,
      onSnapshot: (next) => { const f = () => { const d = [...docs.keys()].filter((k) => k.startsWith(coll + '/')).sort().map(snapDoc); next({ docs: d, size: d.length, empty: !d.length }); }; subs.add(f); setTimeout(f, 30); return () => subs.delete(f); } };
      return q; },
  };
  window.__docs = docs;
  const sample = async (p) => /"phrase"/.test(p) ? ({ text: '{"phrase":"On a notamment vu que votre agence suivait de près ses propriétaires. C’est justement ce type de suivi qu’on souhaite faciliter."}' }) : ({ text: 'Voici : {"categorie":"interesse","interet":5,"resume":"Veut une démonstration la semaine prochaine.","action":"Proposer deux créneaux par e-mail."}' });
  window.claude = { use: async (name) => (name === 'db' ? db : name === 'sample' ? sample : null) };
})();
</script>`;
  writeFileSync(join(root, 'artifact/dist/test.html'), page(mock));
  console.log('artifact/dist/test.html');
}
