// Rédaction, envoi et cadence des e-mails (séquence, remerciement, essai).
import nodemailer from 'nodemailer';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { q, now, newToken, getSettings, setSetting, ROOT, renderText, renderHtml, stepTemplate, inWindow, countToday, dueAt, buildQueue } from './db.js';
export { inWindow, dueAt };

const env = process.env;
export const PUBLIC_URL = (env.PUBLIC_URL || `http://localhost:${env.PORT || 4600}`).replace(/\/+$/, '');
export const LP_URL = env.LP_URL || 'http://localhost:4601/';
const isLocal = (u) => /\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/.test(u);

// Mode réel seulement si l'envoi est configuré ET si l'outil est joignable depuis Internet
// (sinon les liens de suivi et de désinscription ne mèneraient nulle part).
export function mode() {
  const missing = [];
  if (!env.SMTP_HOST || !env.FROM_EMAIL) missing.push('boîte d’envoi (SMTP) non configurée');
  if (isLocal(PUBLIC_URL)) missing.push('outil non hébergé en ligne (PUBLIC_URL)');
  if (isLocal(LP_URL)) missing.push('LP non hébergée en ligne (LP_URL)');
  return { real: missing.length === 0, missing, smtp: !!(env.SMTP_HOST && env.FROM_EMAIL), imap: !!(env.IMAP_HOST && env.IMAP_USER) };
}

let transport;
function getTransport() {
  if (!transport) {
    const port = Number(env.SMTP_PORT || 465);
    transport = nodemailer.createTransport({
      host: env.SMTP_HOST, port, secure: port === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
  }
  return transport;
}

// ---------- Rendu d'un modèle ----------
const lpLink = (agency) => LP_URL + (LP_URL.includes('?') ? '&' : '?') + 'c=' + agency.token;

const LOGO = join(ROOT, 'public', 'logo-signature.png');
export function render(tpl, agency, settings, msgToken, firstSubject) {
  const unsubUrl = `${PUBLIC_URL}/u/${agency.token}`;
  const { subject, text } = renderText(tpl, agency, settings, { link: lpLink(agency), firstSubject, footer: `Pour ne plus recevoir mes messages : ${unsubUrl}` });
  const withLogo = settings.logo_position !== 'aucun' && existsSync(LOGO);
  const html = renderHtml(tpl, agency, settings, {
    href: msgToken ? `${PUBLIC_URL}/c/${msgToken}` : lpLink(agency), label: settings.link_label || 'découvrir LocMate',
    logoSrc: withLogo ? 'cid:logo-locmate' : '',
    footerHtml: `<p style="margin:28px 0 0;font-size:12px;color:#7a869c">Pour ne plus recevoir mes messages : <a href="${unsubUrl}" style="color:#7a869c">se désinscrire</a>.</p>`,
    pixelSrc: settings.track_opens && msgToken ? `${PUBLIC_URL}/o/${msgToken}.gif` : '',
  });
  return { subject, text, html, unsubUrl, attachments: withLogo ? [{ filename: 'locmate.png', path: LOGO, cid: 'logo-locmate' }] : [] };
}

// ---------- Envoi d'un message ----------
// kind : 'seq' (séquence), 'merci' (après inscription LP), 'test' (essai vers soi-même)
export async function deliver({ agency, kind, step = null, tpl, to, forceReal = false, extra = {} }) {
  const s = { ...getSettings(), ...extra };
  const token = newToken();
  const first = kind === 'seq' && step > 0
    ? q(`SELECT subject, message_id FROM messages WHERE agency_id = ? AND kind = 'seq' AND step = 0 ORDER BY id DESC LIMIT 1`).get(agency.id)
    : null;
  const mail = render(tpl, agency, s, kind === 'test' ? null : token, first?.subject);
  const domain = (env.FROM_EMAIL || 'locmate.local').split('@').pop();
  const messageId = `<${token}@${domain}>`;
  const real = forceReal || mode().real;
  let status = 'simulé', error = null;

  if (real) {
    try {
      await getTransport().sendMail({
        from: { name: s.sender_name, address: env.FROM_EMAIL },
        to, subject: mail.subject, text: mail.text, html: mail.html, attachments: mail.attachments, messageId,
        replyTo: env.REPLY_TO || undefined,
        inReplyTo: first?.message_id || undefined, references: first?.message_id || undefined,
        headers: kind === 'test' ? {} : { 'List-Unsubscribe': `<${mail.unsubUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      });
      status = 'envoyé';
    } catch (e) {
      status = 'erreur'; error = String(e.message || e);
      // Adresse refusée par le serveur destinataire : on arrête pour cette agence. Sinon c'est notre boîte : on stoppe la séquence.
      const rejected = e.code === 'EENVELOPE' && kind !== 'test';
      if (rejected && agency.id) q('UPDATE agencies SET bounced_at = ? WHERE id = ?').run(now(), agency.id);
      else if (kind === 'seq') { setSetting('sequence_active', false); setSetting('last_error', `Séquence arrêtée : ${error}`); }
    }
  }
  q(`INSERT INTO messages(token, agency_id, kind, step, to_email, subject, body, message_id, status, error, sent_at)
     VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(token, agency.id || null, kind, step, to, mail.subject, mail.text, messageId, status, error, now());
  return { status, error };
}

// ---------- Cadence ----------
export const sentToday = () => countToday(q(`SELECT kind, status, sent_at FROM messages WHERE kind = 'seq' AND sent_at >= ?`).all(new Date(Date.now() - 36 * 3600e3).toISOString()));
export const queue = (s = getSettings()) => buildQueue(q('SELECT * FROM agencies').all(), s);

let nextAllowed = 0;
export async function sendNext({ force = false } = {}) {
  const s = getSettings();
  if (!force) {
    if (!s.sequence_active) return { sent: false, why: 'Séquence en pause.' };
    if (!inWindow(s)) return { sent: false, why: 'Hors des heures d’envoi.' };
    if (Date.now() < nextAllowed) return { sent: false, why: 'Pause entre deux envois.' };
  }
  if (sentToday() >= s.daily_cap) return { sent: false, why: `Plafond du jour atteint (${s.daily_cap}).` };
  const next = queue(s)[0];
  if (!next) return { sent: false, why: 'Aucun e-mail à envoyer pour le moment.' };
  const { a } = next;
  const r = await deliver({ agency: a, kind: 'seq', step: a.step, tpl: stepTemplate(s, a, a.step), to: a.email });
  if (r.status !== 'erreur') q('UPDATE agencies SET step = step + 1, last_sent_at = ? WHERE id = ?').run(now(), a.id);
  const gap = s.gap_min + Math.random() * Math.max(0, s.gap_max - s.gap_min);
  nextAllowed = Date.now() + gap * 60e3;
  return { sent: r.status !== 'erreur', status: r.status, error: r.error, agency: a.name };
}

// Délai minimum avant le remerciement : le temps de réserver une démo juste après l'inscription.
// Une démo réservée pendant ce délai remplace le remerciement par la confirmation du rendez-vous.
export const THANKS_GRACE_MIN = 20;
export const thanksDue = (lead, at = Date.now()) => !lead.thanked_at && !!lead.thanks_due_at && Date.parse(lead.thanks_due_at) <= at
  && Date.parse(lead.created_at) + THANKS_GRACE_MIN * 60e3 <= at;
export const hasBooking = (lead) => !!q('SELECT 1 FROM bookings WHERE lead_id = ? LIMIT 1').get(lead.id);

// Remerciements dus (inscriptions LP) : envoyés à toute heure, hors plafond de prospection.
// demoLink(agency) : lien vers la page de réservation, glissé dans le remerciement ({{lien_demo}}).
export async function sendThanks(demoLink = () => '') {
  const s = getSettings();
  // Inscriptions d'avant le branchement de la boîte : retenues (l'équipe décide dans l'espace Démos), sauf envoi demandé (thanks_release)
  const from = s.auto_mail_from || '';
  const due = q('SELECT * FROM leads WHERE thanked_at IS NULL AND thanks_due_at IS NOT NULL AND (created_at >= ? OR thanks_release = 1)').all(from).filter((l) => thanksDue(l));
  for (const lead of due) {
    const agency = q('SELECT * FROM agencies WHERE id = ?').get(lead.agency_id);
    q('UPDATE leads SET thanked_at = ? WHERE id = ?').run(now(), lead.id);
    if (!agency || agency.unsub_at || hasBooking(lead)) continue;
    const who = { ...agency, first_name: lead.first_name || '', name: lead.agency_name || (agency.source === 'liste' ? agency.name : '') };
    await deliver({ agency: who, kind: 'merci', tpl: s.thanks, to: lead.email, extra: { demo_link: demoLink(agency) } });
  }
  return due.length;
}

// E-mail transactionnel (démos) : sans suivi ni lien de désinscription, avec invitation calendrier éventuelle.
export async function sendRaw({ to, subject, text, html, icalEvent, attachments }) {
  const s = getSettings();
  await getTransport().sendMail({
    from: { name: s.sender_name, address: env.FROM_EMAIL }, to, subject, text, html,
    replyTo: env.REPLY_TO || undefined, icalEvent, attachments,
  });
}

export async function sendTest(tpl, agency) {
  if (!mode().smtp) return { status: 'erreur', error: 'Boîte d’envoi non configurée (voir le fichier .env).' };
  return deliver({ agency: { ...agency, id: null, token: 'essai' }, kind: 'test', tpl, to: env.FROM_EMAIL, forceReal: true });
}
