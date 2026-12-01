// Base de données (SQLite intégré à Node) : agences, inscrits LP, e-mails envoyés, réponses, réglages.
import { DatabaseSync } from 'node:sqlite';
import { randomBytes } from 'node:crypto';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULTS, parseCsv, rowToAgency, matchAgency } from './core.js';
export * from './core.js';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DB_PATH = process.env.DB_PATH || join(ROOT, 'data', 'locmate.db');
mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec(`
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS agencies (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  other_emails TEXT NOT NULL DEFAULT '',
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  hook TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  token TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL DEFAULT 'liste',
  verify INTEGER NOT NULL DEFAULT 0,
  in_sequence INTEGER NOT NULL DEFAULT 1,
  paused INTEGER NOT NULL DEFAULT 0,
  callback INTEGER NOT NULL DEFAULT 0,
  step INTEGER NOT NULL DEFAULT 0,
  last_sent_at TEXT,
  opened_at TEXT,
  clicked_at TEXT,
  replied_at TEXT,
  reply_kind TEXT,
  signed_at TEXT,
  unsub_at TEXT,
  bounced_at TEXT,
  tool TEXT NOT NULL DEFAULT '',
  lots TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  agency_id INTEGER REFERENCES agencies(id),
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  agency_name TEXT NOT NULL DEFAULT '',
  tool TEXT NOT NULL DEFAULT '',
  lots TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  thanks_due_at TEXT,
  thanked_at TEXT
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  agency_id INTEGER REFERENCES agencies(id),
  kind TEXT NOT NULL,
  step INTEGER,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  message_id TEXT,
  status TEXT NOT NULL,
  error TEXT,
  sent_at TEXT NOT NULL,
  opened_at TEXT,
  open_count INTEGER NOT NULL DEFAULT 0,
  clicked_at TEXT
);
CREATE TABLE IF NOT EXISTS replies (
  id INTEGER PRIMARY KEY,
  agency_id INTEGER REFERENCES agencies(id),
  from_email TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL,
  received_at TEXT NOT NULL,
  handled INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`);

for (const col of ['gestion', 'website', 'custom_subject', 'custom_body']) { try { db.exec(`ALTER TABLE agencies ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`); } catch { /* colonne déjà présente */ } }
// Avancement du parcours de qualification de la LP : email, en_cours, terminee
try { db.exec(`ALTER TABLE leads ADD COLUMN stage TEXT NOT NULL DEFAULT ''`); } catch { /* colonne déjà présente */ }
try { db.exec(`ALTER TABLE messages ADD COLUMN click_count INTEGER NOT NULL DEFAULT 0`); } catch { /* colonne déjà présente */ }
// Remerciement d'avant le branchement de la boîte d'envoi, dont l'équipe a demandé l'envoi
try { db.exec(`ALTER TABLE leads ADD COLUMN thanks_release INTEGER NOT NULL DEFAULT 0`); } catch { /* colonne déjà présente */ }
for (const col of ['summary', 'action']) { try { db.exec(`ALTER TABLE replies ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`); } catch { /* colonne déjà présente */ } }
// Tâches qui prennent le plus de temps (dernière question de la LP)
for (const t of ['leads', 'agencies']) { try { db.exec(`ALTER TABLE ${t} ADD COLUMN tasks TEXT NOT NULL DEFAULT ''`); } catch { /* colonne déjà présente */ } }
try { db.exec(`ALTER TABLE replies ADD COLUMN heat INTEGER NOT NULL DEFAULT 0`); } catch { /* colonne déjà présente */ }
for (const col of ['template', 'hook_off', 'ready']) { try { db.exec(`ALTER TABLE agencies ADD COLUMN ${col} INTEGER NOT NULL DEFAULT 0`); } catch { /* colonne déjà présente */ } }

export const now = () => new Date().toISOString();
export const newToken = () => randomBytes(9).toString('base64url');
export const q = (sql) => db.prepare(sql);

// ---------- Réglages ----------
export function getSettings() {
  const out = structuredClone(DEFAULTS);
  for (const r of q('SELECT key, value FROM settings').all()) {
    try { out[r.key] = JSON.parse(r.value); } catch { /* valeur illisible : on garde le défaut */ }
  }
  return out;
}
export function setSetting(key, value) {
  q('INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, JSON.stringify(value));
}

// ---------- Import ----------
export function importAgencies(rows) {
  let added = 0, skipped = 0;
  const known = new Set(q('SELECT email FROM agencies WHERE email IS NOT NULL').all().map((r) => r.email));
  for (const row of rows) {
    const a = rowToAgency(row);
    if (!a || (a.email && known.has(a.email))) { skipped++; continue; }
    q(`INSERT INTO agencies(name, email, other_emails, first_name, last_name, phone, hook, note, gestion, website, token, verify, created_at)
       VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(a.name, a.email, a.other_emails, a.first_name, a.last_name, a.phone, a.hook, a.note, a.gestion, a.website, newToken(), a.verify, now());
    if (a.email) known.add(a.email);
    added++;
  }
  return { added, skipped };
}

// Premier lancement : charge la liste transcrite depuis les photos.
if (q('SELECT COUNT(*) AS n FROM agencies').get().n === 0) {
  const seed = join(ROOT, 'data', 'agences.csv');
  if (existsSync(seed)) importAgencies(parseCsv(readFileSync(seed, 'utf8')));
}

export const findAgencyByEmail = (email) => matchAgency(q('SELECT * FROM agencies').all(), email);
