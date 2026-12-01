// Régénère INDEX.md et A-TRANCHER.md à partir des fiches.
// Usage : node base-locmate/outils/generer-index.mjs
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const RUBRIQUES = {
  '01-droit-monaco': 'Droit monégasque',
  '02-comptabilite': 'Comptabilité',
  '03-process-metier': 'Process métier',
  '04-automatisations': 'Automatisations',
  '05-documents': 'Documents',
  '06-produit': 'Produit',
  '07-strategie-marche': 'Stratégie et marché',
  '08-marque': 'Marque',
}

const field = (fm, k) => (fm.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1] ?? '').replace(/\s+#.*$/, '').replace(/^["']|["']$/g, '').trim()
const cell = (s) => s.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim()

const fiches = []
for (const dir of Object.keys(RUBRIQUES)) {
  const p = join(ROOT, dir)
  if (!statSync(p, { throwIfNoEntry: false })) continue
  for (const f of readdirSync(p).filter((f) => f.endsWith('.md')).sort()) {
    const txt = readFileSync(join(p, f), 'utf8')
    const fm = txt.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
    const body = txt.slice(fm.length + 8)
    const bref = (body.match(/>\s*\*\*En bref\*\*\s*:?\s*([\s\S]*?)(\n\n|\n#|$)/)?.[1] ?? '').replace(/\n>\s?/g, ' ').replace(/^\s*\S/, (c) => c.toUpperCase())
    const trancher = body.match(/\n## À trancher\s*\n([\s\S]*?)(?=\n## |$)/)?.[1]?.trim()
    fiches.push({ dir, file: f, id: field(fm, 'id'), titre: field(fm, 'titre'), statut: field(fm, 'statut') || 'acquis', bref, trancher })
  }
}

// INDEX
let idx = `# Index des fiches\n\n${fiches.length} fiches. Fichier généré : ne pas modifier à la main, lancer \`node base-locmate/outils/generer-index.mjs\` après avoir ajouté ou modifié une fiche.\n\nLégende : ◐ = contient un point à trancher.\n\n## Sommaire\n`
for (const [dir, nom] of Object.entries(RUBRIQUES)) {
  const n = fiches.filter((f) => f.dir === dir).length
  idx += `- [${nom}](#${nom.toLowerCase().replace(/ /g, '-').replace(/[^a-zà-ÿ-]/g, '')}) · ${n} fiches\n`
}
for (const [dir, nom] of Object.entries(RUBRIQUES)) {
  const list = fiches.filter((f) => f.dir === dir)
  idx += `\n## ${nom}\n\n| Fiche | En bref |\n|---|---|\n`
  for (const f of list) idx += `| ${f.trancher ? '◐ ' : ''}[${cell(f.titre)}](${dir}/${f.file}) | ${cell(f.bref)} |\n`
}
writeFileSync(join(ROOT, 'INDEX.md'), idx)

// À TRANCHER
const open = fiches.filter((f) => f.trancher)
let at = `# À trancher\n\nToutes les décisions encore ouvertes, rassemblées depuis les fiches (section « À trancher »). Fichier généré : pour fermer un point, le décider, mettre à jour la fiche (retirer la section), ajouter une ligne dans [DECISIONS.md](DECISIONS.md), puis relancer \`node base-locmate/outils/generer-index.mjs\`.\n\n${open.length} fiches concernées.\n`
for (const [dir, nom] of Object.entries(RUBRIQUES)) {
  const list = open.filter((f) => f.dir === dir)
  if (!list.length) continue
  at += `\n## ${nom}\n`
  for (const f of list) at += `\n### [${f.titre}](${dir}/${f.file})\n\n${f.trancher}\n`
}
writeFileSync(join(ROOT, 'A-TRANCHER.md'), at)
console.log(`${fiches.length} fiches indexées, ${open.length} avec un point à trancher.`)
