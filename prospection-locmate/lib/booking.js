// Réservation des démos : réglages, créneaux libres, rendez-vous, invitations calendrier, lecture de l'agenda Google (adresse iCal secrète).
import { randomBytes } from 'node:crypto';
import { db, q, now, newToken, getSettings, setSetting, escHtml } from './db.js';

export const TZ = 'Europe/Monaco';

db.exec(`
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  lead_id INTEGER REFERENCES leads(id),
  agency_id INTEGER REFERENCES agencies(id),
  name TEXT NOT NULL DEFAULT '',
  agency_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirme',
  source TEXT NOT NULL DEFAULT '',
  moves INTEGER NOT NULL DEFAULT 0,
  seq INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  cancelled_at TEXT,
  cancelled_by TEXT,
  done_at TEXT,
  mail_kind TEXT,
  mail_sent_at TEXT,
  notified INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS bookings_start ON bookings(start_at);
`);
// Nombre de participants côté agence, et collègues invités [{ name, email }]
try { db.exec(`ALTER TABLE bookings ADD COLUMN seats INTEGER NOT NULL DEFAULT 1`); } catch { /* colonne déjà présente */ }
try { db.exec(`ALTER TABLE bookings ADD COLUMN guests TEXT NOT NULL DEFAULT '[]'`); } catch { /* colonne déjà présente */ }
export const guestsOf = (bk) => { try { return JSON.parse(bk.guests || '[]'); } catch { return []; } };

// ---------- Réglages ----------
export const BOOKING_DEFAULTS = {
  launch_from: '2026-12-01',      // phase 1 : démos du 1er au 11 décembre ; phase 2 (fenêtre glissante) à partir du 1er décembre
  launch_to: '2026-12-11',
  window_days: 3,
  allow_more: true,
  duration: 30,
  buffer: 10,
  notice_hours: 12,
  horizon_days: 60,
  weekdays: [1, 2, 3, 4, 5],
  ranges: [{ start: '09:30', end: '11:30' }, { start: '14:00', end: '16:40' }],
  blocked: [],
  title: 'Découvrez LocMate en 30 minutes.',
  description: 'Échangeons autour de votre gestion locative et découvrez comment LocMate peut simplifier votre quotidien.',
  steps: [
    { time: '0 – 5 min', title: 'Votre gestion aujourd’hui.', text: 'Vos outils, votre volume de biens, ce qui vous prend le plus de temps.' },
    { time: '5 – 25 min', title: 'LocMate sur vos cas.', text: 'Loyers, indexations, quittances, reversements et baux monégasques.' },
    { time: '25 – 30 min', title: 'Vos questions et la suite.', text: 'Accès en avant-première et reprise de vos données.' },
  ],
  people: [
    { name: 'Ethan Mekies', role: 'CEO', photo: 'ethan.jpg' },
    { name: 'Maxime Giacoletto', role: 'COO', photo: 'maxime.jpg' },
  ],
  visio_url: '',
  ical_url: '',
  feed_key: '',
};

export function getBooking() {
  const stored = getSettings().booking || {};
  const b = { ...structuredClone(BOOKING_DEFAULTS), ...stored };
  if (!b.feed_key) {   // clé du flux d'agenda privé, tirée une fois
    b.feed_key = randomBytes(16).toString('hex');
    setSetting('booking', { ...stored, feed_key: b.feed_key });
  }
  return b;
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/, HM_RE = /^([01]\d|2[0-3]):[0-5]\d$/, PHOTO_RE = /^[\w-]{1,60}\.(jpg|jpeg|png|webp)$/;
export const okPhotoName = (v) => PHOTO_RE.test(String(v || ''));
const clip = (v, n) => String(v ?? '').trim().slice(0, n);
const num = (v, lo, hi, d) => (Number.isFinite(+v) && String(v).trim() !== '' ? Math.min(hi, Math.max(lo, Math.round(+v))) : d);

// Contrôle et enregistre les réglages envoyés par l'espace interne. Renvoie une erreur lisible ou les réglages retenus.
export function cleanBooking(body, cur = getBooking()) {
  const b = { ...cur };
  if ('launch_from' in body || 'launch_to' in body) {
    const f = clip(body.launch_from ?? cur.launch_from, 10), t = clip(body.launch_to ?? cur.launch_to, 10);
    if (!DAY_RE.test(f) || !DAY_RE.test(t)) return { error: 'Dates de lancement invalides.' };
    if (t < f) return { error: 'La fin de la phase 1 doit suivre son début.' };
    b.launch_from = f; b.launch_to = t;
  }
  if ('window_days' in body) b.window_days = num(body.window_days, 1, 10, cur.window_days);
  if ('allow_more' in body) b.allow_more = !!body.allow_more;
  if ('duration' in body) b.duration = num(body.duration, 10, 120, cur.duration);
  if ('buffer' in body) b.buffer = num(body.buffer, 0, 60, cur.buffer);
  if ('notice_hours' in body) b.notice_hours = num(body.notice_hours, 0, 168, cur.notice_hours);
  if ('horizon_days' in body) b.horizon_days = num(body.horizon_days, 7, 180, cur.horizon_days);
  if (Array.isArray(body.weekdays)) b.weekdays = [...new Set(body.weekdays.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
  if (Array.isArray(body.ranges)) {
    const r = body.ranges.slice(0, 6).map((x) => ({ start: clip(x && x.start, 5), end: clip(x && x.end, 5) }));
    if (r.some((x) => !HM_RE.test(x.start) || !HM_RE.test(x.end) || x.start >= x.end)) return { error: 'Chaque plage doit avoir une heure de début avant son heure de fin.' };
    b.ranges = r.sort((x, y) => (x.start < y.start ? -1 : 1));
  }
  if (Array.isArray(body.blocked)) {
    const list = body.blocked.slice(0, 120).map((x) => ({ date: clip(x && x.date, 10), why: clip(x && x.why, 80) }));
    if (list.some((x) => !DAY_RE.test(x.date))) return { error: 'Une date bloquée est invalide.' };
    b.blocked = [...new Map(list.map((x) => [x.date, x])).values()].sort((x, y) => (x.date < y.date ? -1 : 1));
  }
  if ('title' in body) b.title = clip(body.title, 120) || BOOKING_DEFAULTS.title;
  if ('description' in body) b.description = clip(body.description, 400);
  if (Array.isArray(body.steps)) b.steps = body.steps.slice(0, 5).map((x) => ({ time: clip(x && x.time, 20), title: clip(x && x.title, 80), text: clip(x && x.text, 200) })).filter((x) => x.time || x.title || x.text);
  if (Array.isArray(body.people)) b.people = body.people.slice(0, 3).map((x, i) => ({ name: clip(x && x.name, 60), role: clip(x && x.role, 40), photo: okPhotoName(x && x.photo) ? x.photo : (cur.people[i] || {}).photo || '' })).filter((x) => x.name);
  if ('visio_url' in body) { const v = clip(body.visio_url, 300); if (v && !/^https:\/\/\S+$/.test(v)) return { error: 'Le lien de visio doit commencer par https://' }; b.visio_url = v; }
  if ('ical_url' in body) {
    const v = clip(body.ical_url, 1000).replace(/^webcal:\/\//i, 'https://');
    if (v && !/^https:\/\/\S+$/.test(v)) return { error: 'L’adresse de l’agenda doit commencer par https://' };
    b.ical_url = v;
  }
  return { booking: b };
}
export function saveBooking(b) { const { feed_key, ...rest } = b; setSetting('booking', { ...rest, feed_key }); }

// ---------- Dates à l'heure de Monaco ----------
const pad = (n) => String(n).padStart(2, '0');
const fmtCache = new Map();
function fmt(tz) {
  if (!fmtCache.has(tz)) fmtCache.set(tz, new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  return fmtCache.get(tz);
}
function partsIn(d, tz = TZ) {
  const p = Object.fromEntries(fmt(tz).formatToParts(d).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}`, y: +p.year, mo: +p.month, d: +p.day, h: +p.hour, mi: +p.minute, s: +p.second };
}
export const localDay = (d = new Date()) => partsIn(d).day;
export const localHm = (d) => partsIn(d).hm;
function validTz(tz) { try { fmt(tz); return tz; } catch { return TZ; } }
// Jour + heure dans un fuseau → instant UTC (gère le passage heure d'été / d'hiver).
export function toUtc(day, hm, tz = TZ) {
  tz = validTz(tz);
  const [y, m, d] = day.split('-').map(Number), [h, mi] = hm.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const offset = (t) => { const p = partsIn(new Date(t), tz); return Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - t; };
  let t = guess - offset(guess);
  const o2 = offset(t); if (guess - o2 !== t) t = guess - o2;
  return new Date(t);
}
export function addDays(day, n) { const [y, m, d] = day.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); }
export function weekday(day) { const [y, m, d] = day.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }   // 0 = dimanche
const toMin = (hm) => +hm.slice(0, 2) * 60 + +hm.slice(3, 5);
const fromMin = (m) => pad(Math.floor(m / 60)) + ':' + pad(m % 60);

const DOW = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export function dayLabel(day, withYear = false) {
  const [y, m, d] = day.split('-').map(Number);
  return `${cap(DOW[weekday(day)])} ${d === 1 ? '1er' : d} ${MONTHS[m - 1]}${withYear ? ' ' + y : ''}`;
}
const h = (hm) => hm.replace(':', 'h');
export function whenLabel(startIso, endIso) {
  const a = partsIn(new Date(startIso)), b = partsIn(new Date(endIso));
  return `${dayLabel(a.day, true)}, de ${h(a.hm)} à ${h(b.hm)}`;
}
export const shortWhen = (startIso) => { const a = partsIn(new Date(startIso)); return `${dayLabel(a.day)} à ${h(a.hm)}`; };

// ---------- Agenda Google en lecture (adresse secrète au format iCal) ----------
let calBusy = [], calStatus = { ok: false, at: null, error: '', count: 0 };
export const calendarStatus = () => ({ ...calStatus, configured: !!getBooking().ical_url });

function icsTime(val, params) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(String(val).trim());
  if (!m) return null;
  const day = `${m[1]}-${m[2]}-${m[3]}`;
  if (!m[4]) return { ms: toUtc(day, '00:00').getTime(), allDay: true, day, hm: '00:00', tz: TZ };
  if (m[7]) {
    const ms = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)), p = partsIn(new Date(ms));
    return { ms, allDay: false, day: p.day, hm: p.hm, tz: TZ };
  }
  const tz = validTz((/TZID=("?)([^;:"]+)\1/.exec(params || '') || [])[2] || TZ), hm = `${m[4]}:${m[5]}`;
  return { ms: toUtc(day, hm, tz).getTime(), allDay: false, day, hm, tz };
}
function icsDuration(v) {
  const m = /^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(String(v).trim());
  if (!m) return null;
  return ((+m[2] || 0) * 7 * 86400 + (+m[3] || 0) * 86400 + (+m[4] || 0) * 3600 + (+m[5] || 0) * 60 + (+m[6] || 0)) * 1000;
}
const WD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
function occurrences(e, from, to) {
  const s = e.start;
  if (!e.rrule) return [s.ms];
  const r = e.rrule, interval = Math.max(1, +r.INTERVAL || 1), count = +r.COUNT || Infinity;
  const until = r.UNTIL ? (icsTime(r.UNTIL, '') || { ms: Infinity }).ms : Infinity;
  const at = (day) => (s.allDay ? toUtc(day, '00:00') : toUtc(day, s.hm, s.tz)).getTime();
  const out = []; let n = 0;
  const push = (day) => {
    const ms = at(day);
    if (ms < s.ms) return true;
    if (ms > until || n >= count || ms > to) return false;
    n++; out.push(ms); return true;
  };
  // Sans nombre limité d'occurrences, on saute directement près de la période utile.
  const jump = (period) => (count === Infinity ? Math.max(0, Math.floor((from - s.ms) / period) - 1) : 0);
  if (r.FREQ === 'DAILY') {
    for (let k = jump(interval * 86400e3), i = 0; i < 2000; k++, i++) if (!push(addDays(s.day, k * interval))) break;
  } else if (r.FREQ === 'WEEKLY') {
    const days = r.BYDAY ? r.BYDAY.split(',').map((x) => WD.indexOf(x.slice(-2))).filter((x) => x >= 0).sort() : [weekday(s.day)];
    const start = addDays(s.day, -weekday(s.day));
    outer: for (let w = jump(interval * 7 * 86400e3), i = 0; i < 600; w++, i++) for (const d of days) if (!push(addDays(start, w * 7 * interval + d))) break outer;
  } else if (r.FREQ === 'MONTHLY' || r.FREQ === 'YEARLY') {
    const [y, m, d] = s.day.split('-').map(Number);
    for (let k = 0; k < 500; k++) {
      const t = new Date(Date.UTC(r.FREQ === 'YEARLY' ? y + k * interval : y, r.FREQ === 'MONTHLY' ? m - 1 + k * interval : m - 1, d));
      if (t.getUTCDate() !== d) continue;
      if (!push(t.toISOString().slice(0, 10))) break;
    }
  } else return [s.ms];
  return out;
}
export function parseIcs(text, from, to) {
  const lines = String(text).replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const events = []; let ev = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') { ev = { ex: [] }; continue; }
    if (line === 'END:VEVENT') { if (ev) events.push(ev); ev = null; continue; }
    if (!ev) continue;
    const i = line.indexOf(':'); if (i < 0) continue;
    const head = line.slice(0, i), val = line.slice(i + 1), cut = head.indexOf(';');
    const name = (cut < 0 ? head : head.slice(0, cut)).toUpperCase(), params = cut < 0 ? '' : head.slice(cut + 1);
    if (name === 'DTSTART') ev.start = icsTime(val, params);
    else if (name === 'DTEND') ev.end = icsTime(val, params);
    else if (name === 'DURATION') ev.dur = icsDuration(val);
    else if (name === 'RRULE') ev.rrule = Object.fromEntries(val.split(';').map((kv) => kv.split('=')));
    else if (name === 'EXDATE') for (const v of val.split(',')) { const t = icsTime(v, params); if (t) ev.ex.push(t.ms); }
    else if (name === 'RECURRENCE-ID') ev.rid = icsTime(val, params);
    else if (name === 'UID') ev.uid = val;
    else if (name === 'STATUS') ev.status = val.trim().toUpperCase();
    else if (name === 'TRANSP') ev.transp = val.trim().toUpperCase();
  }
  const moved = new Map();   // occurrences déplacées : retirées de leur série
  for (const e of events) if (e.rid && e.uid) moved.set(e.uid, [...(moved.get(e.uid) || []), e.rid.ms]);
  const out = [];
  for (const e of events) {
    if (!e.start || e.status === 'CANCELLED' || e.transp === 'TRANSPARENT') continue;
    const len = e.end ? e.end.ms - e.start.ms : e.dur != null ? e.dur : e.start.allDay ? 86400e3 : 0;
    if (!(len > 0)) continue;
    const skip = new Set([...e.ex, ...(!e.rid && e.uid ? moved.get(e.uid) || [] : [])]);
    for (const st of occurrences(e, from - len, to)) if (!skip.has(st) && st + len > from && st < to) out.push({ start: st, end: st + len });
  }
  return out;
}
export async function refreshCalendar() {
  const url = getBooking().ical_url;
  if (!url) { calBusy = []; calStatus = { ok: false, at: null, error: '', count: 0 }; return calendarStatus(); }
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: 'follow', headers: { 'User-Agent': 'LocMate-agenda/1.0' } });
    if (!r.ok) throw new Error(r.status === 404 ? 'adresse introuvable (404)' : 'réponse ' + r.status);
    const text = await r.text();
    if (!text.includes('BEGIN:VCALENDAR')) throw new Error('ce lien ne renvoie pas un agenda au format iCal');
    calBusy = parseIcs(text, Date.now() - 86400e3, Date.now() + 200 * 86400e3);
    calStatus = { ok: true, at: now(), error: '', count: calBusy.length };
  } catch (e) {
    calStatus = { ok: false, at: now(), error: String(e.message || e), count: calBusy.length };
  }
  return calendarStatus();
}

// ---------- Créneaux ----------
export function busyIntervals(excludeId = 0) {
  const own = q(`SELECT id, start_at, end_at FROM bookings WHERE status = 'confirme'`).all()
    .filter((x) => x.id !== excludeId).map((x) => ({ start: Date.parse(x.start_at), end: Date.parse(x.end_at) }));
  return own.concat(calBusy);
}
// Jours proposés et créneaux libres. opt : now (ms), more (pages « voir d'autres dates »), excludeId (rendez-vous qu'on déplace), busy.
export function computeDays(b = getBooking(), opt = {}) {
  const nowMs = opt.now ?? Date.now(), today = localDay(new Date(nowMs)), earliest = nowMs + b.notice_hours * 3600e3;
  const busy = opt.busy ?? busyIntervals(opt.excludeId);
  const blocked = new Set((b.blocked || []).map((x) => x.date));
  const open = (day) => b.weekdays.includes(weekday(day)) && !blocked.has(day);
  const step = b.duration + b.buffer, gap = b.buffer * 60e3;
  const slotsOf = (day) => {
    const out = [];
    for (const r of b.ranges) for (let t = toMin(r.start); t + b.duration <= toMin(r.end); t += step) {
      const st = toUtc(day, fromMin(t)).getTime(), en = st + b.duration * 60e3;
      const free = st >= earliest && !busy.some((x) => st < x.end + gap && en > x.start - gap);
      out.push({ start: new Date(st).toISOString(), time: fromMin(t), free, future: st >= earliest });
    }
    return out;
  };
  const usable = (day) => open(day) && slotsOf(day).some((s) => s.future);
  const end = addDays(today, b.horizon_days);
  const nextDays = (after, n) => { const out = []; for (let d = addDays(after, 1); out.length < n && d <= end; d = addDays(d, 1)) if (usable(d)) out.push(d); return out; };
  const phase = 2;   // 2026-11-20 : plus de période de lancement, la fenêtre glissante s'applique dès le début de la campagne
  let days = [];
  if (phase === 1) { for (let d = b.launch_from; d <= b.launch_to; d = addDays(d, 1)) if (usable(d)) days.push(d); }
  else days = nextDays(addDays(today, -1), b.window_days);
  const pages = b.allow_more ? Math.max(0, Math.min(12, parseInt(opt.more, 10) || 0)) : 0;
  for (let k = 0; k < pages; k++) {
    const more = nextDays(days.length ? days[days.length - 1] : phase === 1 ? b.launch_to : today, b.window_days);
    if (!more.length) break;
    days = days.concat(more);
  }
  const last = days.length ? days[days.length - 1] : phase === 1 ? b.launch_to : today;
  const list = days.map((day) => {
    const slots = slotsOf(day).filter((s) => s.free).map(({ start, time }) => ({ start, time }));
    return { day, label: dayLabel(day), slots, full: !slots.length };
  });
  return { phase, today, launch: b.launch_from, launchLabel: dayLabel(b.launch_from), days: list, more: pages, canMore: b.allow_more && pages < 12 && nextDays(last, 1).length > 0 };
}
export function isOffered(b, ms, excludeId = 0) {
  const r = computeDays(b, { more: 12, excludeId });
  return r.days.some((d) => d.slots.some((s) => Date.parse(s.start) === ms));
}

// ---------- Rendez-vous ----------
export const getBookingRow = (id) => q('SELECT * FROM bookings WHERE id = ?').get(id);
export const byToken = (t) => q('SELECT * FROM bookings WHERE token = ?').get(String(t || '').slice(0, 40));
export const upcomingFor = (leadId, email) => q(`SELECT * FROM bookings WHERE status = 'confirme' AND end_at > ? AND (lead_id = ? OR email = ?) ORDER BY start_at LIMIT 1`).get(now(), leadId || 0, email || '');

export function insertBooking({ startMs, lead, agencyId, name, agencyName, email, phone, source, seats = 1, guests = [] }) {
  const b = getBooking(), t = newToken(), at = now();
  const st = new Date(startMs).toISOString(), en = new Date(startMs + b.duration * 60e3).toISOString();
  const r = q(`INSERT INTO bookings(token, lead_id, agency_id, name, agency_name, email, phone, start_at, end_at, source, created_at, updated_at, mail_kind, seats, guests)
     VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirm', ?, ?)`).run(t, lead || null, agencyId || null, name, agencyName, email, phone, st, en, source, at, at, seats, JSON.stringify(guests));
  return getBookingRow(r.lastInsertRowid);
}
export function moveBooking(bk, startMs) {
  const b = getBooking(), st = new Date(startMs).toISOString(), en = new Date(startMs + b.duration * 60e3).toISOString();
  // Aucune confirmation partie : on enverra la confirmation du nouveau créneau, pas un report.
  q(`UPDATE bookings SET start_at = ?, end_at = ?, moves = moves + 1, seq = seq + 1, updated_at = ?, mail_kind = ?, mail_sent_at = NULL WHERE id = ?`).run(st, en, now(), bk.notified ? 'move' : 'confirm', bk.id);
  return getBookingRow(bk.id);
}
export function cancelBooking(bk, by) {
  // Aucun e-mail encore parti pour ce rendez-vous : inutile d'écrire pour annuler.
  const mailKind = !bk.notified ? null : by === 'equipe' ? 'cancel_team' : 'cancel';
  q(`UPDATE bookings SET status = 'annule', cancelled_at = ?, cancelled_by = ?, seq = seq + 1, updated_at = ?, mail_kind = ?, mail_sent_at = NULL WHERE id = ?`).run(now(), by, now(), mailKind, bk.id);
  return getBookingRow(bk.id);
}
export function setStatus(bk, status) {
  if (!['confirme', 'realise', 'absent'].includes(status)) return bk;
  q(`UPDATE bookings SET status = ?, done_at = ?, updated_at = ? WHERE id = ?`).run(status, status === 'realise' ? now() : null, now(), bk.id);
  return getBookingRow(bk.id);
}

// ---------- Liens, invitations, e-mails ----------
// pages : { demo: adresse de la page de réservation (LP), api: adresse publique de l'outil }
export function links(bk, pages) {
  const b = getBooking(), stamp = (iso) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const details = `Démonstration de LocMate avec ${b.people.map((p) => p.name).join(' et ')}.` + (b.visio_url ? `\nVisio : ${b.visio_url}` : '');
  const gcal = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `Démo LocMate (${b.duration} min)`, dates: `${stamp(bk.start_at)}/${stamp(bk.end_at)}`, details, location: b.visio_url || '' });
  return {
    manage: pages.demo + (pages.demo.includes('?') ? '&' : '?') + 'rdv=' + bk.token,
    ics: `${pages.api}/api/booking/ics/${bk.token}`,
    gcal,
  };
}
const icsText = (v) => String(v ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = (line) => { const out = []; let s = line; while (Buffer.byteLength(s) > 74) { let n = 74; while (Buffer.byteLength(s.slice(0, n)) > 74) n--; out.push(s.slice(0, n)); s = ' ' + s.slice(n); } out.push(s); return out.join('\r\n'); };
const icsStamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
function vevent(bk, { forTeam = false, organizer = '', manage = '' } = {}) {
  const b = getBooking();
  const who = [bk.name, bk.agency_name].filter(Boolean).join(' · ');
  const desc = forTeam
    ? [`Démo avec ${who}`, bk.email && `E-mail : ${bk.email}`, bk.phone && `Téléphone : ${bk.phone}`, `Participants côté agence : ${bk.seats || 1}`,
      ...guestsOf(bk).map((g) => `Avec : ${[g.name, g.email].filter(Boolean).join(' · ')}`), b.visio_url && `Visio : ${b.visio_url}`].filter(Boolean).join('\n')
    : [`Démonstration de LocMate avec ${b.people.map((p) => p.name).join(' et ')}.`, b.visio_url && `Visio : ${b.visio_url}`, manage && `Reporter ou annuler : ${manage}`].filter(Boolean).join('\n');
  return [
    'BEGIN:VEVENT', `UID:demo-${bk.token}@locmate`, `SEQUENCE:${bk.seq}`, `DTSTAMP:${icsStamp(bk.updated_at)}`,
    `DTSTART:${icsStamp(bk.start_at)}`, `DTEND:${icsStamp(bk.end_at)}`,
    `SUMMARY:${icsText(forTeam ? `Démo LocMate · ${bk.agency_name || bk.name}` : `Démo LocMate (${b.duration} min)`)}`,
    `DESCRIPTION:${icsText(desc)}`,
    b.visio_url ? `LOCATION:${icsText(b.visio_url)}` : '',
    organizer ? `ORGANIZER;CN=LocMate:mailto:${organizer}` : '',
    organizer && !forTeam ? `ATTENDEE;CN=${icsText(bk.name)};ROLE=REQ-PARTICIPANT;RSVP=FALSE:mailto:${bk.email}` : '',
    ...(organizer && !forTeam ? guestsOf(bk).filter((g) => g.email).map((g) => `ATTENDEE;CN=${icsText(g.name || g.email)};ROLE=REQ-PARTICIPANT;RSVP=FALSE:mailto:${g.email}`) : []),
    `STATUS:${bk.status === 'annule' ? 'CANCELLED' : 'CONFIRMED'}`, 'END:VEVENT',
  ].filter(Boolean);
}
export function ics(bk, { method = 'PUBLISH', organizer = '', manage = '' } = {}) {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LocMate//Demo//FR', 'CALSCALE:GREGORIAN', `METHOD:${method}`, ...vevent(bk, { organizer, manage }), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
// Flux privé de l'équipe : toutes les démos à venir et récentes, à ajouter dans Google Agenda (« À partir de l'URL »).
export function teamFeed() {
  const rows = q(`SELECT * FROM bookings WHERE status IN ('confirme', 'realise', 'absent') AND end_at > ? ORDER BY start_at`).all(new Date(Date.now() - 30 * 86400e3).toISOString());
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LocMate//Demos//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Démos LocMate', 'X-PUBLISHED-TTL:PT15M', 'REFRESH-INTERVAL;VALUE=DURATION:PT15M',
    ...rows.flatMap((bk) => vevent(bk, { forTeam: true })), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}

// E-mail à l'agence : confirmation, report, annulation. signature : celle des réglages de prospection.
// attached : l'invitation part en pièce jointe (envoi automatique) ; sinon (envoi à la main) on donne les liens d'agenda.
export function bookingMail(bk, kind, pages, signature, attached = true) {
  const b = getBooking(), L = links(bk, pages), first = String(bk.name || '').split(/\s+/)[0] || '';
  const when = whenLabel(bk.start_at, bk.end_at) + ' (heure de Monaco)';
  const visio = b.visio_url || 'le lien de visioconférence vous sera envoyé avant la démo';
  const hello = `Bonjour${first ? ' ' + first : ''},`;
  let subject, paras, details = true, button = null;
  if (kind === 'confirm') {
    subject = `Votre démo LocMate : ${shortWhen(bk.start_at).toLowerCase()}`;
    paras = [hello, 'Merci pour votre inscription et pour l’intérêt que vous portez à LocMate. Votre démonstration est confirmée :'];
  } else if (kind === 'move') {
    subject = `Démo LocMate reportée : ${shortWhen(bk.start_at).toLowerCase()}`;
    paras = [hello, 'C’est noté, votre démonstration est déplacée. Voici le nouveau créneau :'];
  } else {
    subject = 'Votre démo LocMate est annulée';
    details = false;
    paras = [hello, kind === 'cancel_team'
      ? `Nous devons malheureusement annuler votre démonstration du ${shortWhen(bk.start_at).toLowerCase()}. Toutes nos excuses.`
      : `C’est noté, votre démonstration du ${shortWhen(bk.start_at).toLowerCase()} est annulée.`,
      'Vous pouvez choisir un autre créneau quand vous le souhaitez :'];
    button = { label: 'Choisir un autre créneau', href: pages.demo };
  }
  const seats = bk.seats > 1 ? `${bk.seats} personnes de votre agence` : '';
  const lines = details ? [`${when}`, `Durée : ${b.duration} minutes`, `Visio : ${visio}`, seats && `Participants : ${seats}`].filter(Boolean) : [];
  const after = details ? [attached ? 'L’invitation est jointe à cet e-mail pour l’ajouter à votre agenda.' : `Pour l’ajouter à votre agenda : Google Agenda ${L.gcal}\nApple Calendrier ou Outlook : ${L.ics}`, `Un empêchement ? Vous pouvez reporter ou annuler ici : ${L.manage}`] : [];
  const close = ['À très vite,', signature || b.people.map((p) => p.name).join(' et ')];
  const text = [...paras, ...(lines.length ? [lines.join('\n')] : []), ...(button ? [button.href] : []), ...after, close.join('\n')].join('\n\n');

  const P = (t) => `<p style="margin:0 0 16px">${t}</p>`;
  const btn = (label, href, main) => `<a href="${escHtml(href)}" style="display:inline-block;padding:11px 18px;border-radius:9px;text-decoration:none;font-weight:bold;${main ? 'background:#d81e2c;color:#ffffff' : 'background:#ffffff;color:#0a1430;border:1px solid #c9d3e3'}">${escHtml(label)}</a>`;
  const rows = details ? `<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:4px 0 20px;width:100%;max-width:520px;border-top:1px solid #0a1430">
    ${[['Date', when], ['Durée', `${b.duration} minutes`], ['Visio', b.visio_url ? `<a href="${escHtml(b.visio_url)}" style="color:#0b3fd0">${escHtml(b.visio_url)}</a>` : escHtml(visio)], ...(seats ? [['Participants', seats]] : [])]
      .map(([k, v]) => `<tr><td style="padding:10px 12px 10px 0;border-bottom:1px solid #dfe5ef;color:#47546f;width:90px;vertical-align:top">${k}</td><td style="padding:10px 0;border-bottom:1px solid #dfe5ef;font-weight:bold">${k === 'Visio' ? v : escHtml(v)}</td></tr>`).join('')}</table>` : '';
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#0a1430;max-width:600px">
    ${paras.map((p) => P(escHtml(p))).join('')}${rows}
    ${details ? `<p style="margin:0 0 20px">${btn('Ajouter à Google Agenda', L.gcal, false)}&nbsp; ${btn('Autre agenda (.ics)', L.ics, false)}</p>
    ${P('Un empêchement ? ' + `<a href="${escHtml(L.manage)}" style="color:#0b3fd0;font-weight:bold">Reporter ou annuler</a>`)}` : ''}
    ${button ? `<p style="margin:0 0 20px">${btn(button.label, button.href, true)}</p>` : ''}
    ${P(close.map(escHtml).join('<br>').replace(/\n/g, '<br>'))}</div>`;
  // Les collègues indiqués reçoivent aussi l'e-mail (en copie)
  const cc = guestsOf(bk).map((g) => g.email).filter(Boolean);
  return { subject, text, html, to: [bk.email, ...cc].join(', '), cc };
}
// Message pour l'équipe à chaque réservation, report ou annulation.
export function teamMail(bk, kind) {
  const what = { confirm: 'Nouvelle démo', move: 'Démo reportée', cancel: 'Démo annulée par l’agence', cancel_team: 'Démo annulée' }[kind] || 'Démo';
  const subject = `${what} · ${bk.agency_name || bk.name} · ${shortWhen(bk.start_at)}`;
  const text = [`${what} : ${whenLabel(bk.start_at, bk.end_at)}`, `${bk.name}${bk.agency_name ? ' · ' + bk.agency_name : ''}`, `E-mail : ${bk.email}`, bk.phone && `Téléphone : ${bk.phone}`,
    `Participants côté agence : ${bk.seats || 1}`, ...guestsOf(bk).map((g) => `Avec : ${[g.name, g.email].filter(Boolean).join(' · ')}`)].filter(Boolean).join('\n');
  return { subject, text };
}

// ---------- Vue pour l'espace interne ----------
export function statusOfBooking(bk) {
  if (!bk) return 'inscrit';
  if (bk.status === 'annule') return 'annule';
  if (bk.status === 'realise') return 'realise';
  if (bk.status === 'absent') return 'absent';
  return bk.moves > 0 ? 'reporte' : 'reserve';
}
