// LocMate Prospection : serveur de l'outil (interface, API, suivi des e-mails, réception des inscriptions de la LP).
import http from 'node:http';
import { createHmac, timingSafeEqual, scryptSync, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, extname, normalize, resolve } from 'node:path';

try { process.loadEnvFile(join(import.meta.dirname, '.env')); } catch { /* pas de .env : réglages par défaut, mode simulation */ }

const { db, q, now, newToken, ROOT, getSettings, setSetting, statusOf, isActive, findAgencyByEmail, importAgencies, parseCsv, exportCsv, stepTemplate, firstTemplates, renderText, renderHtml, buildQueue } = await import('./lib/db.js');
const mail = await import('./lib/mail.js');
const inbox = await import('./lib/inbox.js');
const booking = await import('./lib/booking.js');
const lp = await import('./lib/lpstats.js');

const PORT = Number(process.env.PORT || 4600);
const PASSWORD = process.env.ADMIN_PASSWORD || '';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.gif': 'image/gif', '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const okEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const clip = (v, n = 200) => String(v ?? '').trim().slice(0, n);

// ---------- Diffusion en direct (compteur, rafraîchissements) ----------
const streams = new Set();
const counter = () => ({
  leads: q('SELECT COUNT(*) AS n FROM leads').get().n,
  agencies: q(`SELECT COUNT(*) AS n FROM agencies WHERE source = 'liste'`).get().n,
});
function broadcast(type, data = {}) {
  const frame = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of streams) res.write(frame);
}
const refresh = () => { broadcast('counter', counter()); broadcast('refresh'); };

// ---------- Réponses HTTP ----------
function send(res, code, body, headers = {}) {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(code, { 'Content-Type': isObj ? 'application/json; charset=utf-8' : 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(isObj ? JSON.stringify(body) : body);
}
async function readBody(req, limit = 2e6) {
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > limit) throw new Error('trop volumineux'); chunks.push(c); }
  return Buffer.concat(chunks).toString('utf8');
}
async function readJson(req) { try { return JSON.parse((await readBody(req)) || '{}'); } catch { return {}; } }
const page = (title, inner) => `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f7fc;color:#0a1430;font:16px/1.55 "Plus Jakarta Sans","Helvetica Neue",Arial,sans-serif}
main{max-width:440px;padding:40px 36px;background:#fff;border:1px solid #dfe5ef;border-radius:14px;margin:20px}h1{font-size:24px;letter-spacing:-.02em;margin:0 0 10px}p{margin:0 0 18px;color:#44506b}
button{height:44px;padding:0 20px;border:0;border-radius:10px;background:#0a1430;color:#fff;font:inherit;font-weight:600;cursor:pointer}input{width:100%;box-sizing:border-box;height:46px;border:1px solid #cfd7e4;border-radius:10px;padding:0 14px;font:inherit;margin-bottom:14px}</style><main>${inner}</main></html>`;

// ---------- Accès à l'interface ----------
// Comptes créés avec « node tools/user.mjs <identifiant> » (data/users.json, relu à chaque connexion).
const USERS_FILE = join(ROOT, 'data', 'users.json');
const users = () => { try { return JSON.parse(readFileSync(USERS_FILE, 'utf8')); } catch { return []; } };
const SECRET = process.env.SESSION_SECRET || PASSWORD || randomBytes(24).toString('hex');
const AUTH = !!PASSWORD || users().length > 0;
const same = (x, y) => { const a = Buffer.from(String(x)), b = Buffer.from(String(y)); return a.length === b.length && timingSafeEqual(a, b); };
const sessionValue = (login) => { const u = users().find((x) => x.login === login); return login + '.' + createHmac('sha256', SECRET).update('locmate-prospection:' + login + ':' + (u ? u.hash : '')).digest('hex'); };
// Essais de connexion ratés : au-delà d'un seuil, l'adresse ou le compte attend un quart d'heure.
const fails = new Map(), WAIT = 15 * 60e3;
const recent = (k) => (fails.get(k) || []).filter((t) => Date.now() - t < WAIT);
const blocked = (ip, login) => recent('ip:' + ip).length >= 10 || recent('u:' + login).length >= 8;
const noteFail = (ip, login) => { for (const k of ['ip:' + ip, 'u:' + login]) fails.set(k, [...recent(k), Date.now()]); if (fails.size > 5000) fails.clear(); };
function checkLogin(login, password) {
  const list = users();
  if (!list.length) return PASSWORD && same(createHmac('sha256', 'k').update(password).digest('hex'), createHmac('sha256', 'k').update(PASSWORD).digest('hex')) ? 'admin' : null;
  const u = list.find((x) => x.login === String(login).trim().toLowerCase());
  const hash = scryptSync(String(password), u ? u.salt : 'aucun', 32).toString('hex');   // même durée de calcul si l'identifiant n'existe pas
  return u && same(hash, u.hash) ? u.login : null;
}
function sessionLogin(req) {
  const c = /(?:^|;\s*)lm_s=([a-z0-9._-]+\.[a-f0-9]+)/.exec(req.headers.cookie || '');
  if (!c) return null;
  const login = c[1].slice(0, c[1].lastIndexOf('.'));
  if (users().length && !users().some((u) => u.login === login)) return null;   // compte supprimé : session fermée
  return same(c[1], sessionValue(login)) ? login : null;
}
const isAdmin = (req) => !AUTH || !!sessionLogin(req);   // sans accès défini, le serveur n'écoute que sur cet ordinateur

// ---------- Inscription venue de la LP ----------
const hits = new Map();
function limited(ip) {
  const t = Date.now(), list = (hits.get(ip) || []).filter((x) => t - x < 60e3);
  list.push(t); hits.set(ip, list);
  return list.length > 12;
}
function saveLead(b) {
  const email = clip(b.email).toLowerCase();
  let lead = b.id ? q('SELECT * FROM leads WHERE token = ?').get(clip(b.id, 40)) : null;
  if (!lead && !okEmail(email)) return { error: 'E-mail invalide.' };
  if (!lead) lead = q('SELECT * FROM leads WHERE email = ?').get(email);
  let created = false;

  if (!lead) {
    let agency = b.c ? q('SELECT * FROM agencies WHERE token = ?').get(clip(b.c, 40)) : null;
    agency ||= findAgencyByEmail(email);
    if (!agency) {
      const r = q(`INSERT INTO agencies(name, email, token, source, in_sequence, created_at) VALUES(?, ?, ?, 'lp', 0, ?)`)
        .run(clip(b.agency) || email.split('@')[1], email, newToken(), now());
      agency = q('SELECT * FROM agencies WHERE id = ?').get(r.lastInsertRowid);
    }
    const delay = Math.max(0, Number(getSettings().thanks.delay_min) || 0);
    const r = q('INSERT INTO leads(token, email, agency_id, created_at, thanks_due_at) VALUES(?, ?, ?, ?, ?)')
      .run(newToken(), email, agency.id, now(), new Date(Date.now() + delay * 60e3).toISOString());
    lead = q('SELECT * FROM leads WHERE id = ?').get(r.lastInsertRowid);
    q('UPDATE agencies SET signed_at = COALESCE(signed_at, ?), callback = 1 WHERE id = ?').run(now(), agency.id);   // une inscription = une agence à rappeler
    created = true;
  }

  // Réponses au questionnaire (deuxième étape de la LP)
  const first = clip(b.first, 80), last = clip(b.last, 80), agencyName = clip(b.agency, 120);
  // Avancement du parcours : ne fait qu'avancer (un retour en arrière dans le parcours ne rétrograde pas la fiche)
  const STAGES = ['email', 'en_cours', 'terminee'];
  const stage = STAGES[Math.max(STAGES.indexOf(lead.stage), STAGES.indexOf(clip(b.stage, 20)), 0)];
  if (stage !== lead.stage) q('UPDATE leads SET stage = ? WHERE id = ?').run(stage, lead.id);
  // Plusieurs outils possibles (« LockImmo + Excel »), d'où une limite plus large
  const tool = [clip(b.tool, 200), clip(b.which, 80)].filter(Boolean).join(' · '), lots = clip(b.lots, 40), tasks = clip(b.tasks, 600);
  if (first || last || agencyName || tool || lots || tasks) {
    const newEmail = okEmail(email) && !q('SELECT 1 FROM leads WHERE email = ? AND id != ?').get(email, lead.id) ? email : lead.email;
    q(`UPDATE leads SET email = ?, first_name = ?, last_name = ?, agency_name = ?, tool = ?, lots = ?, tasks = ? WHERE id = ?`)
      .run(newEmail, first || lead.first_name, last || lead.last_name, agencyName || lead.agency_name, tool || lead.tool, lots || lead.lots, tasks || lead.tasks, lead.id);
    const a = q('SELECT * FROM agencies WHERE id = ?').get(lead.agency_id);
    if (a) q('UPDATE agencies SET first_name = ?, last_name = ?, tool = ?, lots = ?, tasks = ?, name = ? WHERE id = ?')
      .run(a.first_name || first, a.last_name || last, tool || a.tool, lots || a.lots, tasks || a.tasks, a.source === 'lp' && agencyName ? agencyName : a.name, a.id);
  }
  if (b.sid) lp.linkVisit(b.sid, lead.id);
  refresh();
  return { ok: true, id: lead.token, created };
}

// ---------- Envoi assisté : tant qu'aucune boîte d'envoi n'est branchée, l'outil prépare, on envoie soi-même, on coche ----------
const MANUAL = !mail.mode().smtp;
const FOOTER = 'Pour ne plus recevoir mes messages, répondez simplement « stop » à cet e-mail.';
const FOOTER_HTML = '<p style="margin:28px 0 0;font-size:12px;color:#7a869c">Pour ne plus recevoir mes messages, répondez simplement « stop » à cet e-mail.</p>';
const lpBase = (s) => s.lp_url || (/\/\/(localhost|127\.0\.0\.1)/.test(mail.LP_URL) ? '' : mail.LP_URL);
function assistMail(tpl, a, s, firstSubject = '') {
  const base = lpBase(s), href = base && a.token ? base + (base.includes('?') ? '&' : '?') + 'c=' + a.token : base;   // le lien porte le repère de l'agence
  const shown = base || '[adresse de la LP à renseigner dans Réglages]';
  return { ...renderText(tpl, a, s, { link: href || shown, footer: FOOTER, firstSubject }),
    html: renderHtml(tpl, a, s, { href, label: shown, logoSrc: s.logo_position === 'aucun' ? '' : mail.PUBLIC_URL + '/logo-signature.png?v=2', footerHtml: FOOTER_HTML }) };
}
const firstSubjectOf = (a, s) => {
  const sent = q(`SELECT subject FROM messages WHERE agency_id = ? AND kind = 'seq' AND step = 0 ORDER BY id DESC LIMIT 1`).get(a.id);
  return sent ? sent.subject : assistMail(stepTemplate(s, a, 0), a, s).subject;
};
const seqMail = (a, s) => assistMail(stepTemplate(s, a, a.step), a, s, a.step > 0 ? firstSubjectOf(a, s) : '');
const thanksMail = (lead, a, s) => assistMail(s.thanks, { ...a, first_name: lead.first_name || '', name: lead.agency_name || (a.source === 'liste' ? a.name : '') }, { ...s, demo_link: demoLinkFor(a) });
const toReviewCount = (s) => (s.require_review ? q('SELECT * FROM agencies WHERE step = 0 AND ready = 0').all().filter((a) => isActive(a, s.steps.length)).length : 0);
function todo(s) {
  const items = [];
  // Démos : confirmations, reports et annulations à envoyer, en premier
  for (const bk of q('SELECT * FROM bookings WHERE mail_kind IS NOT NULL AND mail_sent_at IS NULL ORDER BY updated_at').all()) {
    const ml = booking.bookingMail(bk, bk.mail_kind, pages(), s.signature, false);
    items.push({ type: 'demo', booking: bk.id, agency: bk.agency_id, name: bk.agency_name || bk.name, to: bk.email, label: DEMO_MAIL_LABEL[bk.mail_kind] || 'Démo', ...ml });
  }
  for (const lead of q('SELECT * FROM leads WHERE thanked_at IS NULL ORDER BY id').all()) {
    // Une démo réservée remplace le remerciement ; sinon on laisse le temps de réserver juste après l'inscription.
    if (mail.hasBooking(lead)) { q('UPDATE leads SET thanked_at = ? WHERE id = ?').run(now(), lead.id); continue; }
    if (Date.parse(lead.created_at) + mail.THANKS_GRACE_MIN * 60e3 > Date.now()) continue;
    const a = q('SELECT * FROM agencies WHERE id = ?').get(lead.agency_id);
    if (!a || a.unsub_at) continue;
    items.push({ type: 'merci', lead: lead.id, agency: a.id, name: a.name, to: lead.email, ...thanksMail(lead, a, s) });
  }
  const due = buildQueue(q('SELECT * FROM agencies').all(), s), room = Math.max(0, s.daily_cap - mail.sentToday());
  for (const { a } of due.slice(0, room)) items.push({ type: 'seq', agency: a.id, name: a.name, to: a.email, step: a.step, ...seqMail(a, s) });
  return { items, later: Math.max(0, due.length - room), waiting: toReviewCount(s) };
}

// ---------- Données pour l'interface ----------
function agencyView(a, s) {
  const active = isActive(a, s.steps.length);
  return { ...a, status: statusOf(a, s.steps.length), active, next_at: active ? mail.dueAt(a, s.steps) : null };
}
function state() {
  const s = getSettings(), m = mail.mode();
  if (MANUAL) return {
    counter: counter(), mode: { ...m, real: false, manual: true, missing: [] }, settings: { ...s, sequence_active: true },
    counts: { toReview: toReviewCount({ ...s, require_review: true }), toSend: todo(s).items.length },
    sentToday: mail.sentToday(), due: mail.queue(s).length, inWindow: true,
    env: { from: '', publicUrl: mail.PUBLIC_URL, lpUrl: lpBase(s), imapError: '' },
    unread: q('SELECT COUNT(*) AS n FROM replies WHERE handled = 0').get().n,
  };
  return {
    counter: counter(), mode: m, settings: s,
    sentToday: mail.sentToday(), due: mail.queue(s).length, inWindow: mail.inWindow(s),
    env: { from: process.env.FROM_EMAIL || '', publicUrl: mail.PUBLIC_URL, lpUrl: mail.LP_URL, imapError: s.imap_error || '' },
    unread: q('SELECT COUNT(*) AS n FROM replies WHERE handled = 0').get().n,
  };
}
const AGENCY_FIELDS = ['name', 'email', 'other_emails', 'first_name', 'last_name', 'phone', 'hook', 'note', 'gestion', 'website'];
const AGENCY_FLAGS = ['in_sequence', 'paused', 'callback', 'verify', 'hook_off', 'ready'];

async function api(req, res, path, url) {
  const m = req.method;
  if (m !== 'GET' && req.headers['x-lm'] !== '1') return send(res, 403, { error: 'Requête refusée.' });
  const body = m === 'GET' ? {} : await readJson(req);
  const s = getSettings();
  let r;

  if (path === '/api/stream') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write(`event: counter\ndata: ${JSON.stringify(counter())}\n\n`);
    streams.add(res);
    req.on('close', () => streams.delete(res));
    return;
  }
  if (path === '/api/lp-stats') return send(res, 200, lp.lpStats(url.searchParams.get('p') || '30', getSettings()));
  if (path === '/api/state') return send(res, 200, { ...state(), user: sessionLogin(req) || '' });

  if (path === '/api/agencies' && m === 'GET') return send(res, 200, q('SELECT * FROM agencies ORDER BY name COLLATE NOCASE').all().map((a) => agencyView(a, s)));
  if (path === '/api/agencies' && m === 'POST') {
    if (!clip(body.name)) return send(res, 400, { error: 'Indiquez le nom de l’agence.' });
    const email = clip(body.email).toLowerCase();
    if (email && !okEmail(email)) return send(res, 400, { error: 'E-mail invalide.' });
    if (email && q('SELECT 1 FROM agencies WHERE email = ?').get(email)) return send(res, 400, { error: 'Cette adresse est déjà dans la liste.' });
    const x = q('INSERT INTO agencies(name, email, first_name, last_name, phone, token, created_at) VALUES(?, ?, ?, ?, ?, ?, ?)')
      .run(clip(body.name), email || null, clip(body.first_name), clip(body.last_name), clip(body.phone), newToken(), now());
    refresh();
    return send(res, 200, { id: Number(x.lastInsertRowid) });
  }
  if (path === '/api/agencies/import' && m === 'POST') { const out = importAgencies(parseCsv(String(body.csv || ''))); refresh(); return send(res, 200, out); }
  if (path === '/api/export.csv') {
    const csv = '\uFEFF' + exportCsv(q('SELECT * FROM agencies ORDER BY name COLLATE NOCASE').all(), s.steps.length);
    return send(res, 200, Buffer.from(csv), { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="agences-locmate.csv"' });
  }
  if ((r = /^\/api\/agencies\/(\d+)$/.exec(path))) {
    const id = Number(r[1]);
    const a = q('SELECT * FROM agencies WHERE id = ?').get(id);
    if (!a) return send(res, 404, { error: 'Agence introuvable.' });
    if (m === 'GET') return send(res, 200, {
      agency: agencyView(a, s),
      leads: q('SELECT * FROM leads WHERE agency_id = ? ORDER BY id').all(id),
      messages: q('SELECT * FROM messages WHERE agency_id = ? ORDER BY id DESC').all(id),
      replies: q('SELECT * FROM replies WHERE agency_id = ? ORDER BY id DESC').all(id),
    });
    if (m === 'PATCH') {
      for (const k of AGENCY_FIELDS) if (k in body) {
        let v = clip(body[k], k === 'note' || k === 'hook' ? 2000 : 300);
        if (k === 'email') { v = v.toLowerCase(); if (v && !okEmail(v)) return send(res, 400, { error: 'E-mail invalide.' }); v = v || null; }
        if (k === 'name' && !v) return send(res, 400, { error: 'Le nom ne peut pas être vide.' });
        if (k === 'gestion' && !['oui', 'nm', 'non', ''].includes(v)) continue;
        q(`UPDATE agencies SET ${k} = ? WHERE id = ?`).run(v, id);
      }
      if ('template' in body) q('UPDATE agencies SET template = ? WHERE id = ?').run(Math.min(2, Math.max(0, parseInt(body.template, 10) || 0)), id);
      if ('custom_subject' in body) q('UPDATE agencies SET custom_subject = ? WHERE id = ?').run(clip(body.custom_subject, 200), id);
      if ('custom_body' in body) q('UPDATE agencies SET custom_body = ? WHERE id = ?').run(String(body.custom_body || '').slice(0, 6000).trim(), id);
      for (const k of AGENCY_FLAGS) if (k in body) q(`UPDATE agencies SET ${k} = ? WHERE id = ?`).run(body[k] ? 1 : 0, id);
      if (body.mark === 'repondu') q('UPDATE agencies SET replied_at = COALESCE(replied_at, ?), reply_kind = COALESCE(reply_kind, ?) WHERE id = ?').run(now(), 'a_lire', id);
      if (body.mark === 'desinscrire') q('UPDATE agencies SET unsub_at = COALESCE(unsub_at, ?) WHERE id = ?').run(now(), id);
      if (body.mark === 'reprendre') q('UPDATE agencies SET replied_at = NULL, reply_kind = NULL, unsub_at = NULL, bounced_at = NULL, paused = 0 WHERE id = ?').run(id);
      refresh();
      return send(res, 200, { ok: true });
    }
    if (m === 'DELETE') {
      // Démos d'abord : elles renvoient à la fiche et à l'inscription (sinon la base refuse la suppression)
      q('DELETE FROM bookings WHERE agency_id = ? OR lead_id IN (SELECT id FROM leads WHERE agency_id = ?)').run(id, id);
      // Les visites de la LP restent comptées dans les statistiques, mais ne sont plus rattachées à l'agence ni à l'inscription
      q('UPDATE visits SET agency_id = NULL WHERE agency_id = ?').run(id);
      q('UPDATE visits SET lead_id = NULL WHERE lead_id IN (SELECT id FROM leads WHERE agency_id = ?)').run(id);
      for (const t of ['messages', 'replies', 'leads']) q(`DELETE FROM ${t} WHERE agency_id = ?`).run(id);
      q('DELETE FROM agencies WHERE id = ?').run(id);
      refresh();
      return send(res, 200, { ok: true });
    }
  }

  if (path === '/api/messages') return send(res, 200, q(`SELECT m.*, a.name AS agency FROM messages m LEFT JOIN agencies a ON a.id = m.agency_id ORDER BY m.id DESC LIMIT 500`).all());
  if (path === '/api/queue') return send(res, 200, mail.queue(s).slice(0, 50).map((x) => ({ id: x.a.id, name: x.a.name, email: x.a.email, step: x.a.step, due: x.due })));
  if (path === '/api/todo') return send(res, 200, todo(s));
  if (path === '/api/mark-sent' && m === 'POST' && body.type === 'demo') {   // e-mail de démo envoyé à la main
    const bk = booking.getBookingRow(Number(body.booking));
    if (!bk || !bk.mail_kind) return send(res, 404, { error: 'Rendez-vous introuvable.' });
    logDemoMail(bk, booking.bookingMail(bk, bk.mail_kind, pages(), s.signature, false), 'envoyé');
    q('UPDATE bookings SET mail_sent_at = ?, notified = 1 WHERE id = ?').run(now(), bk.id);
    refresh();
    return send(res, 200, { ok: true });
  }
  if (path === '/api/mark-sent' && m === 'POST') {   // envoi assisté : « c'est envoyé »
    const a = q('SELECT * FROM agencies WHERE id = ?').get(Number(body.agency));
    if (!a) return send(res, 404, { error: 'Agence introuvable.' });
    const add = (kind, step, to, ml) => q(`INSERT INTO messages(token, agency_id, kind, step, to_email, subject, body, status, sent_at) VALUES(?, ?, ?, ?, ?, ?, ?, 'envoyé', ?)`).run(newToken(), a.id, kind, step, to || '', ml.subject, ml.text, now());
    if (body.type === 'merci') {
      const lead = q('SELECT * FROM leads WHERE id = ?').get(Number(body.lead));
      if (!lead) return send(res, 404, { error: 'Inscription introuvable.' });
      add('merci', null, lead.email, thanksMail(lead, a, s));
      q('UPDATE leads SET thanked_at = ? WHERE id = ?').run(now(), lead.id);
    } else {
      if (!isActive(a, s.steps.length)) return send(res, 400, { error: 'Cette agence ne reçoit plus d’e-mail de la séquence.' });
      add('seq', a.step, a.email, seqMail(a, s));
      q('UPDATE agencies SET step = step + 1, last_sent_at = ? WHERE id = ?').run(now(), a.id);
    }
    refresh();
    return send(res, 200, { ok: true });
  }
  if (path === '/api/unsend' && m === 'POST') {
    const id = Number(body.agency), sent = q(`SELECT id, sent_at FROM messages WHERE agency_id = ? AND kind = 'seq' ORDER BY id DESC LIMIT 2`).all(id);
    if (!sent.length) return send(res, 400, { error: 'Aucun envoi à annuler.' });
    q('DELETE FROM messages WHERE id = ?').run(sent[0].id);
    q('UPDATE agencies SET step = MAX(0, step - 1), last_sent_at = ? WHERE id = ?').run(sent[1] ? sent[1].sent_at : null, id);
    refresh();
    return send(res, 200, { ok: true });
  }
  if (path === '/api/replies' && m === 'GET') return send(res, 200, q(`SELECT r.*, a.name AS agency FROM replies r LEFT JOIN agencies a ON a.id = r.agency_id ORDER BY r.id DESC LIMIT 500`).all());
  if (path === '/api/replies' && m === 'POST') {   // réponse saisie à la main (reçue ailleurs, ou par téléphone)
    const a = q('SELECT * FROM agencies WHERE id = ?').get(Number(body.agency));
    if (!a) return send(res, 400, { error: 'Choisissez une agence.' });
    if (!clip(body.text, 8000)) return send(res, 400, { error: 'Collez le texte de la réponse.' });
    const out = inbox.recordReply({ from: a.email || '', subject: '', text: String(body.text).slice(0, 8000), inReplyTo: '', forceAgency: a });
    refresh();
    return send(res, 200, { kind: out.kind });
  }
  if (path === '/api/leads' && m === 'POST') {     // inscription saisie à la main
    const a = q('SELECT token FROM agencies WHERE id = ?').get(Number(body.agency));
    const out = saveLead({ ...body, agency: '', c: a?.token });
    return send(res, out.error ? 400 : 200, out);
  }
  if ((r = /^\/api\/replies\/(\d+)$/.exec(path)) && m === 'PATCH') {
    const rep = q('SELECT * FROM replies WHERE id = ?').get(Number(r[1]));
    if (!rep) return send(res, 404, { error: 'Réponse introuvable.' });
    if ('handled' in body) q('UPDATE replies SET handled = ? WHERE id = ?').run(body.handled ? 1 : 0, rep.id);
    if (body.ai) q('UPDATE replies SET summary = ?, action = ?, heat = ? WHERE id = ?').run(clip(body.ai.summary, 300), clip(body.ai.action, 300), Math.min(5, Math.max(0, parseInt(body.ai.heat, 10) || 0)), rep.id);
    if (['interesse', 'refus', 'a_lire', 'absence', 'desinscription'].includes(body.kind)) {
      q('UPDATE replies SET kind = ? WHERE id = ?').run(body.kind, rep.id);
      // Reclassement manuel : on recalcule l'effet sur l'agence.
      if (body.kind === 'absence') q('UPDATE agencies SET replied_at = NULL, reply_kind = NULL WHERE id = ? AND signed_at IS NULL', ).run(rep.agency_id);
      else { q('UPDATE agencies SET reply_kind = NULL WHERE id = ?').run(rep.agency_id); inbox.applyKind(rep.agency_id, body.kind, rep.received_at); }
    }
    refresh();
    return send(res, 200, { ok: true });
  }

  if (path === '/api/settings' && m === 'PUT') {
    const num = (v, lo, hi, d) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : d);
    if ('sender_name' in body) setSetting('sender_name', clip(body.sender_name, 80));
    if ('signature' in body) setSetting('signature', clip(body.signature, 400));
    if ('lp_url' in body) setSetting('lp_url', /^https?:\/\//.test(clip(body.lp_url, 300)) ? clip(body.lp_url, 300) : '');
    if ('link_label' in body) setSetting('link_label', clip(body.link_label, 60) || 'découvrir LocMate');
    if ('track_opens' in body) setSetting('track_opens', !!body.track_opens);
    if ('require_review' in body) setSetting('require_review', !!body.require_review);
    if (['dessous', 'cote', 'aucun'].includes(body.logo_position)) setSetting('logo_position', body.logo_position);
    if ('daily_cap' in body) setSetting('daily_cap', Math.round(num(body.daily_cap, 1, 100, 25)));
    if ('gap_min' in body) setSetting('gap_min', num(body.gap_min, 1, 120, 4));
    if ('gap_max' in body) setSetting('gap_max', num(body.gap_max, 1, 240, 9));
    for (const k of ['window_start', 'window_end']) if (/^\d\d:\d\d$/.test(body[k] || '')) setSetting(k, body[k]);
    if (Array.isArray(body.steps) && body.steps.length) {
      setSetting('steps', body.steps.slice(0, 6).map((x, i) => ({ name: clip(x.name, 40), delay: i === 0 ? 0 : Math.round(num(x.delay, 2, 60, 5)), subject: clip(x.subject, 200), body: String(x.body || '').slice(0, 6000) })));
    }
    if (Array.isArray(body.alt_templates)) setSetting('alt_templates', body.alt_templates.slice(0, 2).map((x) => ({ name: clip(x.name, 40), subject: clip(x.subject, 200), body: String(x.body || '').slice(0, 6000) })));
    if (body.thanks) setSetting('thanks', { delay_min: num(body.thanks.delay_min, 0, 120, 3), subject: clip(body.thanks.subject, 200), body: String(body.thanks.body || '').slice(0, 6000) });
    refresh();
    return send(res, 200, { ok: true });
  }
  if (path === '/api/sequence' && m === 'POST') {
    setSetting('sequence_active', !!body.active);
    if (body.active) setSetting('last_error', '');
    refresh();
    return send(res, 200, { ok: true });
  }
  if (path === '/api/send-next' && m === 'POST') { const out = await mail.sendNext({ force: true }); refresh(); return send(res, 200, out); }
  if (path === '/api/preview-agency' && m === 'POST') {   // premier e-mail d'une agence, avec les choix en cours de saisie
    const a0 = q('SELECT * FROM agencies WHERE id = ?').get(Number(body.agency));
    if (!a0) return send(res, 404, { error: 'Agence introuvable.' });
    const o = body.over || {};
    const a = { ...a0, template: Math.min(2, Math.max(0, parseInt(o.template ?? a0.template, 10) || 0)), hook: String(o.hook ?? a0.hook), hook_off: (o.hook_off ?? a0.hook_off) ? 1 : 0,
      custom_subject: String(o.custom_subject ?? a0.custom_subject), custom_body: String(o.custom_body ?? a0.custom_body).trim() };
    const out = MANUAL ? assistMail(stepTemplate(s, a, 0), a, s) : mail.render(stepTemplate(s, a, 0), a, s);
    return send(res, 200, { subject: out.subject, text: out.text, to: a.email || '', html: out.html.replace('cid:logo-locmate', '/logo-signature.png'), base: firstTemplates(s)[a.template] || s.steps[0] });
  }
  if (path === '/api/preview' && m === 'POST') {
    const a = q('SELECT * FROM agencies WHERE id = ?').get(Number(body.agency)) || q('SELECT * FROM agencies ORDER BY id LIMIT 1').get() || { name: 'Agence Exemple', first_name: '', token: 'exemple', hook: '' };
    const first = body.firstSubject ? mail.render({ subject: body.firstSubject, body: '' }, a, s).subject : '';
    const out = MANUAL ? assistMail({ subject: clip(body.subject, 200), body: String(body.body || '') }, a, s, first) : mail.render({ subject: clip(body.subject, 200), body: String(body.body || '') }, a, s, null, first);
    return send(res, 200, { subject: out.subject, text: out.text, to: a.email || '', html: out.html.replace('cid:logo-locmate', '/logo-signature.png') });
  }
  if (path === '/api/test-email' && m === 'POST') {
    const a = q('SELECT * FROM agencies WHERE id = ?').get(Number(body.agency)) || q('SELECT * FROM agencies ORDER BY id LIMIT 1').get();
    const out = await mail.sendTest({ subject: clip(body.subject, 200) || 'Essai LocMate', body: String(body.body || '') }, a);
    refresh();
    return send(res, 200, out);
  }
  if (path === '/api/reset-simulated' && m === 'POST') {
    // Efface les essais : e-mails simulés, puis remet chaque agence à l'étape réellement atteinte.
    q(`DELETE FROM messages WHERE status = 'simulé'`).run();
    for (const a of q('SELECT id FROM agencies').all()) {
      const last = q(`SELECT COUNT(*) AS n, MAX(sent_at) AS at FROM messages WHERE agency_id = ? AND kind = 'seq' AND status = 'envoyé'`).get(a.id);
      q('UPDATE agencies SET step = ?, last_sent_at = ? WHERE id = ?').run(last.n, last.at, a.id);
    }
    refresh();
    return send(res, 200, { ok: true });
  }
  if (path === '/api/check-inbox' && m === 'POST') { const n = await inbox.pollInbox(refresh); return send(res, 200, { found: n, error: getSettings().imap_error || '' }); }

  // ---------- Démos : espace interne ----------
  if (path === '/api/demos' && m === 'GET') return send(res, 200, { ...demosView(), user: sessionLogin(req) || '' });
  if (path === '/api/demos/settings' && m === 'PUT') {
    const out = booking.cleanBooking(body);
    if (out.error) return send(res, 400, { error: out.error });
    const icalChanged = out.booking.ical_url !== booking.getBooking().ical_url;
    booking.saveBooking(out.booking);
    if (icalChanged) await booking.refreshCalendar();
    refresh();
    return send(res, 200, { ok: true, calendar: booking.calendarStatus() });
  }
  if (path === '/api/demos/preview' && m === 'POST') {   // aperçu des créneaux avec des réglages pas encore enregistrés
    const out = booking.cleanBooking(body);
    if (out.error) return send(res, 400, { error: out.error });
    return send(res, 200, booking.computeDays(out.booking));
  }
  if (path === '/api/demos/held' && m === 'POST') {   // e-mail retenu : l'envoyer maintenant, ou noter qu'il est déjà parti à la main
    const id = Number(body.id), send_ = body.action === 'send';
    if (body.type === 'demo') {
      const bk = booking.getBookingRow(id);
      if (!bk || !bk.mail_kind || bk.mail_sent_at) return send(res, 404, { error: 'Cet e-mail n’est plus en attente.' });
      if (send_) q('UPDATE bookings SET updated_at = ? WHERE id = ?').run(now(), id);
      else { logDemoMail(bk, booking.bookingMail(bk, bk.mail_kind, pages(), s.signature, false), 'envoyé'); q('UPDATE bookings SET mail_sent_at = ?, notified = 1 WHERE id = ?').run(now(), id); }
    } else if (body.type === 'merci') {
      const lead = q('SELECT * FROM leads WHERE id = ? AND thanked_at IS NULL').get(id);
      if (!lead) return send(res, 404, { error: 'Cet e-mail n’est plus en attente.' });
      if (send_) q('UPDATE leads SET thanks_release = 1, thanks_due_at = ? WHERE id = ?').run(now(), id);
      else q('UPDATE leads SET thanked_at = ? WHERE id = ?').run(now(), id);
    } else return send(res, 400, { error: 'Type inconnu.' });
    refresh(); kick();
    return send(res, 200, { ok: true });
  }
  if (path === '/api/demos/calendar' && m === 'POST') return send(res, 200, await booking.refreshCalendar());
  if (path === '/api/demos/photo' && m === 'POST') {
    const mm = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(body.data || ''));
    if (!mm) return send(res, 400, { error: 'Image invalide : JPEG, PNG ou WebP.' });
    const buf = Buffer.from(mm[2], 'base64');
    if (buf.length > 1.5e6) return send(res, 400, { error: 'Image trop lourde.' });
    const name = 'p' + Date.now().toString(36) + randomBytes(4).toString('hex') + '.' + (mm[1] === 'jpeg' ? 'jpg' : mm[1]);
    mkdirSync(PHOTOS, { recursive: true });
    writeFileSync(join(PHOTOS, name), buf);
    return send(res, 200, { photo: name, url: photoUrl(name) });
  }
  if ((r = /^\/api\/demos\/bookings\/(\d+)$/.exec(path)) && m === 'PATCH') {
    let bk = booking.getBookingRow(Number(r[1]));
    if (!bk) return send(res, 404, { error: 'Rendez-vous introuvable.' });
    if ('note' in body) q('UPDATE bookings SET note = ? WHERE id = ?').run(clip(body.note, 2000), bk.id);
    if (body.action === 'cancel') {
      if (bk.status !== 'confirme') return send(res, 400, { error: 'Ce rendez-vous n’est plus à venir.' });
      bk = booking.cancelBooking(bk, 'equipe');
    }
    if (['confirme', 'realise', 'absent'].includes(body.status) && bk.status !== 'annule') bk = booking.setStatus(bk, body.status);
    refresh(); kick();
    return send(res, 200, { ok: true });
  }
  send(res, 404, { error: 'Introuvable.' });
}

// ---------- Démos : vue de l'espace interne ----------
function demosView() {
  const b = booking.getBooking(), nowIso = now();
  const leads = q(`SELECT l.*, a.name AS a_name, a.source AS a_source, a.phone AS a_phone, a.token AS a_token FROM leads l LEFT JOIN agencies a ON a.id = l.agency_id ORDER BY l.created_at DESC`).all();
  const byLead = new Map();
  for (const bk of q('SELECT * FROM bookings ORDER BY created_at').all()) byLead.set(bk.lead_id, [...(byLead.get(bk.lead_id) || []), bk]);
  const rows = leads.map((l) => {
    const list = byLead.get(l.id) || [], cur = list.filter((x) => x.status !== 'annule').pop() || list[list.length - 1] || null;
    return {
      lead_id: l.id, agency: l.agency_name || (l.a_source === 'liste' ? l.a_name : '') || l.a_name || '', name: [l.first_name, l.last_name].filter(Boolean).join(' '),
      email: l.email, phone: (cur && cur.phone) || l.a_phone || '', tool: l.tool, lots: l.lots, tasks: l.tasks, source: l.a_source === 'liste' ? 'prospection' : 'landing',
      created_at: l.created_at, status: booking.statusOfBooking(cur), demo_link: demoLinkFor({ token: l.a_token }), count: list.length,
      booking: cur ? { id: cur.id, start: cur.start_at, end: cur.end_at, label: booking.whenLabel(cur.start_at, cur.end_at), status: cur.status, moves: cur.moves, note: cur.note,
        source: cur.source, cancelled_by: cur.cancelled_by, seats: cur.seats || 1, guests: booking.guestsOf(cur), past: cur.end_at < nowIso, mail_pending: !!cur.mail_kind && !cur.mail_sent_at } : null,
    };
  });
  const booked = rows.filter((x) => ['reserve', 'reporte', 'realise', 'absent'].includes(x.status)).length;
  const stats = {
    leads: rows.length, week: rows.filter((x) => Date.parse(x.created_at) > Date.now() - 7 * 86400e3).length, booked,
    conversion: rows.length ? Math.round((100 * booked) / rows.length) : 0,
    upcoming: rows.filter((x) => (x.status === 'reserve' || x.status === 'reporte') && !x.booking.past).length,
    done: rows.filter((x) => x.status === 'realise').length, cancelled: rows.filter((x) => x.status === 'annule').length,
  };
  return { rows, stats, settings: { ...b, people: b.people.map((p) => ({ ...p, url: photoUrl(p.photo) })) },
    links: { demo: demoPage(), feed: `${mail.PUBLIC_URL}/agenda/${b.feed_key}.ics` },
    calendar: booking.calendarStatus(), manual: MANUAL, preview: booking.computeDays(b), held: heldMails() };
}

// ---------- Démos : routes publiques (LP, page de réservation, lien de gestion, agenda de l'équipe) ----------
const PHOTOS = join(ROOT, 'data', 'photos');
const DEMO_MAIL_LABEL = { confirm: 'Confirmation de démo', move: 'Démo reportée', cancel: 'Démo annulée par l’agence', cancel_team: 'Démo annulée par nous' };
const BOOK_CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400' };
// Adresse de la page de réservation : DEMO_URL (.env), sinon le dossier demo/ de la LP.
function demoPage() { if (process.env.DEMO_URL) return process.env.DEMO_URL; try { return new URL('demo/', getSettings().lp_url || mail.LP_URL).href; } catch { return mail.LP_URL; } }
const pages = () => ({ demo: demoPage(), api: mail.PUBLIC_URL });
const demoLinkFor = (a) => (a && a.token ? demoPage() + '?c=' + a.token : demoPage());
const photoUrl = (f) => (f ? `${mail.PUBLIC_URL}/booking/photo/${encodeURIComponent(f)}` : '');
const clientIp = (req) => (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress;
const pageInfo = (b) => ({ title: b.title, description: b.description, steps: b.steps, duration: b.duration, visio: !!b.visio_url,
  people: b.people.map((p) => ({ name: p.name, role: p.role, photo: photoUrl(p.photo) })) });
function publicBooking(bk) {
  const L = booking.links(bk, pages());
  return { token: bk.token, start: bk.start_at, end: bk.end_at, label: booking.whenLabel(bk.start_at, bk.end_at), status: bk.status,
    name: bk.name, agency: bk.agency_name, email: bk.email, visio: booking.getBooking().visio_url, manage: L.manage, ics: L.ics, gcal: L.gcal, demo: demoPage() };
}
// Informations déjà connues : inscription de la LP (lead) ou agence prospectée (lien ?c=)
function prefillFrom(url) {
  const lt = clip(url.searchParams.get('lead'), 40), c = clip(url.searchParams.get('c'), 40);
  const lead0 = lt ? q('SELECT * FROM leads WHERE token = ?').get(lt) : null;
  const a = lead0 ? q('SELECT * FROM agencies WHERE id = ?').get(lead0.agency_id) : c ? q('SELECT * FROM agencies WHERE token = ?').get(c) : null;
  if (!a && !lead0) return null;
  const lead = lead0 || q('SELECT * FROM leads WHERE agency_id = ? ORDER BY id DESC LIMIT 1').get(a.id);
  const first = (lead && lead.first_name) || (a && a.first_name) || '', last = (lead && lead.last_name) || (a && a.last_name) || '';
  return { first, last, name: [first, last].filter(Boolean).join(' '), agency: (lead && lead.agency_name) || (a && a.source === 'liste' ? a.name : '') || '',
    email: (lead && lead.email) || (a && a.email) || '', phone: (a && a.phone) || '' };
}
function book(body) {
  const b = booking.getBooking();
  let lead = body.lead ? q('SELECT * FROM leads WHERE token = ?').get(clip(body.lead, 40)) : null;
  const email = (clip(body.email, 200) || (lead ? lead.email : '')).toLowerCase();
  const first0 = clip(body.first, 80), last0 = clip(body.last, 80);
  const name = clip(body.name, 120) || [first0, last0].filter(Boolean).join(' '), agencyName = clip(body.agency, 120), phone = clip(body.phone, 40);
  if (!name) return { error: 'Indiquez votre nom et prénom.', field: 'name' };
  if (!agencyName) return { error: 'Indiquez le nom de votre agence.', field: 'agency' };
  if (!okEmail(email)) return { error: 'Indiquez une adresse e-mail valide.', field: 'email' };
  if ((phone.match(/\d/g) || []).length < 8) return { error: 'Indiquez un numéro de téléphone valide.', field: 'phone' };
  const startMs = Date.parse(clip(body.start, 40));
  if (!Number.isFinite(startMs)) return { error: 'Choisissez un créneau.' };
  // Participants : nombre de personnes de l'agence, et collègues invités (facultatif)
  const seats = Math.min(10, Math.max(1, parseInt(body.seats, 10) || 1));
  const guests = (Array.isArray(body.guests) ? body.guests : []).slice(0, 4)
    .map((g) => ({ name: clip(g && g.name, 80), email: clip(g && g.email, 200).toLowerCase() })).filter((g) => g.name || g.email);
  if (guests.some((g) => g.email && !okEmail(g.email))) return { error: 'L’adresse e-mail d’un collègue n’est pas valide.', field: 'guests' };
  const existing = booking.upcomingFor(lead ? lead.id : 0, email);
  if (existing) return { code: 409, error: `Une démo est déjà prévue pour cette adresse : ${booking.whenLabel(existing.start_at, existing.end_at)}. Pour la déplacer, utilisez le lien « Reporter ou annuler » de l’e-mail de confirmation.` };
  if (!booking.isOffered(b, startMs)) return { code: 409, taken: true, error: 'Ce créneau vient d’être réservé. Choisissez-en un autre.' };
  const parts = name.split(/\s+/);
  const out = saveLead({ id: lead ? lead.token : '', email, agency: agencyName, first: first0 || parts[0], last: first0 ? last0 : parts.slice(1).join(' '), c: clip(body.c, 40) });
  if (out.error) return out;
  lead = q('SELECT * FROM leads WHERE token = ?').get(out.id);
  const a = q('SELECT * FROM agencies WHERE id = ?').get(lead.agency_id);
  if (a && !a.phone) q('UPDATE agencies SET phone = ? WHERE id = ?').run(phone, a.id);
  const source = body.source === 'landing' ? 'landing' : a && a.source === 'liste' ? 'prospection' : 'lien';
  const bk = booking.insertBooking({ startMs, lead: lead.id, agencyId: lead.agency_id, name, agencyName, email, phone, source, seats: Math.max(seats, guests.length + 1), guests });
  console.log(`[démos] réservation ${bk.id} : ${agencyName} · ${booking.shortWhen(bk.start_at)}`);
  refresh(); kick();
  return { ok: true, booking: publicBooking(bk), lead: lead.token };
}
async function bookingPublic(req, res, path, url) {
  const m = req.method;
  let r;
  if ((r = /^\/booking\/photo\/([\w-]{1,60}\.(?:jpg|jpeg|png|webp))$/.exec(path))) {
    const file = [join(PHOTOS, r[1]), join(ROOT, 'booking-assets', r[1])].find((f) => existsSync(f));
    if (!file) return send(res, 404, 'Introuvable');
    return send(res, 200, await readFile(file), { 'Content-Type': MIME[extname(file)] || 'image/jpeg', 'Cache-Control': 'public, max-age=604800', 'Cross-Origin-Resource-Policy': 'cross-origin' });
  }
  if ((r = /^\/agenda\/([a-f0-9]{32})\.ics$/.exec(path))) {
    if (!same(r[1], booking.getBooking().feed_key)) return send(res, 404, 'Introuvable');
    return send(res, 200, Buffer.from(booking.teamFeed()), { 'Content-Type': 'text/calendar; charset=utf-8' });
  }
  if (m === 'OPTIONS') return send(res, 204, '', BOOK_CORS);
  const b = booking.getBooking();
  if (path === '/api/booking/config' && m === 'GET') return send(res, 200, { page: pageInfo(b), ...booking.computeDays(b, { more: url.searchParams.get('more') }), prefill: prefillFrom(url) }, BOOK_CORS);
  if ((r = /^\/api\/booking\/ics\/([\w-]{6,40})$/.exec(path)) && m === 'GET') {
    const bk = booking.byToken(r[1]);
    if (!bk) return send(res, 404, 'Introuvable', BOOK_CORS);
    return send(res, 200, Buffer.from(booking.ics(bk, { manage: booking.links(bk, pages()).manage })), { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="demo-locmate.ics"' });
  }
  if (m === 'POST' && limited(clientIp(req))) return send(res, 429, { error: 'Trop de demandes, réessayez dans une minute.' }, BOOK_CORS);
  if (path === '/api/booking/book' && m === 'POST') { const out = book(await readJson(req)); return send(res, out.error ? out.code || 400 : 200, out, BOOK_CORS); }
  if ((r = /^\/api\/booking\/manage\/([\w-]{6,40})$/.exec(path))) {
    const bk = booking.byToken(r[1]);
    if (!bk) return send(res, 404, { error: 'Ce lien n’est plus valable.' }, BOOK_CORS);
    if (m === 'GET') return send(res, 200, { booking: publicBooking(bk), page: pageInfo(b), ...booking.computeDays(b, { more: url.searchParams.get('more'), excludeId: bk.id }) }, BOOK_CORS);
    if (m === 'POST') {
      const body = await readJson(req);
      if (bk.status === 'annule') return send(res, 400, { error: 'Cette démo est déjà annulée.' }, BOOK_CORS);
      if (bk.status !== 'confirme' || Date.parse(bk.start_at) < Date.now()) return send(res, 400, { error: 'Cette démo a déjà eu lieu.' }, BOOK_CORS);
      let x;
      if (body.action === 'cancel') x = booking.cancelBooking(bk, 'agence');
      else if (body.action === 'move') {
        const ms = Date.parse(clip(body.start, 40));
        if (!Number.isFinite(ms) || !booking.isOffered(b, ms, bk.id)) return send(res, 409, { taken: true, error: 'Ce créneau vient d’être réservé. Choisissez-en un autre.' }, BOOK_CORS);
        x = booking.moveBooking(bk, ms);
      } else return send(res, 400, { error: 'Action inconnue.' }, BOOK_CORS);
      console.log(`[démos] ${body.action === 'cancel' ? 'annulation' : 'report'} ${bk.id} par l'agence`);
      refresh(); kick();
      return send(res, 200, { ok: true, booking: publicBooking(x) }, BOOK_CORS);
    }
  }
  return send(res, 404, { error: 'Introuvable.' }, BOOK_CORS);
}

// ---------- Démos : e-mails (envoi automatique dès qu'une boîte d'envoi est branchée) ----------
function logDemoMail(bk, ml, status, error = null) {
  q(`INSERT INTO messages(token, agency_id, kind, step, to_email, subject, body, status, error, sent_at) VALUES(?, ?, 'demo', NULL, ?, ?, ?, ?, ?, ?)`)
    .run(newToken(), bk.agency_id || null, bk.email, ml.subject, ml.text, status, error, now());
}
const demoFails = new Map();
async function sendBookingMails() {
  let n = 0;
  // Seulement ce qui date d'après le branchement de la boîte (les e-mails plus anciens sont retenus, voir heldMails)
  for (const bk of q('SELECT * FROM bookings WHERE mail_kind IS NOT NULL AND mail_sent_at IS NULL AND updated_at >= ?').all(autoFrom())) {
    if ((demoFails.get(bk.id + bk.updated_at) || 0) >= 5) continue;
    const s = getSettings(), P = pages(), kind = bk.mail_kind, method = kind.startsWith('cancel') ? 'CANCEL' : 'REQUEST';
    const ml = booking.bookingMail(bk, kind, P, s.signature);
    try {
      await mail.sendRaw({ to: ml.to, subject: ml.subject, text: ml.text, html: ml.html,
        icalEvent: { method, filename: 'invitation.ics', content: booking.ics(bk, { method, organizer: process.env.FROM_EMAIL || '', manage: booking.links(bk, P).manage }) } });
      q('UPDATE bookings SET mail_sent_at = ?, notified = 1 WHERE id = ? AND updated_at = ?').run(now(), bk.id, bk.updated_at);
      logDemoMail(bk, ml, 'envoyé'); n++;
      const team = process.env.NOTIFY_EMAIL || process.env.FROM_EMAIL;
      if (team) { const tm = booking.teamMail(bk, kind); await mail.sendRaw({ to: team, subject: tm.subject, text: tm.text }).catch((e) => console.error('[démos] avis à l’équipe :', e.message)); }
    } catch (e) {
      demoFails.set(bk.id + bk.updated_at, (demoFails.get(bk.id + bk.updated_at) || 0) + 1);
      console.error(`[démos] e-mail ${kind} du rendez-vous ${bk.id} non envoyé :`, e.message);
    }
  }
  return n;
}

// ---------- Routeur ----------
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    const path = decodeURIComponent(url.pathname);
    let r;

    // --- Routes publiques : LP, suivi, désinscription, réservation des démos ---
    if (path.startsWith('/api/booking/') || path.startsWith('/booking/photo/') || path.startsWith('/agenda/')) return await bookingPublic(req, res, path, url);
    if (path === '/api/lead') {
      const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Max-Age': '86400' };
      if (req.method === 'OPTIONS') return send(res, 204, '', cors);
      if (req.method !== 'POST') return send(res, 405, { error: 'Méthode refusée.' }, cors);
      const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress;
      if (limited(ip)) return send(res, 429, { error: 'Trop de demandes, réessayez dans une minute.' }, cors);
      const out = saveLead(await readJson(req));
      return send(res, out.error ? 400 : 200, out, cors);
    }
    if (path === '/api/visit') {   // mesure d'audience de la LP (envoyée par navigator.sendBeacon, sans cookie)
      const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Max-Age': '86400' };
      if (req.method === 'OPTIONS') return send(res, 204, '', cors);
      if (req.method !== 'POST') return send(res, 405, { error: 'Méthode refusée.' }, cors);
      const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress;
      let b = {}; try { b = JSON.parse((await readBody(req, 4000)) || '{}'); } catch { /* signal illisible : ignoré */ }
      lp.recordVisit(b, { ip, ua: String(req.headers['user-agent'] || ''), secret: SECRET });
      return send(res, 204, '', cors);
    }
    if ((r = /^\/o\/([\w-]+)\.gif$/.exec(path))) {
      const msg = q('SELECT id, agency_id, opened_at FROM messages WHERE token = ?').get(r[1]);
      if (msg) {
        q('UPDATE messages SET opened_at = COALESCE(opened_at, ?), open_count = open_count + 1 WHERE id = ?').run(now(), msg.id);
        if (msg.agency_id) q('UPDATE agencies SET opened_at = COALESCE(opened_at, ?) WHERE id = ?').run(now(), msg.agency_id);
        if (!msg.opened_at) refresh();
      }
      return send(res, 200, GIF, { 'Content-Type': 'image/gif' });
    }
    if ((r = /^\/c\/([\w-]+)$/.exec(path))) {
      const msg = q('SELECT m.id, m.agency_id, a.token FROM messages m LEFT JOIN agencies a ON a.id = m.agency_id WHERE m.token = ?').get(r[1]);
      let target = mail.LP_URL;
      if (msg) {
        q('UPDATE messages SET clicked_at = COALESCE(clicked_at, ?), opened_at = COALESCE(opened_at, ?), click_count = click_count + 1 WHERE id = ?').run(now(), now(), msg.id);
        if (msg.agency_id) q('UPDATE agencies SET clicked_at = COALESCE(clicked_at, ?), opened_at = COALESCE(opened_at, ?) WHERE id = ?').run(now(), now(), msg.agency_id);
        if (msg.token) target += (target.includes('?') ? '&' : '?') + 'c=' + msg.token;
        refresh();
      }
      return send(res, 302, '', { Location: target });
    }
    if ((r = /^\/u\/([\w-]+)$/.exec(path))) {
      const a = q('SELECT id, unsub_at FROM agencies WHERE token = ?').get(r[1]);
      if (!a) return send(res, 404, page('LocMate', '<h1>Lien introuvable</h1><p>Ce lien de désinscription n’est plus valable.</p>'));
      if (req.method === 'POST') {
        q('UPDATE agencies SET unsub_at = COALESCE(unsub_at, ?) WHERE id = ?').run(now(), a.id);
        refresh();
        return send(res, 200, page('Désinscription', '<h1>C’est fait.</h1><p>Vous ne recevrez plus d’e-mail de LocMate. Merci du temps accordé.</p>'));
      }
      return send(res, 200, page('Désinscription', a.unsub_at
        ? '<h1>Vous êtes déjà désinscrit.</h1><p>Vous ne recevez plus d’e-mail de LocMate.</p>'
        : '<h1>Se désinscrire</h1><p>Confirmez pour ne plus recevoir d’e-mail de LocMate.</p><form method="post"><button>Confirmer la désinscription</button></form>'));
    }

    // --- Connexion ---
    const secure = mail.PUBLIC_URL.startsWith('https') ? '; Secure' : '';
    if (path === '/logo-signature.png') return send(res, 200, await readFile(join(ROOT, 'public', 'logo-signature.png')), { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800' });   // affiché dans les e-mails
    if (path === '/logout') return send(res, 302, '', { Location: '/login', 'Set-Cookie': `lm_s=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}` });
    if (path === '/login' && AUTH) {
      const named = users().length > 0;
      let msg = 'Accès réservé.';
      if (req.method === 'POST') {
        const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress;
        const form = new URLSearchParams(await readBody(req, 4000)), asked = String(form.get('login') || '').trim().toLowerCase().slice(0, 40);
        if (blocked(ip, asked)) { console.log(`[accès] essai refusé (trop d'échecs) pour « ${asked} » depuis ${ip}`); return send(res, 429, page('LocMate Prospection', '<h1>Trop d’essais</h1><p>Par sécurité, patientez un quart d’heure avant de réessayer.</p>')); }
        const login = checkLogin(asked, form.get('password') || '');
        console.log(`[accès] connexion ${login ? 'réussie' : 'refusée'} pour « ${asked} » depuis ${ip}`);
        if (!login) noteFail(ip, asked);
        if (login) return send(res, 302, '', { Location: '/', 'Set-Cookie': `lm_s=${sessionValue(login)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${secure}` });
        await new Promise((ok) => setTimeout(ok, 800));
        msg = named ? 'Identifiant ou mot de passe incorrect.' : 'Mot de passe incorrect.';
      }
      return send(res, 200, page('LocMate Prospection', `<h1>LocMate Prospection</h1><p>${msg}</p><form method="post">${named ? '<input name="login" placeholder="Identifiant" autocomplete="username" autocapitalize="none" autofocus required>' : ''}<input type="password" name="password" placeholder="Mot de passe" autocomplete="current-password" ${named ? '' : 'autofocus '}required><button>Entrer</button></form>`));
    }
    if (!isAdmin(req)) return path.startsWith('/api/') ? send(res, 401, { error: 'Connexion requise.' }) : send(res, 302, '', { Location: '/login' });

    // --- Interface ---
    if (path.startsWith('/api/')) return await api(req, res, path, url);
    if (path === '/demos') return send(res, 302, '', { Location: '/demos/' });
    const file = normalize(join(ROOT, 'public', path === '/' ? 'index.html' : path.endsWith('/') ? path + 'index.html' : path));
    if (!file.startsWith(join(ROOT, 'public')) || !existsSync(file)) return send(res, 404, 'Introuvable');
    return send(res, 200, await readFile(file), { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, 500, { error: 'Erreur interne.' });
  }
});

// Sans mot de passe, l'outil n'est accessible que depuis cet ordinateur.
server.listen(PORT, process.env.HOST || (AUTH ? '0.0.0.0' : '127.0.0.1'), () => {
  const m = mail.mode();
  console.log(`\nLocMate Prospection : http://localhost:${PORT}`);
  console.log(m.real ? 'Mode : envoi réel.' : `Mode : simulation (aucun e-mail ne part). Manque : ${m.missing.join(' ; ')}.`);
});

// ---------- Aperçu local de la LP (essais sur cet ordinateur uniquement) ----------
if (process.env.LP_DIR) {
  const dir = resolve(ROOT, process.env.LP_DIR), lpPort = Number(process.env.LP_PORT || 4601);
  http.createServer(async (req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(dir, p === '/' ? 'index.html' : p.endsWith('/') ? p + 'index.html' : p));
    if (!file.startsWith(dir) || !existsSync(file) || !MIME[extname(file)]) return send(res, 404, 'Introuvable');
    send(res, 200, await readFile(file), { 'Content-Type': MIME[extname(file)] });
  }).listen(lpPort, '127.0.0.1', () => console.log(`LP (aperçu local) : http://localhost:${lpPort}`));
}

// ---------- Tâches de fond ----------
let ticking = false;
async function tick() {
  if (ticking || MANUAL) return; ticking = true;   // en envoi assisté, rien ne part tout seul
  try {
    const demos = await sendBookingMails();
    const thanked = await mail.sendThanks(demoLinkFor);
    const out = await mail.sendNext();
    if (demos || thanked || out.sent || out.error) refresh();
  } catch (e) { console.error(e); } finally { ticking = false; }
}
setInterval(tick, 20e3);
function kick() { setTimeout(tick, 100); }
// Agenda Google (adresse iCal secrète) relu toutes les 10 minutes pour bloquer les créneaux déjà pris
booking.refreshCalendar().catch(console.error);
setInterval(() => booking.refreshCalendar().catch(console.error), 10 * 60e3);

// Garde-fous du branchement de la boîte d'envoi (premier démarrage avec SMTP) :
// 1. la séquence de prospection est mise en pause : c'est à l'équipe de la relancer ;
// 2. les e-mails restés en attente avant cette date (démos, remerciements) ne partent pas seuls : on choisit dans l'espace Démos.
if (!MANUAL && !getSettings().auto_mail_from) {
  setSetting('auto_mail_from', now());
  setSetting('sequence_active', false);
  console.log('[envoi] boîte d’envoi branchée : séquence de prospection mise en pause, e-mails en attente retenus jusqu’à décision.');
}
const autoFrom = () => getSettings().auto_mail_from || '';
// E-mails retenus : d'avant le branchement, jamais envoyés
function heldMails() {
  const from = autoFrom(); if (!from) return [];
  const demos = q('SELECT * FROM bookings WHERE mail_kind IS NOT NULL AND mail_sent_at IS NULL AND updated_at < ? ORDER BY updated_at').all(from)
    .map((bk) => ({ type: 'demo', id: bk.id, name: bk.agency_name || bk.name, to: bk.email, label: DEMO_MAIL_LABEL[bk.mail_kind] || 'Démo', at: bk.updated_at }));
  const thanks = q('SELECT l.*, a.name AS a_name FROM leads l LEFT JOIN agencies a ON a.id = l.agency_id WHERE l.thanked_at IS NULL AND l.created_at < ? AND l.thanks_release = 0 ORDER BY l.created_at').all(from)
    .filter((l) => !mail.hasBooking(l)).map((l) => ({ type: 'merci', id: l.id, name: l.agency_name || l.a_name || l.email, to: l.email, label: 'Remerciement après inscription', at: l.created_at }));
  return [...demos, ...thanks];
}

// Remerciement : le lien de réservation de démo y est ajouté une fois (modèle déjà enregistré avant l'outil de réservation)
{
  const stored = q(`SELECT value FROM settings WHERE key = 'thanks'`).get();
  if (stored && !getSettings().thanks_demo_v1) {
    const t = JSON.parse(stored.value);
    if (!/lien_demo/.test(t.body || '')) {
      const para = 'Envie de découvrir LocMate parmi les premiers ? Réservez votre démonstration de 30 minutes quand vous le souhaitez : {{lien_demo}}';
      const at = (t.body || '').search(/Et si vous avez deux minutes|À très vite/);
      t.body = at >= 0 ? t.body.slice(0, at) + para + '\n\n' + t.body.slice(at) : (t.body || '') + '\n\n' + para;
      setSetting('thanks', t);
    }
  }
  setSetting('thanks_demo_v1', true);
}
setInterval(() => inbox.pollInbox(refresh).catch(console.error), 120e3);
setInterval(() => broadcast('ping'), 25e3);
