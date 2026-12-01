// Recopie dans la base du serveur ce qui a été saisi dans l'artefact (data/artefact.json) : agences et réglages.
// Refuse de tourner si des e-mails ont déjà été notés, pour ne rien écraser (--force pour passer outre).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
try { process.loadEnvFile(join(import.meta.dirname, '..', '.env')); } catch { /* pas de .env */ }
const { q, now, newToken, setSetting, ROOT } = await import('../lib/db.js');
const { settings, agencies } = JSON.parse(readFileSync(join(ROOT, 'data', 'artefact.json'), 'utf8'));
if (q('SELECT COUNT(*) AS n FROM messages').get().n && !process.argv.includes('--force')) { console.error('Des e-mails sont déjà notés dans cette base : import annulé.'); process.exit(1); }

const TEXT = ['name', 'other_emails', 'first_name', 'last_name', 'phone', 'hook', 'note', 'gestion', 'website', 'custom_subject', 'custom_body', 'source'];
const NUM = ['verify', 'template', 'hook_off', 'ready', 'callback', 'in_sequence', 'paused'];
let updated = 0, added = 0;
for (const a of agencies) {
  const email = (a.email || '').toLowerCase() || null;
  let row = email ? q('SELECT id FROM agencies WHERE email = ?').get(email) : q('SELECT id FROM agencies WHERE name = ? AND email IS NULL').get(a.name);
  if (!row) { row = { id: Number(q('INSERT INTO agencies(name, email, token, created_at) VALUES(?, ?, ?, ?)').run(a.name, email, newToken(), a.created_at || now()).lastInsertRowid) }; added++; } else updated++;
  for (const k of TEXT) if (k in a) q(`UPDATE agencies SET ${k} = ? WHERE id = ?`).run(String(a[k] ?? ''), row.id);
  for (const k of NUM) if (k in a) q(`UPDATE agencies SET ${k} = ? WHERE id = ?`).run(a[k] ? Number(a[k]) : 0, row.id);
}
for (const k of ['steps', 'alt_templates', 'thanks', 'signature', 'sender_name', 'daily_cap', 'logo_position', 'lp_url', 'require_review']) if (k in settings) setSetting(k, settings[k]);
console.log(`${updated} agences mises à jour, ${added} ajoutées, ${q('SELECT COUNT(*) AS n FROM agencies').get().n} au total ; réglages repris.`);
