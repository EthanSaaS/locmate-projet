/* Moteur de l'artefact : mêmes routes que le serveur, mais les données vivent dans la base de l'artefact
   (elles suivent l'utilisateur d'un appareil à l'autre et se mettent à jour en direct).
   Envoi assisté : l'outil prépare et suit, l'utilisateur envoie depuis sa messagerie.
   `Core` (lib/core.js) est inséré juste au-dessus par le script de construction. */
window.LM_BACKEND = (function () {
  'use strict';
  const C = Core;
  const COLLS = ['agencies', 'leads', 'messages', 'replies'];
  const mem = { agencies: [], leads: [], messages: [], replies: [], settings: {} };
  const ROW_DEFAULTS = {
    agencies: C.AGENCY_DEFAULTS,
    leads: { email: '', agency_id: null, first_name: '', last_name: '', agency_name: '', tool: '', lots: '', created_at: '', thanked_at: null },
    messages: { agency_id: null, kind: 'seq', step: null, to_email: '', subject: '', body: '', status: 'envoyé', error: null, sent_at: '', opened_at: null, open_count: 0, clicked_at: null, click_count: 0 },
    replies: { agency_id: null, from_email: '', subject: '', body: '', kind: 'a_lire', received_at: '', handled: 0, summary: '', action: '', heat: 0 },
  };
  let db = null, offline = false;

  const listeners = {};
  const on = (type, fn) => { (listeners[type] ||= []).push(fn); };
  const emit = (type, data) => (listeners[type] || []).forEach((fn) => { try { fn(data); } catch (x) { console.error(x); } });
  const now = () => new Date().toISOString();
  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join('');
  const clip = (v, n = 200) => String(v ?? '').trim().slice(0, n);
  const fail = (msg) => { const x = new Error(msg); x.user = true; return x; };

  const settings = () => ({ ...structuredClone(C.DEFAULTS), ...mem.settings });
  const counter = () => ({ leads: mem.leads.length, agencies: mem.agencies.filter((a) => a.source === 'liste').length });
  let changeTimer;
  const changed = () => { clearTimeout(changeTimer); changeTimer = setTimeout(() => { emit('counter', counter()); emit('refresh'); }, 120); };

  // ---------- Chargement : un abonnement par collection, posé une seule fois ----------
  async function getDb() {
    for (let i = 0; i < 30 && !(window.claude && window.claude.use); i++) await new Promise((r) => setTimeout(r, 100));
    if (!(window.claude && window.claude.use)) return null;
    try { return await window.claude.use('db'); } catch { return null; }
  }
  const ready = (async () => {
    db = await getDb();
    if (!db) { offline = true; return; }
    await new Promise((resolve) => {
      let pending = COLLS.length + 1;
      const seen = new Set();
      const first = (key) => { if (!seen.has(key)) { seen.add(key); if (--pending === 0) { clearTimeout(timer); resolve(); } } };
      const timer = setTimeout(() => { offline = seen.size === 0; resolve(); }, 10000);
      const dead = (key) => (err) => { console.error('db', key, err); first(key); emit('error', 'Les données ne se mettent plus à jour. Rechargez la page.'); };
      for (const coll of COLLS) {
        db.collection(coll).limit(1000).onSnapshot((snap) => {
          mem[coll] = snap.docs.map((d) => ({ ...ROW_DEFAULTS[coll], ...d.data(), id: d.id }));
          first(coll); changed();
        }, dead(coll));
      }
      db.doc('meta/settings').onSnapshot((snap) => { mem.settings = snap.exists ? { ...snap.data() } : {}; first('settings'); changed(); }, dead('settings'));
    });
  })();

  // ---------- Écritures : une à la fois par document ----------
  const chains = {};
  function write(path, op) {
    if (!db) return Promise.resolve();
    const run = (chains[path] || Promise.resolve()).then(op);
    chains[path] = run.catch(() => {});
    return run.catch((err) => {
      console.error('db write', path, err);
      throw fail(err && err.code === 'quota_exceeded' ? 'La base de l’artefact est pleine : supprimez des éléments.' : 'Enregistrement impossible pour le moment. Réessayez.');
    });
  }
  function put(coll, row) {
    const i = mem[coll].findIndex((x) => x.id === row.id);
    if (i >= 0) mem[coll][i] = row; else mem[coll].push(row);
    const { id, ...body } = row;
    changed();
    return write(`${coll}/${id}`, () => db.doc(`${coll}/${id}`).set(body));
  }
  function del(coll, id) {
    mem[coll] = mem[coll].filter((x) => x.id !== id);
    changed();
    return write(`${coll}/${id}`, () => db.doc(`${coll}/${id}`).delete());
  }
  function saveSettings(patch) {
    mem.settings = { ...mem.settings, ...patch };
    const body = structuredClone(mem.settings);
    changed();
    return write('meta/settings', () => db.doc('meta/settings').set(body));
  }
  const agency = (id) => mem.agencies.find((a) => a.id === String(id));
  const patchAgency = (id, patch) => { const a = agency(id); return a ? put('agencies', { ...a, ...patch }) : Promise.resolve(); };

  // ---------- Rédaction (envoi assisté : pas de lien de suivi, désinscription par simple réponse) ----------
  const FOOTER = 'Pour ne plus recevoir mes messages, répondez simplement « stop » à cet e-mail.';
  const link = (s) => s.lp_url || '[adresse de la LP à renseigner dans Réglages]';
  const firstSubjectOf = (a, s) => {
    const sent = mem.messages.filter((m) => m.agency_id === a.id && m.kind === 'seq' && m.step === 0).sort((x, y) => (x.sent_at < y.sent_at ? 1 : -1))[0];
    return sent ? sent.subject : C.renderText(C.stepTemplate(s, a, 0), a, s, { link: link(s) }).subject;
  };
  const FOOTER_HTML = '<p style="margin:28px 0 0;font-size:12px;color:#7a869c">Pour ne plus recevoir mes messages, répondez simplement « stop » à cet e-mail.</p>';
  const html = (tpl, a, s) => C.renderHtml(tpl, a, s, { href: s.lp_url, label: link(s), logoSrc: window.LM_LOGO || '', footerHtml: FOOTER_HTML });
  const seqMail = (a, s) => { const tpl = C.stepTemplate(s, a, a.step); return { ...C.renderText(tpl, a, s, { link: link(s), footer: FOOTER, firstSubject: a.step > 0 ? firstSubjectOf(a, s) : '' }), html: html(tpl, a, s) }; };
  const thanksMail = (lead, a, s) => {
    const who = { ...a, first_name: lead.first_name || '', name: lead.agency_name || (a.source === 'liste' ? a.name : '') };
    return { ...C.renderText(s.thanks, who, s, { link: link(s), footer: FOOTER }), html: html(s.thanks, who, s) };
  };

  function todo() {
    const s = settings(), items = [];
    for (const lead of mem.leads.filter((l) => !l.thanked_at).sort((x, y) => (x.created_at < y.created_at ? -1 : 1))) {
      const a = agency(lead.agency_id);
      if (!a || a.unsub_at) continue;
      items.push({ type: 'merci', lead: lead.id, agency: a.id, name: a.name, to: lead.email, ...thanksMail(lead, a, s) });
    }
    let later = 0;
    {   // envoi assisté : pas de « lancement », tout message prêt entre dans les envois du jour
      const due = C.buildQueue(mem.agencies, s), room = Math.max(0, s.daily_cap - C.countToday(mem.messages));
      later = Math.max(0, due.length - room);
      for (const { a } of due.slice(0, room)) items.push({ type: 'seq', agency: a.id, name: a.name, to: a.email, step: a.step, ...seqMail(a, s) });
    }
    const waiting = s.require_review ? mem.agencies.filter((a) => C.isActive(a, s.steps.length) && a.step === 0 && !a.ready).length : 0;
    return { items, later, waiting };
  }

  // ---------- Inscription ----------
  async function saveLead(b) {
    const email = clip(b.email).toLowerCase();
    if (!C.okEmail(email)) throw fail('E-mail invalide.');
    let lead = mem.leads.find((l) => l.email === email), created = false;
    let a = lead ? agency(lead.agency_id) : (b.agency ? agency(b.agency) : null) || C.matchAgency(mem.agencies, email);
    if (!a) {
      a = { ...C.AGENCY_DEFAULTS, id: newId(), name: clip(b.agency_name) || email.split('@')[1], email, source: 'lp', in_sequence: 0, created_at: now() };
      await put('agencies', a);
    }
    const first = clip(b.first, 80), last = clip(b.last, 80), tool = clip(b.tool, 140), lots = clip(b.lots, 40);
    if (!lead) {
      lead = { ...ROW_DEFAULTS.leads, id: newId(), email, agency_id: a.id, created_at: now() };
      created = true;
    }
    lead = { ...lead, first_name: first || lead.first_name, last_name: last || lead.last_name, tool: tool || lead.tool, lots: lots || lead.lots };
    await put('leads', lead);
    await patchAgency(a.id, { signed_at: a.signed_at || now(), callback: created ? 1 : a.callback, first_name: a.first_name || first, last_name: a.last_name || last, tool: tool || a.tool, lots: lots || a.lots });
    return { ok: true, id: lead.id, created };
  }

  const view = (a, s) => {
    const active = C.isActive(a, s.steps.length);
    return { ...a, status: C.statusOf(a, s.steps.length), active, next_at: active ? C.dueAt(a, s.steps) : null };
  };
  const byName = (x, y) => String(x.name).localeCompare(String(y.name), 'fr', { sensitivity: 'base' });
  const desc = (key) => (x, y) => (x[key] < y[key] ? 1 : x[key] > y[key] ? -1 : 0);
  const nameOf = (id) => (agency(id) || {}).name || '';

  // ---------- Routes ----------
  async function api(path, method = 'GET', body = {}) {
    await ready;
    const s = settings();
    let r;

    if (path === '/api/state') return {
      counter: counter(), mode: { real: false, manual: true, missing: [], smtp: false, imap: false }, settings: { ...s, sequence_active: true }, offline,
      counts: { toReview: mem.agencies.filter((a) => C.isActive(a, s.steps.length) && a.step === 0 && !a.ready).length, toSend: todo().items.length },
      sentToday: C.countToday(mem.messages), due: C.buildQueue(mem.agencies, s).length, inWindow: true,
      env: { from: '', publicUrl: '', lpUrl: s.lp_url, imapError: '' }, unread: mem.replies.filter((x) => !x.handled).length,
    };

    if (path === '/api/agencies' && method === 'GET') return [...mem.agencies].sort(byName).map((a) => view(a, s));
    if (path === '/api/agencies' && method === 'POST') {
      if (!clip(body.name)) throw fail('Indiquez le nom de l’agence.');
      const email = clip(body.email).toLowerCase();
      if (email && !C.okEmail(email)) throw fail('E-mail invalide.');
      if (email && mem.agencies.some((a) => a.email === email)) throw fail('Cette adresse est déjà dans la liste.');
      const a = { ...C.AGENCY_DEFAULTS, id: newId(), name: clip(body.name), email: email || null, first_name: clip(body.first_name), last_name: clip(body.last_name), phone: clip(body.phone), created_at: now() };
      await put('agencies', a);
      return { id: a.id };
    }
    if (path === '/api/agencies/import') {
      let added = 0, skipped = 0;
      const known = new Set(mem.agencies.map((a) => a.email).filter(Boolean));
      for (const row of C.parseCsv(String(body.csv || ''))) {
        const a = C.rowToAgency(row);
        if (!a || (a.email && known.has(a.email))) { skipped++; continue; }
        await put('agencies', { ...C.AGENCY_DEFAULTS, ...a, id: newId(), created_at: now() });
        if (a.email) known.add(a.email);
        added++;
      }
      return { added, skipped };
    }
    if (path === '/api/export') return { csv: C.exportCsv([...mem.agencies].sort(byName), s.steps.length) };

    if ((r = /^\/api\/agencies\/([\w-]+)$/.exec(path))) {
      const a = agency(r[1]);
      if (!a) throw fail('Agence introuvable.');
      if (method === 'GET') return {
        agency: view(a, s),
        leads: mem.leads.filter((l) => l.agency_id === a.id).sort((x, y) => (x.created_at < y.created_at ? -1 : 1)),
        messages: mem.messages.filter((m) => m.agency_id === a.id).sort(desc('sent_at')),
        replies: mem.replies.filter((x) => x.agency_id === a.id).sort(desc('received_at')),
      };
      if (method === 'PATCH') {
        const patch = {};
        for (const k of ['name', 'email', 'other_emails', 'first_name', 'last_name', 'phone', 'hook', 'note', 'gestion', 'website']) if (k in body) {
          let v = clip(body[k], k === 'note' || k === 'hook' ? 2000 : 300);
          if (k === 'email') { v = v.toLowerCase(); if (v && !C.okEmail(v)) throw fail('E-mail invalide.'); v = v || null; }
          if (k === 'name' && !v) throw fail('Le nom ne peut pas être vide.');
          if (k === 'gestion' && !['oui', 'nm', 'non', ''].includes(v)) continue;
          patch[k] = v;
        }
        for (const k of ['in_sequence', 'paused', 'callback', 'verify', 'hook_off', 'ready']) if (k in body) patch[k] = body[k] ? 1 : 0;
        if ('template' in body) patch.template = Math.min(2, Math.max(0, parseInt(body.template, 10) || 0));
        if ('custom_subject' in body) patch.custom_subject = clip(body.custom_subject, 200);
        if ('custom_body' in body) patch.custom_body = String(body.custom_body || '').slice(0, 6000).trim();
        if (body.mark === 'desinscrire') patch.unsub_at = a.unsub_at || now();
        if (body.mark === 'reprendre') Object.assign(patch, { replied_at: null, reply_kind: null, unsub_at: null, bounced_at: null, paused: 0 });
        await put('agencies', { ...a, ...patch });
        return { ok: true };
      }
      if (method === 'DELETE') {
        for (const coll of ['messages', 'replies', 'leads']) for (const x of mem[coll].filter((y) => y.agency_id === a.id)) await del(coll, x.id);
        await del('agencies', a.id);
        return { ok: true };
      }
    }

    if (path === '/api/messages') return [...mem.messages].sort(desc('sent_at')).slice(0, 500).map((m) => ({ ...m, agency: nameOf(m.agency_id) }));
    if (path === '/api/queue') return C.buildQueue(mem.agencies, s).slice(0, 50).map((x) => ({ id: x.a.id, name: x.a.name, email: x.a.email, step: x.a.step, due: x.due }));
    if (path === '/api/todo') return todo();

    if (path === '/api/mark-sent') {
      const a = agency(body.agency);
      if (!a) throw fail('Agence introuvable.');
      const base = { ...ROW_DEFAULTS.messages, id: newId(), agency_id: a.id, status: 'envoyé', sent_at: now() };
      if (body.type === 'merci') {
        const lead = mem.leads.find((l) => l.id === body.lead);
        if (!lead) throw fail('Inscription introuvable.');
        const mail = thanksMail(lead, a, s);
        await put('messages', { ...base, kind: 'merci', to_email: lead.email, subject: mail.subject, body: mail.text });
        await put('leads', { ...lead, thanked_at: now() });
      } else {
        if (!C.isActive(a, s.steps.length)) throw fail('Cette agence ne reçoit plus d’e-mail de la séquence.');
        const mail = seqMail(a, s);
        await put('messages', { ...base, kind: 'seq', step: a.step, to_email: a.email, subject: mail.subject, body: mail.text });
        await put('agencies', { ...a, step: a.step + 1, last_sent_at: now() });
      }
      return { ok: true };
    }
    if (path === '/api/unsend') {
      const a = agency(body.agency);
      const sent = mem.messages.filter((m) => a && m.agency_id === a.id && m.kind === 'seq').sort(desc('sent_at'));
      if (!sent.length) throw fail('Aucun envoi à annuler.');
      await del('messages', sent[0].id);
      await put('agencies', { ...a, step: Math.max(0, a.step - 1), last_sent_at: sent[1] ? sent[1].sent_at : null });
      return { ok: true };
    }

    if (path === '/api/leads' && method === 'POST') return saveLead(body);

    if (path === '/api/replies' && method === 'GET') return [...mem.replies].sort(desc('received_at')).slice(0, 500).map((x) => ({ ...x, agency: nameOf(x.agency_id) }));
    if (path === '/api/replies' && method === 'POST') {
      const a = agency(body.agency);
      if (!a) throw fail('Choisissez une agence.');
      const text = clip(body.text, 8000);
      if (!text) throw fail('Collez le texte de la réponse.');
      const kind = C.classify({ text }), at = now(), rid = newId();
      await put('replies', { ...ROW_DEFAULTS.replies, id: rid, agency_id: a.id, from_email: a.email || '', body: C.stripQuoted(text), kind, received_at: at });
      await put('agencies', { ...a, ...C.replyEffect(a, kind, at) });
      return { kind, id: rid };
    }
    if ((r = /^\/api\/replies\/([\w-]+)$/.exec(path)) && method === 'PATCH') {
      const rep = mem.replies.find((x) => x.id === r[1]);
      if (!rep) throw fail('Réponse introuvable.');
      const next = { ...rep };
      if ('handled' in body) next.handled = body.handled ? 1 : 0;
      if (body.ai) Object.assign(next, { summary: clip(body.ai.summary, 300), action: clip(body.ai.action, 300), heat: Math.min(5, Math.max(0, parseInt(body.ai.heat, 10) || 0)) });
      if (['interesse', 'refus', 'a_lire', 'absence', 'desinscription'].includes(body.kind)) {
        next.kind = body.kind;
        const a = agency(rep.agency_id);
        // Reclassement manuel : on recalcule l'effet sur l'agence.
        if (a && body.kind === 'absence') await put('agencies', { ...a, replied_at: null, reply_kind: null });
        else if (a) await put('agencies', { ...a, ...C.replyEffect({ ...a, reply_kind: null }, body.kind, rep.received_at) });
      }
      await put('replies', next);
      return { ok: true };
    }

    if (path === '/api/settings' && method === 'PUT') {
      const num = (v, lo, hi, d) => (Number.isFinite(+v) && v !== '' ? Math.min(hi, Math.max(lo, +v)) : d);
      const patch = {};
      if ('sender_name' in body) patch.sender_name = clip(body.sender_name, 80);
      if ('signature' in body) patch.signature = clip(body.signature, 400);
      if ('lp_url' in body) patch.lp_url = clip(body.lp_url, 300);
      if (['dessous', 'cote', 'aucun'].includes(body.logo_position)) patch.logo_position = body.logo_position;
      if ('require_review' in body) patch.require_review = !!body.require_review;
      if ('daily_cap' in body) patch.daily_cap = Math.round(num(body.daily_cap, 1, 100, 25));
      if (Array.isArray(body.steps) && body.steps.length) {
        patch.steps = body.steps.slice(0, 6).map((x, i) => ({ name: clip(x.name, 40), delay: i === 0 ? 0 : Math.round(num(x.delay, 2, 60, 5)), subject: clip(x.subject, 200), body: String(x.body || '').slice(0, 6000) }));
      }
      if (Array.isArray(body.alt_templates)) patch.alt_templates = body.alt_templates.slice(0, 2).map((x) => ({ name: clip(x.name, 40), subject: clip(x.subject, 200), body: String(x.body || '').slice(0, 6000) }));
      if (body.thanks) patch.thanks = { delay_min: num(body.thanks.delay_min, 0, 120, 3), subject: clip(body.thanks.subject, 200), body: String(body.thanks.body || '').slice(0, 6000) };
      await saveSettings(patch);
      return { ok: true };
    }
    if (path === '/api/sequence') { await saveSettings({ sequence_active: !!body.active }); return { ok: true }; }
    if (path === '/api/preview-agency') {   // premier e-mail d'une agence, avec les choix en cours de saisie
      const a0 = agency(body.agency);
      if (!a0) throw fail('Agence introuvable.');
      const o = body.over || {};
      const a = { ...a0, template: Math.min(2, Math.max(0, parseInt(o.template ?? a0.template, 10) || 0)), hook: String(o.hook ?? a0.hook), hook_off: (o.hook_off ?? a0.hook_off) ? 1 : 0,
        custom_subject: String(o.custom_subject ?? a0.custom_subject), custom_body: String(o.custom_body ?? a0.custom_body).trim() };
      const tpl = C.stepTemplate(s, a, 0), out = C.renderText(tpl, a, s, { link: link(s), footer: FOOTER });
      return { subject: out.subject, text: out.text, html: html(tpl, a, s), to: a.email || '', base: C.firstTemplates(s)[a.template] || s.steps[0] };
    }
    if (path === '/api/preview') {
      const a = agency(body.agency) || [...mem.agencies].sort(byName)[0] || { ...C.AGENCY_DEFAULTS, name: 'Agence Exemple' };
      const first = body.firstSubject ? C.renderText({ subject: body.firstSubject, body: '' }, a, s, { link: link(s) }).subject : '';
      const out = C.renderText({ subject: clip(body.subject, 200), body: String(body.body || '') }, a, s, { link: link(s), footer: FOOTER, firstSubject: first });
      return { subject: out.subject, text: out.text, to: a.email || '', html: html({ body: String(body.body || '') }, a, s) };
    }
    throw fail('Action indisponible dans cette version.');
  }

  return { api, on };
})();
