// Reprend la base de l'artefact (agences + réglages) telle que relue par db_list / db_get, depuis le journal de la session.
// Usage : node tools/extract-artefact.mjs <journal.jsonl>  →  data/artefact.json
import { readFileSync, writeFileSync } from 'node:fs';
const strings = [];
const walk = (v) => { if (typeof v === 'string') { if (v.includes('<untrusted-document-')) strings.push(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
for (const line of readFileSync(process.argv[2], 'utf8').split('\n')) { if (!line.includes('untrusted-document-')) continue; try { const j = JSON.parse(line); if (j.type === 'user') walk(j); } catch { /* ligne partielle */ } }
const docs = (s) => { const m = /<untrusted-document-(\w+)>\n([\s\S]*?)\n<\/untrusted-document-\1>/.exec(s); return m ? m[2].split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []; };
let agencies = null, settings = null;
for (const s of strings) {
  const d = docs(s); if (!d.length) continue;
  if (d.length >= 100 && d[0].id === 'a001' && d.every((x) => x.data && x.data.name)) agencies = d;
  if (d.length === 1 && d[0].steps && d[0].thanks) settings = d[0];
}
if (!agencies || !settings) { console.error('Relevé introuvable dans le journal.'); process.exit(1); }
writeFileSync(new URL('../data/artefact.json', import.meta.url), JSON.stringify({ settings, agencies: agencies.map((x) => ({ id: x.id, ...x.data })) }, null, 1));
console.log(agencies.length, 'agences ·', agencies.filter((a) => a.data.hook).length, 'accroches ·', agencies.filter((a) => a.data.ready).length, 'prête(s) · objet :', settings.steps[0].subject);
