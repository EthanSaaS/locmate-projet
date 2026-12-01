// Mesure d'audience de la LP, sans cookie ni stockage sur l'appareil du visiteur.
// La LP envoie trois signaux : la visite, la section la plus basse atteinte, l'étape atteinte dans le questionnaire.
// Le visiteur n'est reconnu que par une empreinte (adresse IP + navigateur, hachées avec un secret) : l'adresse IP n'est pas conservée.
// Seules les visites arrivées par le lien d'un e-mail de prospection (?c=…) sont rattachées à une agence.
import { createHash } from 'node:crypto';
import { db, q, now, firstTemplates } from './db.js';

db.exec(`
CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY,
  sid TEXT NOT NULL UNIQUE,
  vh TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_at TEXT NOT NULL,
  source TEXT NOT NULL,
  ref_host TEXT NOT NULL DEFAULT '',
  agency_id INTEGER REFERENCES agencies(id),
  mobile INTEGER NOT NULL DEFAULT 0,
  sec INTEGER NOT NULL DEFAULT 0,
  qstep INTEGER NOT NULL DEFAULT -1,
  lead_id INTEGER REFERENCES leads(id)
);
CREATE INDEX IF NOT EXISTS visits_created ON visits(created_at);
CREATE INDEX IF NOT EXISTS visits_agency ON visits(agency_id);
`);

// Sections de la LP, de haut en bas (0 = arrivée sur la page)
export const SECTIONS = ['Haut de page', 'Simplifiez votre gestion', 'Toute votre gestion financière', 'Bas de page'];
// Étapes du questionnaire : 0 = écran e-mail, 1 à 5 = questions, 6 = terminé
export const QSTEPS = ['E-mail', 'Nom de l’agence', 'Outils utilisés', 'Nombre de biens', 'Prénom et nom', 'Tâches qui prennent du temps'];

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|axios|node-fetch|facebookexternalhit|embedly|whatsapp|telegram|discord|skype/i;
const clip = (v, n) => String(v ?? '').trim().slice(0, n);

function sourceOf(refHost, utm, selfHosts) {
  const u = utm.toLowerCase();
  if (/linkedin|lnkd/.test(u)) return 'linkedin';
  if (/mail|newsletter/.test(u)) return 'email';
  if (u) return 'autre';
  if (!refHost || selfHosts.some((h) => refHost === h || refHost.endsWith('.' + h))) return 'direct';
  if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(refHost)) return 'linkedin';
  if (/^(mail\.google\.com|outlook\.(live|office|office365)\.com|mail\.yahoo\.com|webmail\.)/.test(refHost)) return 'email';
  if (/(^|\.)(google|bing|duckduckgo|qwant|ecosia|yahoo|yandex|brave)\.[a-z.]+$/.test(refHost)) return 'recherche';
  if (/(^|\.)(facebook|instagram|x|twitter|t)\.(com|co)$/.test(refHost)) return 'reseaux';
  return 'autre';
}

export function recordVisit(b, { ip, ua, secret }) {
  const sid = clip(b.sid, 40);
  if (!/^[\w-]{8,40}$/.test(sid) || !ua || BOT.test(ua)) return;
  const t = now();
  let v = q('SELECT * FROM visits WHERE sid = ?').get(sid);
  if (!v) {
    const vh = createHash('sha256').update(secret + '|' + ip + '|' + ua).digest('base64url').slice(0, 22);
    // Frein : au plus 200 visites par jour pour une même empreinte
    if (q('SELECT COUNT(*) AS n FROM visits WHERE vh = ? AND created_at > ?').get(vh, new Date(Date.now() - 864e5).toISOString()).n >= 200) return;
    let refHost = '';
    try { refHost = new URL(clip(b.ref, 500)).hostname.replace(/^www\./, '').toLowerCase(); } catch { /* pas d'origine */ }
    const agency = b.c ? q('SELECT id FROM agencies WHERE token = ?').get(clip(b.c, 40)) : null;
    const source = agency ? 'email' : sourceOf(refHost, clip(b.utm, 60), ['locmate.app', 'sslip.io', '2.25.9.43', 'localhost']);
    q(`INSERT OR IGNORE INTO visits(sid, vh, created_at, last_at, source, ref_host, agency_id, mobile) VALUES(?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(sid, vh, t, t, source, refHost.slice(0, 120), agency ? agency.id : null, b.m ? 1 : 0);
    v = q('SELECT * FROM visits WHERE sid = ?').get(sid);
    if (!v) return;
  }
  const n = Math.trunc(Number(b.v));
  if (b.ev === 'sec' && n >= 0 && n < SECTIONS.length) q('UPDATE visits SET sec = MAX(sec, ?), last_at = ? WHERE id = ?').run(n, t, v.id);
  else if (b.ev === 'q' && n >= 0 && n <= 6) q('UPDATE visits SET qstep = MAX(qstep, ?), last_at = ? WHERE id = ?').run(n, t, v.id);
  else q('UPDATE visits SET last_at = ? WHERE id = ?').run(t, v.id);
}

// Une inscription faite pendant la visite : on relie les deux, pour savoir d'où viennent les inscrits.
export function linkVisit(sid, leadId) {
  sid = clip(sid, 40);
  if (sid) q('UPDATE visits SET lead_id = COALESCE(lead_id, ?) WHERE sid = ?').run(leadId, sid);
}

// ---------- Chiffres du tableau de bord ----------
const dayKey = (d) => new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Monaco' });
const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
function tally(values) {
  const m = new Map();
  for (const v of values) if (v) m.set(v, (m.get(v) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([label, n]) => ({ label, n }));
}

export function lpStats(period, settings) {
  const days = period === '7' ? 7 : period === 'all' ? 0 : 30;
  const since = days ? new Date(Date.now() - days * 864e5).toISOString() : '';
  const visits = q('SELECT * FROM visits WHERE created_at >= ? ORDER BY created_at').all(since);
  const leads = q('SELECT * FROM leads WHERE created_at >= ? ORDER BY created_at').all(since);
  const first = q('SELECT MIN(created_at) AS d FROM visits').get().d;
  const demoLeads = new Set(q(`SELECT lead_id FROM bookings WHERE created_at >= ? AND status != 'annule' AND lead_id IS NOT NULL`).all(since).map((r) => r.lead_id));
  const started = leads.filter((l) => l.stage === 'en_cours' || l.stage === 'terminee' || l.first_name || l.tool);
  const done = leads.filter((l) => l.stage === 'terminee');

  // Agences contactées par e-mail, et délai entre le premier e-mail et l'inscription
  const sentRows = q(`SELECT agency_id, MIN(sent_at) AS first FROM messages WHERE kind = 'seq' AND status = 'envoyé' AND agency_id IS NOT NULL GROUP BY agency_id`).all();
  const firstSent = new Map(sentRows.map((r) => [r.agency_id, r.first]));
  const delays = leads.map((l) => { const f = firstSent.get(l.agency_id); return f && f <= l.created_at ? Date.parse(l.created_at) - Date.parse(f) : null; }).filter((x) => x != null);
  const emailAgencies = new Set(visits.filter((v) => v.agency_id).map((v) => v.agency_id));

  // Activité par jour
  const start = days ? Date.now() - (days - 1) * 864e5 : Date.parse([first, leads[0]?.created_at].filter(Boolean).sort()[0] || now());
  const nDays = Math.min(120, Math.max(1, Math.round((Date.now() - start) / 864e5) + 1));
  const series = Array.from({ length: nDays }, (_, i) => ({ d: dayKey(Date.now() - (nDays - 1 - i) * 864e5), visits: 0, leads: 0 }));
  const byDay = Object.fromEntries(series.map((x) => [x.d, x]));
  visits.forEach((v) => { const x = byDay[dayKey(v.created_at)]; if (x) x.visits++; });
  leads.forEach((l) => { const x = byDay[dayKey(l.created_at)]; if (x) x.leads++; });

  // Questionnaire : jusqu'où vont ceux qui l'ouvrent
  const inQ = visits.filter((v) => v.qstep >= 1);
  const qsteps = [1, 2, 3, 4, 5].map((n) => ({ label: QSTEPS[n], n, arrived: inQ.filter((v) => v.qstep >= n).length, left: inQ.filter((v) => v.qstep === n).length }));

  // Sources
  const SRC = { email: 'E-mail de prospection', linkedin: 'LinkedIn', direct: 'Accès direct', recherche: 'Moteur de recherche', reseaux: 'Autres réseaux sociaux', autre: 'Autres sites' };
  const sources = Object.entries(SRC).map(([k, label]) => {
    const vs = visits.filter((v) => v.source === k);
    return { key: k, label, visits: vs.length, leads: new Set(vs.filter((v) => v.lead_id).map((v) => v.lead_id)).size };
  }).filter((s) => s.visits);

  // Modèles d'e-mail : agences contactées → venues sur la LP → inscrites
  const visitedEver = new Set(q('SELECT DISTINCT agency_id FROM visits WHERE agency_id IS NOT NULL').all().map((r) => r.agency_id));
  const contacted = sentRows.length ? q(`SELECT id, template, hook, hook_off, signed_at FROM agencies WHERE id IN (${sentRows.map((r) => Number(r.agency_id)).join(',')})`).all() : [];
  const names = firstTemplates(settings).map((t, i) => (t && t.name) || 'Mail type ' + (i + 1));
  const tpl = new Map();
  for (const a of contacted) {
    const k = (names[a.template] || names[0] || 'Mail type 1') + (a.hook && !a.hook_off ? ', avec phrase propre' : ', sans phrase');
    const r = tpl.get(k) || { label: k, sent: 0, visited: 0, signed: 0 };
    r.sent++; if (visitedEver.has(a.id)) r.visited++; if (a.signed_at) r.signed++;
    tpl.set(k, r);
  }

  // Venues depuis un e-mail sans s'inscrire (toutes périodes : ce sont des agences à relancer)
  const warm = q(`SELECT a.id, a.name, a.phone, COUNT(v.id) AS n, MAX(v.last_at) AS last, MAX(v.sec) AS sec, MAX(v.qstep) AS qstep
    FROM visits v JOIN agencies a ON a.id = v.agency_id WHERE a.signed_at IS NULL AND a.unsub_at IS NULL GROUP BY a.id ORDER BY last DESC LIMIT 50`).all()
    .map((r) => ({ ...r, section: SECTIONS[r.sec] || SECTIONS[0], heat: r.n >= 3 || r.sec >= 3 || r.qstep >= 0 ? 'chaud' : 'tiede' }));

  // Qui s'inscrit (réponses au questionnaire sur la période)
  const split = (s) => String(s || '').split(' · ')[0].split(' + ').map((x) => x.trim()).filter(Boolean);
  const who = {
    tools: tally(leads.flatMap((l) => split(l.tool))),
    lots: tally(leads.map((l) => l.lots)),
    tasks: tally(leads.flatMap((l) => split(l.tasks).map((t) => (t.startsWith('Autre') ? 'Autre' : t)))),
    answered: leads.filter((l) => l.tool || l.lots || l.tasks).length,
  };

  return {
    period: days ? String(days) : 'all', tracking_since: first,
    kpi: {
      visits: visits.length, visitors: new Set(visits.map((v) => v.vh)).size,
      leads: leads.length, started: started.length, done: done.length, demos: leads.filter((l) => demoLeads.has(l.id)).length,
      from_email: emailAgencies.size, contacted: sentRows.length, delay_ms: median(delays),
    },
    series, qsteps, sources, templates: [...tpl.values()].sort((a, b) => b.sent - a.sent), warm, who,
    reading: SECTIONS.map((label, i) => ({ label, n: visits.filter((v) => v.sec >= i).length })),
    mobile: visits.filter((v) => v.mobile).length,
  };
}
