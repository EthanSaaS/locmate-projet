// Crée un accès à l'outil (ou change son mot de passe) : node tools/user.mjs <identifiant>
// Le mot de passe est tiré au hasard et affiché une seule fois ; seul son empreinte est gardée dans data/users.json.
import { randomBytes, scryptSync } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const login = String(process.argv[2] || '').trim().toLowerCase();
if (!/^[a-z0-9._-]{2,30}$/.test(login)) { console.error('Identifiant attendu : lettres, chiffres, point ou tiret (2 à 30 caractères).'); process.exit(1); }
const dir = join(import.meta.dirname, '..', 'data'), file = join(dir, 'users.json');
mkdirSync(dir, { recursive: true });
const users = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
const ALPHA = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const password = Array.from(randomBytes(16), (b) => ALPHA[b % ALPHA.length]).join('').replace(/(.{4})(?=.)/g, '$1-');
const salt = randomBytes(16).toString('hex'), hash = scryptSync(password, salt, 32).toString('hex');
const next = users.filter((u) => u.login !== login).concat({ login, salt, hash });
writeFileSync(file, JSON.stringify(next, null, 2), { mode: 0o600 });
console.log(`${login}\t${password}`);
