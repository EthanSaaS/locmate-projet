// Lecture de la boîte de réception (IMAP) : repère les réponses des agences, les classe, arrête les relances.
import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import { q, now, getSettings, setSetting, findAgencyByEmail, stripQuoted, classify, isBounce, replyEffect } from './db.js';

const env = process.env;

// Enregistre une réponse et met à jour l'agence. Renvoie la réponse créée, ou null si le message ne concerne aucune agence.
export function recordReply({ from, subject = '', text = '', headers = {}, inReplyTo = '', date, forceAgency = null }) {
  const received = date || now();
  if (!forceAgency && isBounce(from, subject)) {
    const emails = [...new Set((text.toLowerCase().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g) || []))];
    const hit = q('SELECT * FROM agencies WHERE email IS NOT NULL').all().find((a) => emails.includes(a.email));
    if (!hit) return null;
    q('UPDATE agencies SET bounced_at = COALESCE(bounced_at, ?) WHERE id = ?').run(received, hit.id);
    return { agency: hit, kind: 'invalide' };
  }
  let agency = forceAgency || findAgencyByEmail(from);
  if (!agency && inReplyTo) {
    const m = q('SELECT agency_id FROM messages WHERE message_id = ?').get(inReplyTo);
    if (m?.agency_id) agency = q('SELECT * FROM agencies WHERE id = ?').get(m.agency_id);
  }
  if (!agency) return null;
  const kind = classify({ subject, text, headers });
  q('INSERT INTO replies(agency_id, from_email, subject, body, kind, received_at) VALUES(?, ?, ?, ?, ?, ?)')
    .run(agency.id, from, subject, stripQuoted(text).slice(0, 8000), kind, received);
  applyKind(agency.id, kind, received);
  return { agency, kind };
}

// Applique à l'agence l'effet d'une réponse classée.
export function applyKind(agencyId, kind, at = now()) {
  const a = q('SELECT * FROM agencies WHERE id = ?').get(agencyId);
  if (!a) return;
  for (const [k, v] of Object.entries(replyEffect(a, kind, at))) q(`UPDATE agencies SET ${k} = ? WHERE id = ?`).run(v, agencyId);
}

// ---------- Relève IMAP ----------
let busy = false;
export async function pollInbox(onChange) {
  if (busy || !env.IMAP_HOST || !env.IMAP_USER) return 0;
  busy = true;
  const client = new ImapFlow({
    host: env.IMAP_HOST, port: Number(env.IMAP_PORT || 993), secure: true,
    auth: { user: env.IMAP_USER, pass: env.IMAP_PASS }, logger: false,
  });
  let found = 0;
  try {
    await client.connect();
    const lock = await client.getMailboxLock('INBOX');
    try {
      let last = Number(getSettings().imap_last_uid) || 0;
      if (!last) {   // première relève : on part de maintenant, sans relire l'historique
        last = Math.max(1, (client.mailbox.uidNext || 1) - 1);
      } else {
        for await (const msg of client.fetch(`${last + 1}:*`, { uid: true, source: true }, { uid: true })) {
          if (msg.uid <= last) continue;
          last = msg.uid;
          const mail = await simpleParser(msg.source);
          const headers = Object.fromEntries([...mail.headers].map(([k, v]) => [k, typeof v === 'string' ? v : '1']));
          const r = recordReply({
            from: mail.from?.value?.[0]?.address || '', subject: mail.subject || '', text: mail.text || '',
            headers, inReplyTo: mail.inReplyTo || '', date: (mail.date || new Date()).toISOString(),
          });
          if (r) found++;
        }
      }
      setSetting('imap_last_uid', last);
    } finally { lock.release(); }
    await client.logout();
    setSetting('imap_error', '');
  } catch (e) {
    setSetting('imap_error', String(e.message || e));
    try { client.close(); } catch { /* déjà fermée */ }
  } finally { busy = false; }
  if (found && onChange) onChange();
  return found;
}
