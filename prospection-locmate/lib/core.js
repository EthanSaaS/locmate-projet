// Règles communes à l'artefact (envoi assisté) et au serveur (envoi automatique).
// Aucune dépendance : ce fichier tourne tel quel dans Node et dans le navigateur.

const DEFAULTS = {
  sender_name: 'Ethan Mekies',
  signature: 'Ethan Mekies\nLocMate',
  daily_cap: 25,
  window_start: '09:00',
  window_end: '17:30',
  gap_min: 4,
  gap_max: 9,
  track_opens: true,
  link_label: 'découvrir LocMate',
  lp_url: '',
  require_review: true,         // n'envoyer qu'aux agences dont le message a été validé
  alt_templates: [],            // mails types 2 et 3 (le mail type 1 est steps[0])
  logo_position: 'dessous',   // dessous · cote · aucun
  sequence_active: false,
  last_error: '',
  imap_last_uid: 0,
  steps: [
    {
      delay: 0,
      subject: 'LocMate, un outil de gestion locative pensé pour Monaco',
      body: `Bonjour {{prenom}},

Depuis quelque temps, on échange avec des professionnels de l’immobilier monégasque et un constat revient souvent : la gestion locative repose encore sur beaucoup de tâches manuelles et des outils qui ne répondent pas toujours aux besoins locaux.

On a donc décidé de développer **LocMate**, un logiciel pensé exclusivement pour les agences de Monaco, avec une ambition simple : vous faire gagner du temps sur la gestion quotidienne pour que vous puissiez vous concentrer davantage sur vos clients et votre activité commerciale.

{{accroche}}

On construit actuellement le produit avec des agences locales et on prépare les premières démonstrations.

Si le sujet vous parle, vous pouvez vous inscrire ici pour être recontacté prochainement et découvrir LocMate lors d’une démonstration :

{{lien}}

Ce sera aussi l’occasion d’échanger sur vos outils actuels et de voir concrètement comment LocMate pourrait vous aider.

Bien à vous,

{{signature}}`,
    },
    {
      delay: 5,
      subject: '',
      body: `Bonjour {{prenom}},

On se permet de revenir vers vous au sujet de LocMate, le logiciel de gestion locative qu’on développe pour les agences de Monaco.

Une question simple, si vous avez une minute : dans votre gestion quotidienne, quelle tâche manuelle vous prend le plus de temps aujourd’hui ?

Une ligne de réponse suffit. Elle nous aide à construire l’outil au plus près de votre quotidien.

Et si vous préférez simplement être recontacté pour une démonstration, l’inscription est ici :

{{lien}}

Bien à vous,

{{signature}}`,
    },
    {
      delay: 9,
      subject: '',
      body: `Bonjour {{prenom}},

Dernier message de notre part, on ne veut pas encombrer votre boîte.

Si les tâches manuelles prennent trop de place dans votre gestion locative, c’est exactement ce que LocMate cherche à alléger. Vous pouvez vous inscrire ici pour être recontacté et découvrir LocMate lors d’une démonstration :

{{lien}}

Sinon, aucune relance ne suivra. On vous souhaite une excellente continuation.

Bien à vous,

{{signature}}`,
    },
  ],
  thanks: {
    delay_min: 3,
    subject: 'Bienvenue parmi les premières agences LocMate',
    body: `Bonjour {{prenom}},

Merci, c’est noté : {{agence}} fait désormais partie des premières agences de la Principauté à suivre LocMate.

Nous construisons un outil de gestion locative pensé pour Monaco, avec les agences de la place. Votre inscription compte vraiment : chaque agence qui nous rejoint nous aide à construire le bon outil, et pas un logiciel de plus.

La suite sera simple. Peu d’e-mails, et seulement quand il y a du concret : l’ouverture aux premières agences, les nouvelles fonctionnalités, la date de sortie.

Envie de découvrir LocMate parmi les premiers ? Réservez votre démonstration de 30 minutes quand vous le souhaitez : {{lien_demo}}

Et si vous avez deux minutes, répondez à ce message en me disant ce qui vous fait perdre le plus de temps dans votre gestion locative. Je lis tout, et je réponds.

À très vite,
{{signature}}

Made for Real Estate. Built for the field.`,
  },
};

const AGENCY_DEFAULTS = {
  name: '', email: null, other_emails: '', first_name: '', last_name: '', phone: '', hook: '', note: '', source: 'liste',
  verify: 0, in_sequence: 1, paused: 0, callback: 0, step: 0, last_sent_at: null, opened_at: null, clicked_at: null,
  replied_at: null, reply_kind: null, signed_at: null, unsub_at: null, bounced_at: null, tool: '', lots: '',
  ready: 0, template: 0, hook_off: 0, custom_subject: '', custom_body: '',   // premier e-mail : mail type choisi, personnalisation coupée, réécriture pour cette agence
  gestion: '', website: '',   // gestion locative : 'oui' · 'nm' (pas vue sur le site) · 'non' · '' (à vérifier)
  created_at: '2026-11-13T08:00:00.000Z',
};

const okEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

// ---------- CSV (séparateur ; ou ,) ----------
function parseCsv(text) {
  const src = String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const first = src.split('\n')[0] || '';
  const sep = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ';' : ',';
  // Lecture caractère par caractère : une cellule entre guillemets peut contenir des retours à la ligne.
  const rows = []; let row = [], cur = '', quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) { if (c === '"' && src[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') quoted = false; else cur += c; }
    else if (c === '"') quoted = true;
    else if (c === sep) { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const lines = rows.map((r) => r.map((v) => v.trim())).filter((r) => r.some(Boolean));
  if (!lines.length) return [];
  const head = lines[0].map((h) => h.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '_'));
  return lines.slice(1).map((l) => Object.fromEntries(l.map((v, i) => [head[i] || 'col' + i, v])));
}
// Ligne de CSV -> agence (null si la ligne n'a pas de nom).
function rowToAgency(r) {
  const name = r.agence || r.nom_agence || r.name || '';
  if (!name) return null;
  return {
    name, email: (r.email || r.e_mail || '').toLowerCase() || null, other_emails: (r.autres_emails || '').toLowerCase(),
    first_name: r.prenom || '', last_name: r.nom || '', phone: r.telephone || '', hook: r.accroche || '', verify: /^oui$/i.test(r.a_verifier || '') ? 1 : 0,
    gestion: /^(oui|non|nm)$/i.test(r.gestion_locative || '') ? r.gestion_locative.toLowerCase() : '', website: r.site || '', note: r.note || '',
  };
}
function exportCsv(agencies, stepCount) {
  const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = agencies.map((a) => [a.name, a.first_name, a.last_name, a.email, a.other_emails, a.phone, a.gestion, a.website, statusOf(a, stepCount).label,
    a.step, a.last_sent_at, a.signed_at, a.tool, a.lots, a.callback ? 'oui' : '', a.note].map(cell).join(';'));
  return 'agence;prenom;nom;email;autres_emails;telephone;gestion_locative;site;statut;emails_envoyes;dernier_envoi;inscrite_le;logiciel;lots;a_rappeler;note\n' + rows.join('\n');
}

// ---------- Statut d'une agence ----------
const REPLY_LABEL = { interesse: 'A répondu · intéressée', refus: 'A répondu · pas intéressée', a_lire: 'A répondu · à lire' };
function statusOf(a, stepCount) {
  if (a.unsub_at) return { key: 'desinscrite', label: 'Désinscrite', tone: 'mute' };
  if (a.bounced_at) return { key: 'invalide', label: 'Adresse invalide', tone: 'bad' };
  if (a.signed_at) return { key: 'inscrite', label: 'Inscrite sur la LP', tone: 'good' };
  if (a.replied_at) return { key: 'repondu', label: REPLY_LABEL[a.reply_kind] || 'A répondu', tone: a.reply_kind === 'refus' ? 'mute' : 'good' };
  if (a.clicked_at) return { key: 'clique', label: 'A cliqué', tone: 'warm' };
  if (a.opened_at) return { key: 'ouvert', label: 'A ouvert', tone: 'warm' };
  if (a.step > 0) return { key: 'contactee', label: a.step >= stepCount ? 'Contactée · séquence terminée' : 'Contactée', tone: 'info' };
  return { key: 'a_contacter', label: 'À contacter', tone: 'idle' };
}
// Une agence reçoit-elle encore des e-mails de la séquence ?
function isActive(a, stepCount) {
  return !!(a.in_sequence && a.email && !a.paused && !a.unsub_at && !a.bounced_at && !a.signed_at && !a.replied_at && a.step < stepCount);
}

// ---------- Rattacher une adresse à une agence ----------
const SHARED_DOMAINS = new Set(['monaco.mc', 'libello.com', 'monte-carlo.mc', 'gmail.com', 'hotmail.com', 'hotmail.fr', 'outlook.com', 'outlook.fr',
  'yahoo.com', 'yahoo.fr', 'icloud.com', 'me.com', 'orange.fr', 'wanadoo.fr', 'free.fr', 'live.fr', 'live.com', 'coldwellbanker.fr']);
function matchAgency(all, email) {
  email = String(email || '').toLowerCase().trim();
  if (!email.includes('@')) return null;
  const list = (a) => [a.email, ...String(a.other_emails || '').split(',')].map((x) => (x || '').trim()).filter(Boolean);
  const exact = all.find((a) => list(a).includes(email));
  if (exact) return exact;
  const domain = email.split('@')[1];
  if (SHARED_DOMAINS.has(domain)) return null;
  return all.find((a) => list(a).some((x) => x.split('@')[1] === domain)) || null;
}

// ---------- Rédaction ----------
function fillTemplate(s, agency, settings, link) {
  const vars = {
    prenom: agency.first_name || '', agence: agency.name || 'votre agence', accroche: agency.hook_off ? '' : (agency.hook || ''),
    signature: settings.signature || settings.sender_name || '',
    lien_demo: settings.demo_link || '',
  };
  vars.personnalisation_agence = vars.accroche;   // autre nom du même emplacement
  return String(s || '')
    .replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (k === 'lien' ? link : k in vars ? vars[k] : m))
    .replace(/^(Bonjour|Bonsoir|Cher|Chère) ?,/m, '$1,')   // prénom inconnu : « Bonjour, »
    .replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
}
// Les mails types du premier contact (trois au plus) et celui qui s'applique à une agence.
function firstTemplates(s) { return [s.steps[0], ...(s.alt_templates || [])].slice(0, 3); }
function templateName(s, i) { const t = firstTemplates(s)[i]; return (t && t.name) || 'Mail type ' + (i + 1); }
function stepTemplate(s, a, i) {
  if (i !== 0) return s.steps[i];
  const list = firstTemplates(s), base = list[a.template] || list[0];
  return a.custom_body ? { subject: a.custom_subject || base.subject, body: a.custom_body } : base;
}
// opts : link (adresse de la LP), footer (ligne de désinscription), firstSubject (objet du premier e-mail, pour les relances sans objet)
function renderText(tpl, agency, settings, opts = {}) {
  const plain = (v) => v.replace(/\*\*(.+?)\*\*/g, '$1');   // **gras** : sans astérisques dans la version texte
  let subject = plain(fillTemplate(tpl.subject, agency, settings, opts.link || ''));
  if (!subject && opts.firstSubject) subject = 'Re: ' + opts.firstSubject;   // relance dans le même fil
  const text = plain(fillTemplate(tpl.body, agency, settings, opts.link || '')) + (opts.footer ? `\n\n--\n${opts.footer}` : '');
  return { subject, text };
}

// Version mise en forme : même texte, lien cliquable, logo près de la signature.
// opts : href + label (lien vers la LP), logoSrc (image du logo), footerHtml, pixelSrc
const escHtml = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function renderHtml(tpl, agency, settings, opts = {}) {
  const LNK = '\u0001', SIG = '\u0002';
  const P = '<p style="margin:0 0 16px">';
  const sig = escHtml(settings.signature || settings.sender_name || '').replace(/\n/g, '<br>');
  const pos = opts.logoSrc ? (settings.logo_position || 'dessous') : 'aucun';
  const img = `<img src="${opts.logoSrc}" alt="LocMate" height="28" style="border:0;height:28px;width:auto;display:block">`;
  const block = pos === 'cote'
    ? `</p><table cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 16px"><tr><td style="padding:0 12px 0 0;vertical-align:middle">${img}</td><td style="padding:0 0 0 12px;vertical-align:middle;border-left:1px solid #dfe5ef;font-size:15px;line-height:1.45">${sig}</td></tr></table>${P}`
    : pos === 'dessous' ? `${sig}</p><p style="margin:-6px 0 16px">${img}</p>${P}` : sig;
  let body = escHtml(fillTemplate(tpl.body, agency, { ...settings, signature: SIG }, LNK));
  const link = opts.href ? `<a href="${escHtml(opts.href)}" style="color:#0b3fd0">${escHtml(opts.label || opts.href)}</a>` : escHtml(opts.label || '');
  body = body.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').split(/\n{2,}/).map((p) => P + p.replace(/\n/g, '<br>') + '</p>').join('');
  let used = false;
  body = body.split(LNK).join(link).split(SIG).map((part, i) => (i === 0 ? part : (used ? sig : (used = true, block)) + part)).join('')
    .replace(/(<br>\s*)+<\/p>/g, '</p>').replace(/<p style="[^"]*">\s*<\/p>/g, '');
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#0a1430;max-width:600px">${body}${opts.footerHtml || ''}${opts.pixelSrc ? `<img src="${opts.pixelSrc}" width="1" height="1" alt="" style="display:block;border:0">` : ''}</div>`;
}

// ---------- Analyse d'une réponse ----------
// Retire le message d'origine cité sous la réponse.
function stripQuoted(text) {
  const lines = String(text || '').split(/\r?\n/);
  const cut = lines.findIndex((l) => /^(Le .{5,80} a écrit|On .{5,80} wrote|-{2,} ?(Message d'origine|Original Message|Message transféré)|De ?: .+@|From: .+@|_{10,})/i.test(l.trim()));
  return (cut >= 0 ? lines.slice(0, cut) : lines).filter((l) => !l.trim().startsWith('>')).join('\n').trim();
}
// Classement par règles simples. Dans le doute : « à lire », jamais une conclusion inventée.
// absence · desinscription · refus · interesse · a_lire
function classify({ subject = '', text = '', headers = {} }) {
  const subj = subject.toLowerCase();
  const body = stripQuoted(text).toLowerCase();
  const auto = String(headers['auto-submitted'] || '').toLowerCase();
  if ((auto && auto !== 'no') || headers['x-autoreply'] || headers['x-autorespond'] ||
      /r[ée]ponse automatique|absen(t|ce) du bureau|out of office|automatic reply|auto[- ]?reply|en cong[ée]s?|de retour le/.test(subj + ' ' + body.slice(0, 300))) return 'absence';
  if (/d[ée]sinscri|d[ée]sabonn|unsubscribe|ne plus (me |nous )?(recevoir|contacter|[ée]crire|solliciter)|retirer? de (votre|vos) (liste|fichier|base)|supprim\w+ (mon|notre|mes|nos) (adresse|coordonn|donn)|^\s*stop\b/m.test(body)) return 'desinscription';
  if (/pas int[ée]ress|ne sommes pas int|ne suis pas int|not interested|sans suite|ne souhait\w+ pas|pas besoin|d[ée]j[àa] [ée]quip|aucun int[ée]r[êe]t|non merci/.test(body)) return 'refus';
  if (/int[ée]ress|volontiers|avec plaisir|rendez-vous|\brdv\b|d[ée]mo|pr[ée]sentation|rappel(ez|er)|appel(ez|er)|disponib|[ée]changer|en savoir plus|tenez[- ](moi|nous) (au courant|inform)|pouvez-vous|quand (sort|sera)|tarif|prix/.test(body)) return 'interesse';
  return 'a_lire';
}
const isBounce = (from, subject) => /mailer-daemon|postmaster/i.test(from) || /undeliver|delivery status notification|non remis|[ée]chec de (la )?(remise|distribution)|returned mail|delivery (has )?failed/i.test(subject);

// Effet d'une réponse classée sur l'agence : champs à modifier (objet vide pour une absence, la relance partira à sa date).
function replyEffect(agency, kind, at) {
  if (kind === 'absence') return {};
  if (kind === 'desinscription') return { unsub_at: agency.unsub_at || at, replied_at: agency.replied_at || at, reply_kind: 'refus' };
  return { replied_at: agency.replied_at || at, reply_kind: kind, callback: kind === 'interesse' ? 1 : agency.callback };
}

// ---------- Cadence ----------
const TZ = 'Europe/Monaco';
function localParts(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', year: 'numeric', month: '2-digit', day: '2-digit', hourCycle: 'h23' })
    .formatToParts(d).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}`, weekend: p.weekday === 'Sat' || p.weekday === 'Sun' };
}
function inWindow(s, d = new Date()) {
  const p = localParts(d);
  return !p.weekend && p.hm >= s.window_start && p.hm < s.window_end;
}
// E-mails de séquence déjà partis aujourd'hui (heure de Monaco).
function countToday(messages) {
  const today = localParts().day;
  return messages.filter((m) => m.kind === 'seq' && m.status !== 'erreur' && localParts(new Date(m.sent_at)).day === today).length;
}
// Date à laquelle la prochaine étape d'une agence devient envoyable.
function dueAt(a, steps) {
  if (a.step === 0 || !a.last_sent_at) return a.created_at;
  return new Date(new Date(a.last_sent_at).getTime() + ((steps[a.step] && steps[a.step].delay) || 0) * 86400e3).toISOString();
}
// Agences dont un e-mail est dû, relances d'abord puis premiers contacts.
function buildQueue(agencies, settings, nowIso = new Date().toISOString()) {
  return agencies
    .filter((a) => isActive(a, settings.steps.length) && (a.step > 0 || a.ready || !settings.require_review))
    .map((a) => ({ a, due: dueAt(a, settings.steps) }))
    .filter((x) => x.due <= nowIso)
    .sort((x, y) => (y.a.step - x.a.step) || (x.due < y.due ? -1 : x.due > y.due ? 1 : String(x.a.name).localeCompare(String(y.a.name))));
}

export { DEFAULTS, AGENCY_DEFAULTS, okEmail, parseCsv, rowToAgency, exportCsv, statusOf, isActive, matchAgency, fillTemplate, firstTemplates, templateName, stepTemplate, renderText, renderHtml, escHtml,
  stripQuoted, classify, isBounce, replyEffect, localParts, inWindow, countToday, dueAt, buildQueue };
