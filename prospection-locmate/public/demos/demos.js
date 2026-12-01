// Espace interne des démos : rendez-vous, disponibilités, page de réservation. Écrit pour être compris sans explication.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const e = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const main = $('#main'), drawerWrap = $('#drawer-wrap'), drawer = $('#drawer');
  const TZ = 'Europe/Monaco';
  let D = null, filter = 'toutes', draft = null, dirty = false, previewTimer = 0, preview = null;

  async function api(path, method = 'GET', body) {
    const r = await fetch(path, { method, headers: method === 'GET' ? {} : { 'Content-Type': 'application/json', 'X-LM': '1' }, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 401) { location.href = (window.LM_BASE || '') + '/login'; throw new Error('Connexion requise.'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Erreur ' + r.status);
    return j;
  }
  let toastTimer = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3400); }
  const guard = (fn) => async (...a) => { try { await fn(...a); } catch (err) { toast(err.message || 'Erreur.'); } };
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch { window.prompt('Copiez ce texte :', text); }
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const fmt = (o) => new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, ...o });
  const short = (iso) => fmt({ day: 'numeric', month: 'short' }).format(new Date(iso));
  const dayName = (iso) => cap(fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso)).replace(/ 1 /, ' 1er '));
  const hour = (iso) => fmt({ hour: '2-digit', minute: '2-digit' }).format(new Date(iso)).replace(':', 'h');
  const today = () => cap(fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()));
  const dayFr = (d) => cap(new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d + 'T12:00:00Z')).replace(/ 1 /, ' 1er '));
  const pendingMails = () => D.rows.filter((r) => r.booking && r.booking.mail_pending).length;

  // Statut en mots simples
  function statusOf(r) {
    const b = r.booking;
    if (!b || r.status === 'inscrit') return ['Inscrite, sans démo', ''];
    if (r.status === 'annule') return ['Démo annulée', 'red'];
    if (r.status === 'absent') return ['Absente à la démo', 'red'];
    if (r.status === 'realise') return ['Démo faite', 'green'];
    if (b.past) return ['Démo passée, à confirmer', 'orange'];
    return [r.status === 'reporte' ? 'Démo prévue (reportée)' : 'Démo prévue', 'blue'];
  }
  const statusHtml = (r) => { const [l, t] = statusOf(r); return `<span class="st"><span class="dot ${t}"></span>${l}</span>`; };

  async function load() { D = await api('/api/demos'); sideFoot(); }
  function sideFoot() {
    $('#side-foot').innerHTML = D.settings.people.map((p) => `<div class="person"><img src="${e(p.url)}" alt=""><div><b>${e(p.name)}</b><br><span>${e(p.role)}</span></div></div>`).join('')
      + `<div class="who">Connecté : <b>${e(D.user || '—')}</b> · <a href="${window.LM_BASE || ''}/logout">Se déconnecter</a></div>`;
  }

  function route() {
    const tab = (location.hash || '#rendez-vous').slice(1);
    $$('#nav a[data-tab]').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
    closeDrawer();
    if (tab === 'disponibilites') return viewDispo();
    if (tab === 'page') return viewPage();
    return viewRdv();
  }
  window.addEventListener('hashchange', () => {
    if (dirty && !confirm('Vos modifications ne sont pas enregistrées. Quitter quand même ?')) return;
    dirty = false; draft = null; route();
  });
  window.addEventListener('beforeunload', (ev) => { if (dirty) { ev.preventDefault(); ev.returnValue = ''; } });

  /* =================== 1. Rendez-vous =================== */
  const FILTERS = [
    ['toutes', 'Toutes', () => true],
    ['avec', 'Avec une démo', (r) => ['reserve', 'reporte', 'realise'].includes(r.status)],
    ['sans', 'Sans démo', (r) => r.status === 'inscrit'],
    ['annulees', 'Annulées ou absentes', (r) => r.status === 'annule' || r.status === 'absent'],
  ];
  function viewRdv() {
    const s = D.stats, f = FILTERS.find((x) => x[0] === filter) || FILTERS[0];
    const upcoming = D.rows.filter((r) => (r.status === 'reserve' || r.status === 'reporte') && !r.booking.past).sort((a, b) => (a.booking.start < b.booking.start ? -1 : 1));
    const toCheck = D.rows.filter((r) => (r.status === 'reserve' || r.status === 'reporte') && r.booking.past);
    const rows = D.rows.filter(f[2]), mails = pendingMails();
    main.innerHTML = `
      <div class="head"><div><h1>Rendez-vous</h1><p>${e(today())} · qui s’est inscrit et qui a réservé une démo.</p></div>
        <div class="tools"><button class="btn" id="copy-link"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>Copier le lien de réservation</button></div></div>

      ${D.manual && mails ? `<div class="notice"><span class="dot orange"></span><span><b>${mails} e-mail${mails > 1 ? 's' : ''} à envoyer aux agences.</b> Votre adresse e-mail n’est pas encore branchée à l’outil : les confirmations ne partent pas toutes seules. Elles sont prêtes, il suffit de les copier dans votre messagerie.</span><a class="btn sm" href="${window.LM_BASE || ''}/#envois">Ouvrir les e-mails à envoyer</a></div>` : ''}

      ${D.held && D.held.length ? `<section class="card pad held">
        <h2>E-mails en attente d’avant le branchement de votre adresse</h2>
        <p class="sub">Par sécurité, ils ne sont pas partis tout seuls : vous les avez peut-être déjà envoyés à la main. Pour chacun, choisissez.</p>
        <div class="list">${D.held.map((h) => `<div class="item">
          <div class="when"><b>${e(h.label)}</b><span>préparé le ${e(short(h.at))}</span></div>
          <div class="who"><b>${e(h.name)}</b><span>${e(h.to)}</span></div>
          <div class="tools"><button class="btn sm" data-held="send" data-t="${h.type}" data-i="${h.id}">Envoyer maintenant</button><button class="btn sm" data-held="done" data-t="${h.type}" data-i="${h.id}">Je l’ai déjà envoyé</button></div></div>`).join('')}</div>
      </section>` : ''}

      <section class="live" id="live">
        <div class="stars" id="stars"></div><div class="clouds" id="clouds"></div>
        <div class="live-top"><span class="onair">En direct</span><button type="button" id="full">Plein écran</button></div>
        <div class="live-body"><div class="odo" id="odo" role="img"></div><h2 id="live-label"></h2><p class="of" id="live-of"></p></div>
      </section>

      ${toCheck.length ? `<section class="card pad">
        <h2>À confirmer</h2><p class="sub">Ces démos sont passées. Ont-elles eu lieu ?</p>
        <div class="list">${toCheck.map((r) => `<div class="item">
          <div class="when"><b>${e(dayName(r.booking.start))}</b><span>${e(hour(r.booking.start))}</span></div>
          <div class="who"><b>${e(r.agency)}</b><span>${e(r.name)}</span></div>
          <div class="tools"><button class="btn sm" data-st="realise" data-b="${r.booking.id}">Oui, faite</button><button class="btn sm" data-st="absent" data-b="${r.booking.id}">Non, absente</button></div></div>`).join('')}</div>
      </section>` : ''}

      <section class="card pad">
        <h2>Prochaines démos</h2>
        ${upcoming.length ? `<div class="list">${upcoming.map((r) => `<div class="item click" data-id="${r.lead_id}">
          <div class="when"><b>${e(dayName(r.booking.start))}</b><span>${e(hour(r.booking.start))} – ${e(hour(r.booking.end))}</span></div>
          <div class="who"><b>${e(r.agency)}</b><span>${e([r.name, r.phone, r.booking.seats > 1 ? r.booking.seats + ' participants' : ''].filter(Boolean).join(' · '))}</span></div>
          <div class="tools">${r.booking.mail_pending && D.manual ? '<span class="tag">E-mail à envoyer</span>' : ''}<button class="btn sm" data-open="${r.lead_id}">Voir</button></div></div>`).join('')}</div>`
          : '<p class="sub" style="margin-top:8px">Aucune démo prévue pour l’instant. Partagez le lien de réservation dans vos e-mails.</p>'}
      </section>

      <section class="card">
        <div class="card-head"><h2>Toutes les agences inscrites</h2>
          <div class="seg">${FILTERS.map(([k, label, fn]) => `<button data-f="${k}" class="${k === f[0] ? 'on' : ''}">${label} <b>${D.rows.filter(fn).length}</b></button>`).join('')}</div></div>
        <div class="scroll"><table>
          <thead><tr><th>Agence</th><th>Inscrite le</th><th>Démo</th><th>Où en est-elle</th><th class="r"></th></tr></thead>
          <tbody>${rows.map((r) => `<tr class="click" data-id="${r.lead_id}">
            <td><b>${e(r.agency || '—')}</b><span class="sub">${e([r.name, r.email].filter(Boolean).join(' · '))}</span></td>
            <td class="num">${short(r.created_at)}</td>
            <td class="num">${r.booking && r.status !== 'annule' ? e(dayName(r.booking.start)) + '<span class="sub">' + e(hour(r.booking.start)) + '</span>' : '—'}</td>
            <td>${statusHtml(r)}</td>
            <td class="r">${r.status === 'inscrit' || r.status === 'annule' || r.status === 'absent' ? `<button class="btn sm" data-link="${r.lead_id}" title="Copie un lien de réservation déjà rempli pour cette agence, à lui envoyer">Copier son lien</button>` : `<button class="btn sm" data-open="${r.lead_id}">Voir</button>`}</td></tr>`).join('')
            || `<tr><td colspan="5" class="empty">${D.rows.length ? 'Aucune agence ici.' : 'Aucune inscription pour le moment.'}</td></tr>`}</tbody>
        </table></div>
      </section>`;
    mountCounter();
    $('#copy-link').onclick = () => copy(D.links.demo, 'Lien copié : collez-le dans vos e-mails.');
    $$('.seg button').forEach((b) => { b.onclick = () => { filter = b.dataset.f; viewRdv(); }; });
    $$('[data-id]').forEach((el) => { el.onclick = (ev) => { if (ev.target.closest('button')) return; openRow(+el.dataset.id); }; });
    $$('[data-open]').forEach((b) => { b.onclick = () => openRow(+b.dataset.open); });
    $$('[data-link]').forEach((b) => { b.onclick = () => copy(D.rows.find((x) => x.lead_id === +b.dataset.link).demo_link, 'Lien de l’agence copié : ses informations seront déjà remplies.'); });
    $$('[data-st]').forEach((b) => { b.onclick = guard(async () => { await api(`/api/demos/bookings/${b.dataset.b}`, 'PATCH', { status: b.dataset.st }); await load(); route(); toast('C’est noté.'); }); });
    $$('[data-held]').forEach((b) => { b.onclick = guard(async () => {
      await api('/api/demos/held', 'POST', { type: b.dataset.t, id: +b.dataset.i, action: b.dataset.held });
      await load(); route(); toast(b.dataset.held === 'send' ? 'E-mail envoyé dans quelques secondes.' : 'C’est noté, il ne partira pas.');
    }); });
  }
  function openRow(leadId) {
    const r = D.rows.find((x) => x.lead_id === leadId); if (!r) return;
    const b = r.booking, upcoming = b && b.status === 'confirme' && !b.past;
    openDrawer(`<div class="top"><div><h2>${e(r.agency || r.email)}</h2><p style="margin:6px 0 0">${statusHtml(r)}</p></div><button class="btn sm" data-close>Fermer</button></div>
      ${b && b.status !== 'annule' ? `<div class="big-when"><b>${e(dayName(b.start))}</b><span>${e(hour(b.start))} – ${e(hour(b.end))}</span></div>` : ''}
      <div class="kv">
        <div><span>Contact</span><b>${e(r.name || '—')}</b></div>
        <div><span>Téléphone</span><span>${r.phone ? `<a href="tel:${e(r.phone.replace(/\s/g, ''))}">${e(r.phone)}</a>` : '—'}</span></div>
        ${b && b.status !== 'annule' ? `<div><span>Participants</span><span>${b.seats > 1 ? `${b.seats} personnes` : '1 personne'}${(b.guests || []).map((g) => `<br>${e([g.name, g.email].filter(Boolean).join(' · '))}`).join('')}</span></div>` : ''}
        <div><span>E-mail</span><span>${e(r.email)}</span></div>
        ${r.tool ? `<div><span>Ses outils</span><span>${e(r.tool)}</span></div>` : ''}
        ${r.lots ? `<div><span>Biens gérés</span><span>${e(r.lots)}</span></div>` : ''}
        ${r.tasks ? `<div><span>Tâches qui prennent du temps</span><span>${e(r.tasks.replace(/ \+ /g, ', '))}</span></div>` : ''}
        <div><span>Inscrite le</span><span>${e(short(r.created_at))}, depuis ${r.source === 'prospection' ? 'un e-mail de prospection' : 'la landing'}</span></div>
        ${b && b.moves ? `<div><span>Reportée</span><span>${b.moves} fois</span></div>` : ''}
        ${b && b.status === 'annule' ? `<div><span>Annulée par</span><span>${b.cancelled_by === 'equipe' ? 'vous' : 'l’agence'}</span></div>` : ''}
      </div>
      ${b ? `<label class="field">Vos notes<textarea class="inp" id="note" rows="4" placeholder="Ce qui est ressorti de la démo, la suite à donner…">${e(b.note)}</textarea></label>
        <div class="tools"><button class="btn" id="save-note">Enregistrer la note</button></div>` : ''}
      <div class="tools" style="padding-top:14px;border-top:1px solid var(--line)">
        ${b && b.status === 'confirme' && b.past ? `<button class="btn" data-st="realise">La démo a eu lieu</button><button class="btn" data-st="absent">L’agence était absente</button>` : ''}
        ${b && (b.status === 'realise' || b.status === 'absent') ? `<button class="btn" data-st="confirme">Annuler ce choix</button>` : ''}
        ${upcoming ? `<button class="btn danger" id="ask-cancel">Annuler cette démo</button>` : `<button class="btn" id="copy-own">Copier son lien de réservation</button>`}
      </div>
      <div id="cancel-box"></div>`);
    const sn = $('#save-note', drawer); if (sn) sn.onclick = guard(async () => { await api(`/api/demos/bookings/${b.id}`, 'PATCH', { note: $('#note', drawer).value }); await load(); toast('Note enregistrée.'); });
    $$('[data-st]', drawer).forEach((x) => { x.onclick = guard(async () => { await api(`/api/demos/bookings/${b.id}`, 'PATCH', { status: x.dataset.st }); await load(); route(); toast('C’est noté.'); }); });
    const co = $('#copy-own', drawer); if (co) co.onclick = () => copy(r.demo_link, 'Lien de l’agence copié.');
    const ac = $('#ask-cancel', drawer); if (ac) ac.onclick = () => {
      $('#cancel-box', drawer).innerHTML = `<div class="confirm"><span>Annuler la démo de <b>${e(r.agency)}</b> ? Le créneau redevient libre et l’agence est prévenue par e-mail, avec un lien pour choisir une autre date.</span>
        <div class="tools"><button class="btn danger" id="do-cancel">Oui, annuler</button><button class="btn" id="no-cancel">Non, garder</button></div></div>`;
      $('#no-cancel', drawer).onclick = () => { $('#cancel-box', drawer).innerHTML = ''; };
      $('#do-cancel', drawer).onclick = guard(async () => { await api(`/api/demos/bookings/${b.id}`, 'PATCH', { action: 'cancel' }); await load(); route(); toast('Démo annulée.'); });
    };
  }
  function openDrawer(html) {
    drawer.innerHTML = html; drawerWrap.hidden = false;
    $$('[data-close]', drawer).forEach((b) => { b.onclick = closeDrawer; });
    const f = $('button', drawer); if (f) f.focus();
  }
  function closeDrawer() { drawerWrap.hidden = true; drawer.innerHTML = ''; }
  drawerWrap.addEventListener('click', (ev) => { if (ev.target === drawerWrap) closeDrawer(); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { if (!drawerWrap.hidden) closeDrawer(); if (!$('#fullview').hidden) closeFull(); } });

  /* =================== Compteur en direct (même dessin que celui de la prospection) =================== */
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function drawCloud(cv, W, H, seed, shade) {
    const r = rng(seed), s = Math.min(window.devicePixelRatio || 1, 2), ctx = cv.getContext('2d');
    cv.width = W * s; cv.height = H * s; ctx.scale(s, s);
    let puffs = []; const lobes = 3 + Math.floor(r() * 3);
    for (let i = 0; i < lobes; i++) {
      const lx = W * (0.24 + 0.52 * (i + r() * 0.7) / lobes), lr = H * (0.2 + r() * 0.15), ly = H * 0.66 - lr * (0.35 + r() * 0.5);
      puffs.push({ x: lx, y: ly, r: lr });
      for (let j = 0; j < 16; j++) { const a = Math.PI * (0.9 + r() * 1.2), d = lr * (0.5 + r() * 0.55), pr = lr * (0.22 + r() * 0.36); puffs.push({ x: lx + Math.cos(a) * d * 1.3, y: ly + Math.sin(a) * d * 0.8, r: pr }); }
    }
    for (let i = 0; i < 14; i++) puffs.push({ x: W * (0.16 + 0.68 * r()), y: H * (0.66 + r() * 0.06), r: H * (0.09 + r() * 0.09) });
    for (let i = 0; i < 22; i++) puffs.push({ x: W * (0.08 + 0.84 * r()), y: H * (0.5 + r() * 0.22), r: H * (0.035 + r() * 0.05) });
    puffs = puffs.filter((p) => p.x - p.r > 2 && p.x + p.r < W - 2 && p.y - p.r > 2 && p.y + p.r < H - 2).sort((a, b) => b.r - a.r);
    puffs.forEach((p) => {
      const g = ctx.createRadialGradient(p.x, p.y, p.r * 0.05, p.x, p.y, p.r);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.62, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-atop';
    const u = ctx.createLinearGradient(0, H * 0.4, 0, H * 0.8);
    u.addColorStop(0, 'rgba(120,168,236,0)'); u.addColorStop(1, 'rgba(120,168,236,' + shade + ')');
    ctx.fillStyle = u; ctx.fillRect(0, 0, W, H);
  }
  const CLOUDS = [[-8, 6, 560, 3, 75], [58, 2, 760, 11, 95], [80, 70, 210, 21, 60], [3, 74, 170, 14, 55], [30, -6, 420, 8, 70], [44, 82, 150, 5, 65]];
  function sunTimes(d) {
    const doy = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5), rad = Math.PI / 180;
    const decl = -23.44 * Math.cos(rad * 360 / 365 * (doy + 10));
    const half = Math.acos(Math.max(-1, Math.min(1, -Math.tan(43.74 * rad) * Math.tan(decl * rad)))) / rad / 15;
    const b = rad * 360 / 365 * (doy - 81), eot = (9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)) / 60;
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
    const local = +parts.find((p) => p.type === 'hour').value % 24 + +parts.find((p) => p.type === 'minute').value / 60;
    const utc = d.getUTCHours() + d.getUTCMinutes() / 60, off = Math.round(((local - utc + 36) % 24) - 12);
    const noon = 12 - 7.42 / 15 - eot + off;
    return { now: local, rise: noon - half, set: noon + half };
  }
  const SKIES = {
    nuit: [['#040a22', '#0a1740', '#12265c', '#1c3877', '#2a4a8c'], 1, .16], aube: [['#16245f', '#40448f', '#a8639b', '#ee977c', '#ffd7a6'], .35, .5],
    lever: [['#4f86de', '#8db2ef', '#f3c4a8', '#ffdcb6', '#fff1df'], 0, .85], jour: [['#2f76ee', '#5c9af2', '#86b6f6', '#c9dffc', '#eef5ff'], 0, 1],
    dore: [['#3a7ad6', '#7ca6e4', '#f3c88f', '#fbb46c', '#ffe3ba'], 0, .9], coucher: [['#27398a', '#774c9c', '#de5e79', '#ff985a', '#ffcf8a'], .1, .7],
    crepuscule: [['#0e184a', '#27286c', '#56387d', '#9c4d78', '#dc866a'], .6, .4],
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  function paintSky() {
    const el = $('#live'); if (!el) return;
    const st = sunTimes(new Date()), { now, rise, set } = st;
    const keys = [[0, 'nuit'], [rise - 1.3, 'nuit'], [rise - .45, 'aube'], [rise + .35, 'lever'], [rise + 1.8, 'jour'], [set - 2.2, 'jour'], [set - .9, 'dore'], [set - .05, 'coucher'], [set + .6, 'crepuscule'], [set + 1.4, 'nuit'], [24, 'nuit']];
    let i = keys.findIndex((k) => k[0] > now); if (i < 1) i = keys.length - 1;
    const [t0, n0] = keys[i - 1], [t1, n1] = keys[i], t = Math.max(0, Math.min(1, (now - t0) / (t1 - t0 || 1))), A = SKIES[n0], B = SKIES[n1];
    const c = A[0].map((x, j) => mix(x, B[0][j], t)), lum = (x) => { const [r, g, b] = hex(x); return (.299 * r + .587 * g + .114 * b) / 255; };
    el.style.background = `linear-gradient(180deg,${c[0]} 0%,${c[1]} 28%,${c[2]} 58%,${c[3]} 84%,${c[4]} 100%)`;
    el.style.setProperty('--stars', (A[1] + (B[1] - A[1]) * t).toFixed(2)); el.style.setProperty('--clouds', (A[2] + (B[2] - A[2]) * t).toFixed(2));
    el.classList.toggle('dark', (lum(c[1]) + lum(c[2]) + lum(c[3])) / 3 < .56);
  }
  let shown = null;
  function setOdo(n) {
    const odo = $('#odo'); if (!odo) return;
    const digits = String(n).split('');
    if (odo.children.length !== digits.length) {
      odo.innerHTML = digits.map(() => `<span class="col"><span class="strip">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<span>${d}</span>`).join('')}</span></span>`).join('');
      void odo.offsetWidth;
    }
    requestAnimationFrame(() => $$('.strip', odo).forEach((el, i) => { el.style.transform = `translateY(-${digits[i] * 10}%)`; }));
    odo.setAttribute('aria-label', String(n));
    if (shown !== null && n > shown) { odo.classList.remove('bump'); void odo.offsetWidth; odo.classList.add('bump'); }
    shown = n;
  }
  function mountCounter() {
    const s = D.stats, box = $('#clouds'), k = Math.max(.5, Math.min(1, innerWidth / 1600));
    CLOUDS.forEach((c) => {
      const el = document.createElement('div'), cv = document.createElement('canvas');
      el.className = 'cloud'; el.style.cssText = `left:${c[0]}%;bottom:${c[1]}%;width:${c[2] * k}px;--t:${c[4]}s`;
      drawCloud(cv, c[2], Math.round(c[2] * 0.46), c[3], .34); el.appendChild(cv); box.appendChild(el);
    });
    const r = rng(7);
    $('#stars').style.boxShadow = Array.from({ length: 70 }, () => `${(r() * 100).toFixed(2)}vw ${(r() * 40).toFixed(2)}vh 0 ${r() < .2 ? 1 : 0}px rgba(255,255,255,${(.45 + r() * .55).toFixed(2)})`).join(',');
    paintSky();
    const prev = shown; shown = null; setOdo(prev ?? s.booked); if (prev !== null && s.booked !== prev) { shown = prev; setOdo(s.booked); }
    counterText();
    $('#full').onclick = () => {
      const el = $('#live');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (el.requestFullscreen) el.requestFullscreen().catch(() => toast('Le plein écran est refusé par le navigateur.'));
    };
  }
  function counterText() {
    const s = D.stats;
    $('#live-label').textContent = s.booked > 1 ? 'démos réservées' : s.booked === 1 ? 'démo réservée' : 'démo réservée pour l’instant';
    $('#live-of').innerHTML = `sur <b>${s.leads}</b> agence${s.leads > 1 ? 's' : ''} inscrite${s.leads > 1 ? 's' : ''} · ${s.conversion} % ont réservé · ${s.done} faite${s.done > 1 ? 's' : ''}`;
  }
  document.addEventListener('fullscreenchange', () => { const b = $('#full'); if (b) b.textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; });
  setInterval(paintSky, 60000);
  // En direct : une inscription ou une réservation met l'écran à jour tout seul
  try {
    const es = new EventSource('/api/stream');
    es.addEventListener('refresh', () => {
      clearTimeout(es.t);
      es.t = setTimeout(async () => {
        if (dirty || !drawerWrap.hidden) return;
        const tab = (location.hash || '#rendez-vous').slice(1);
        await load();
        if (tab !== 'rendez-vous') return;
        if (document.fullscreenElement) { setOdo(D.stats.booked); counterText(); return; }   // plein écran : seuls les chiffres changent
        viewRdv();
      }, 400);
    });
  } catch { /* sans flux en direct, la page se met à jour au prochain chargement */ }

  /* =================== Réglages communs =================== */
  function startDraft() { if (!draft) { draft = JSON.parse(JSON.stringify(D.settings)); dirty = false; } }
  function changed() { dirty = true; const bar = $('#savebar'); if (bar) bar.hidden = false; }
  function touch(rerender) {
    changed();
    if (rerender) rerender();
    clearTimeout(previewTimer);
    previewTimer = setTimeout(refreshPreview, 250);
  }
  const payload = () => ({
    launch_from: draft.launch_from, launch_to: draft.launch_to, window_days: draft.window_days, allow_more: draft.allow_more,
    duration: draft.duration, buffer: draft.buffer, notice_hours: draft.notice_hours, weekdays: draft.weekdays, ranges: draft.ranges, blocked: draft.blocked,
    title: draft.title, description: draft.description, steps: draft.steps, people: draft.people.map(({ name, role, photo }) => ({ name, role, photo })),
    visio_url: draft.visio_url, ical_url: draft.ical_url,
  });
  async function refreshPreview() {
    if (!$('#pv-body')) return;
    try { preview = await api('/api/demos/preview', 'POST', payload()); $('#pv-err').textContent = ''; }
    catch (err) { $('#pv-err').textContent = err.message; return; }
    renderPreview();
  }
  const saveBar = () => `<div class="savebar" id="savebar" ${dirty ? '' : 'hidden'}><span>Vous avez fait des changements. Enregistrez-les pour qu’ils apparaissent aux agences.</span><span class="tools"><button class="btn ghost" id="discard">Annuler</button><button class="btn" id="save">Enregistrer</button></span></div>`;
  function bindSave(view) {
    $('#discard').onclick = () => { draft = null; dirty = false; view(); };
    $('#save').onclick = guard(async () => {
      const out = await api('/api/demos/settings', 'PUT', payload());
      dirty = false; draft = null; await load(); view();
      toast(out.calendar && out.calendar.configured && !out.calendar.ok && out.calendar.error ? 'Enregistré. Attention, l’agenda Google n’a pas pu être lu : ' + out.calendar.error : 'Enregistré. Les agences voient déjà la nouvelle version.');
    });
  }
  const toMin = (hm) => +hm.slice(0, 2) * 60 + +hm.slice(3, 5);
  const fromMin = (m) => String(Math.floor(m / 60)).padStart(2, '0') + 'h' + String(m % 60).padStart(2, '0');
  const timesOf = (r) => { const out = []; for (let t = toMin(r.start); t + draft.duration <= toMin(r.end); t += draft.duration + draft.buffer) out.push(fromMin(t)); return out; };

  /* =================== 2. Disponibilités =================== */
  const WD = [[1, 'Lundi'], [2, 'Mardi'], [3, 'Mercredi'], [4, 'Jeudi'], [5, 'Vendredi'], [6, 'Samedi'], [0, 'Dimanche']];
  function viewDispo() {
    startDraft();
    const d = draft, c = D.calendar;
    const sel = (id, list, v) => `<select class="inp inline" id="${id}">${list.map(([n, l]) => `<option value="${n}" ${n === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    main.innerHTML = `
      <div class="head"><div><h1>Disponibilités</h1><p>Choisissez quand les agences peuvent réserver une démo.</p></div></div>
      <div class="cols">
        <div class="wide">
          <section class="card pad">
            <h2><span class="n">1</span>Vos jours et vos horaires</h2>
            <p class="sub">Les démos s’enchaînent dans chaque plage horaire.</p>
            <div class="days" style="margin-top:16px">${WD.map(([n, l]) => `<label><input type="checkbox" data-wd="${n}" ${d.weekdays.includes(n) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
            <div class="ranges" id="ranges"></div>
            <button class="link" id="add-range">+ Ajouter une plage horaire</button>
            <p class="sentence split">Une démo dure ${sel('duration', [[20, '20 minutes'], [30, '30 minutes'], [45, '45 minutes'], [60, '1 heure']], d.duration)}, avec ${sel('buffer', [[0, 'aucune pause'], [5, '5 minutes de pause'], [10, '10 minutes de pause'], [15, '15 minutes de pause'], [20, '20 minutes de pause'], [30, '30 minutes de pause']], d.buffer)} entre deux démos.</p>
            <p class="sentence">Une agence peut réserver jusqu’à ${sel('notice_hours', [[1, '1 heure'], [2, '2 heures'], [4, '4 heures'], [12, '12 heures'], [24, '24 heures'], [48, '48 heures']], d.notice_hours)} avant la démo.</p>
          </section>

          <section class="card pad">
            <h2><span class="n">2</span>Les dates proposées</h2>
            <p class="sub">Les démos se font sur la maquette du produit : elles sont proposées dès le premier e-mail.</p>
            <div class="phase-line on" id="ph2">
              <p class="sentence">Elles voient les ${sel('window_days', [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [7, '7'], [10, '10']], d.window_days)} prochains jours de démo. Chaque jour, le calendrier avance d’un jour.</p></div>
            <label class="check" style="margin-top:16px"><input type="checkbox" id="allow_more" ${d.allow_more ? 'checked' : ''}>Si tout est complet, laisser les agences voir les jours suivants</label>
          </section>

          <section class="card pad">
            <h2><span class="n">3</span>Vos absences</h2>
            <p class="sub">Congés, salon, journée prise : aucune démo n’est proposée ces jours-là.</p>
            <div class="lines" id="blocked"></div>
            <div class="addrow">
              <input class="inp" type="date" id="nb-date" aria-label="Date de l’absence">
              <input class="inp" type="text" id="nb-why" maxlength="80" placeholder="Pourquoi (facultatif), ex. salon" aria-label="Raison">
              <button class="btn" id="add-block">Ajouter cette absence</button>
            </div>
          </section>

          <details class="card pad more" ${d.ical_url ? 'open' : ''}>
            <summary><h2><span class="n">4</span>Relier votre agenda Google <small>facultatif</small></h2><p class="sub">Pour ne jamais proposer un créneau où vous avez déjà un rendez-vous.</p></summary>
            <ol class="howto">
              <li>Ouvrez Google Agenda sur ordinateur, puis ⚙ Paramètres.</li>
              <li>À gauche, cliquez sur votre agenda, puis descendez jusqu’à « Adresse secrète au format iCal ».</li>
              <li>Copiez cette adresse et collez-la ici :</li>
            </ol>
            <input class="inp" type="url" id="ical_url" value="${e(d.ical_url)}" placeholder="https://calendar.google.com/calendar/ical/…/basic.ics">
            <p class="hint" id="cal-status">${calStatusText(c)}</p>
            <div class="split"><b style="font-size:14.5px">Et pour voir les démos dans votre agenda</b>
              <p class="hint">Dans Google Agenda, à gauche : « Autres agendas » › + › « À partir de l’URL », puis collez ce lien. Les démos réservées s’y afficheront.</p>
              <div class="copyline"><code>${e(D.links.feed)}</code><button class="btn sm" id="copy-feed">Copier</button></div></div>
          </details>
        </div>
        <aside class="narrow">
          <section class="card pad"><h2>Ce que voient les agences</h2><p class="sub">Avec vos réglages actuels, avant même d’enregistrer.</p><div id="pv-body"></div><p class="hint" id="pv-err" style="color:#a3121e"></p></section>
        </aside>
      </div>
      ${saveBar()}`;
    renderRanges(); renderBlocked();
    preview = D.preview; renderPreview();
    if (dirty) refreshPreview();
    const bindVal = (id, fn) => { $('#' + id).onchange = () => { fn($('#' + id).value); touch(renderRanges); }; };
    bindVal('window_days', (v) => { d.window_days = +v; });
    bindVal('duration', (v) => { d.duration = +v; });
    bindVal('buffer', (v) => { d.buffer = +v; });
    bindVal('notice_hours', (v) => { d.notice_hours = +v; });
    $('#allow_more').onchange = (ev) => { d.allow_more = ev.target.checked; touch(); };
    $('#ical_url').oninput = (ev) => { d.ical_url = ev.target.value.trim(); changed(); };
    $$('[data-wd]').forEach((x) => { x.onchange = () => { d.weekdays = $$('[data-wd]').filter((y) => y.checked).map((y) => +y.dataset.wd); touch(); }; });
    $('#add-range').onclick = () => { d.ranges.push({ start: '16:00', end: '18:00' }); touch(renderRanges); };
    $('#add-block').onclick = () => {
      const date = $('#nb-date').value; if (!date) { toast('Choisissez d’abord une date.'); return; }
      d.blocked = d.blocked.filter((x) => x.date !== date).concat({ date, why: $('#nb-why').value.trim() }).sort((a, b) => (a.date < b.date ? -1 : 1));
      $('#nb-date').value = ''; $('#nb-why').value = ''; touch(renderBlocked);
    };
    $('#copy-feed').onclick = () => copy(D.links.feed, 'Lien copié.');
    bindSave(viewDispo);
  }
  function calStatusText(c) {
    if (!c.configured) return 'Pas encore relié.';
    if (c.ok) return `<span class="st"><span class="dot green"></span>Relié · vérifié à ${e(fmt({ hour: '2-digit', minute: '2-digit' }).format(new Date(c.at)))}</span>`;
    return `<span class="st"><span class="dot red"></span>Impossible de lire cet agenda (${e(c.error || 'en attente')}). Vérifiez l’adresse copiée.</span>`;
  }
  function renderRanges() {
    const d = draft;
    $('#ranges').innerHTML = d.ranges.map((r, i) => {
      const times = r.start < r.end ? timesOf(r) : [];
      return `<div class="range">
        <div class="range-line"><span class="range-name">${r.start < '12:00' ? 'Le matin' : 'L’après-midi'}, de</span>
          <input class="inp inline" type="time" step="300" data-r="${i}" data-k="start" value="${e(r.start)}" aria-label="Début"> à
          <input class="inp inline" type="time" step="300" data-r="${i}" data-k="end" value="${e(r.end)}" aria-label="Fin">
          ${d.ranges.length > 1 ? `<button class="link" data-del-r="${i}">Retirer</button>` : ''}</div>
        <div class="range-times">${r.start >= r.end ? '<span class="warn">L’heure de fin doit être après l’heure de début.</span>' : times.length ? `Démos proposées à ${times.map((t) => `<b>${t}</b>`).join(', ')}` : '<span class="warn">Plage trop courte pour une démo.</span>'}</div></div>`;
    }).join('');
    $$('[data-r]').forEach((x) => { x.onchange = () => { d.ranges[+x.dataset.r][x.dataset.k] = x.value; touch(renderRanges); }; });
    $$('[data-del-r]').forEach((x) => { x.onclick = () => { d.ranges.splice(+x.dataset.delR, 1); touch(renderRanges); }; });
  }
  function renderBlocked() {
    const d = draft;
    $('#blocked').innerHTML = d.blocked.length ? d.blocked.map((b, i) => `<div><b>${e(dayFr(b.date))}</b><span class="grow" style="color:var(--ink-2)">${e(b.why || '')}</span><button class="link" data-del-b="${i}">Retirer</button></div>`).join('')
      : '<div><span class="hint" style="margin:0">Aucune absence prévue.</span></div>';
    $$('[data-del-b]').forEach((x) => { x.onclick = () => { d.blocked.splice(+x.dataset.delB, 1); touch(renderBlocked); }; });
  }
  function renderPreview() {
    const box = $('#pv-body'); if (!box || !preview) return;
    const p1 = $('#ph1'), p2 = $('#ph2');
    if (p1) { p1.classList.toggle('on', preview.phase === 1); p2.classList.toggle('on', preview.phase === 2); }
    const days = preview.days, total = days.reduce((n, x) => n + x.slots.length, 0);
    box.innerHTML = `<p class="now">${'Aujourd’hui : calendrier qui avance chaque jour'}</p>
      ${days.map((x) => `<div class="pv-day"><b>${e(x.label)}</b><span class="num" style="color:${x.full ? 'var(--ink-3)' : 'var(--ink)'}">${x.full ? 'complet' : x.slots.length + ' place' + (x.slots.length > 1 ? 's' : '')}</span></div>`).join('') || '<p class="hint">Aucune date proposée avec ces réglages.</p>'}
      <div class="facts"><span>Places libres en tout</span><b class="num">${total}</b></div>`;
  }

  /* =================== 3. Page de réservation =================== */
  function viewPage() {
    startDraft();
    const d = draft;
    main.innerHTML = `
      <div class="head"><div><h1>Page de réservation</h1><p>Ce que lisent les agences avant de choisir leur créneau. L’aperçu change pendant que vous écrivez.</p></div>
        <div class="tools"><button class="btn dark" id="open-full">Voir la page entière</button></div></div>
      <div class="cols page-cols">
        <div class="wide">
          <section class="card pad grid">
            <h2>Titre et présentation</h2>
            <label class="field">Titre<input class="inp" id="title" maxlength="120" value="${e(d.title)}"></label>
            <label class="field">Texte sous le titre<textarea class="inp" id="description" rows="3" maxlength="400">${e(d.description)}</textarea></label>
          </section>
          <section class="card pad">
            <h2>Déroulé de la démo</h2><p class="sub">Les grandes étapes des 30 minutes.</p>
            <div class="steps" id="steps"></div>
            <button class="link" id="add-step" style="margin-top:12px">+ Ajouter une étape</button>
          </section>
          <section class="card pad">
            <h2>Vous deux</h2><p class="sub">Une photo carrée de préférence.</p>
            <div class="people" id="people"></div>
          </section>
          <section class="card pad grid">
            <h2>Visioconférence</h2>
            <label class="field">Lien Google Meet <small>Un lien Meet permanent, envoyé dans chaque confirmation. Sans lien, l’e-mail dit qu’il sera envoyé avant la démo.</small>
              <input class="inp" type="url" id="visio_url" value="${e(d.visio_url)}" placeholder="https://meet.google.com/abc-defg-hij"></label>
          </section>
        </div>
        <aside class="narrow page-pv"><div class="pv-label">Aperçu</div><div class="pv" id="pv-page"></div></aside>
      </div>
      ${saveBar()}`;
    renderSteps(); renderPeople(); renderPagePreview();
    const live = (id, key) => { $('#' + id).oninput = (ev) => { d[key] = ev.target.value; changed(); renderPagePreview(); }; };
    live('title', 'title'); live('description', 'description'); live('visio_url', 'visio_url');
    $('#add-step').onclick = () => { if (d.steps.length >= 5) { toast('Cinq étapes au plus.'); return; } d.steps.push({ time: '', title: '', text: '' }); changed(); renderSteps(); renderPagePreview(); };
    $('#open-full').onclick = openFull;
    bindSave(viewPage);
  }
  function renderSteps() {
    const d = draft;
    $('#steps').innerHTML = d.steps.map((s, i) => `<div>
      <input class="inp" data-s="${i}" data-k="time" value="${e(s.time)}" placeholder="0 – 5 min" aria-label="Durée de l’étape ${i + 1}">
      <div class="stack"><input class="inp" data-s="${i}" data-k="title" value="${e(s.title)}" placeholder="Titre de l’étape" aria-label="Titre de l’étape ${i + 1}" style="font-weight:700">
        <input class="inp" data-s="${i}" data-k="text" value="${e(s.text)}" placeholder="Une phrase d’explication" aria-label="Détail de l’étape ${i + 1}"></div>
      <button class="link" data-del-s="${i}" aria-label="Retirer l’étape ${i + 1}">Retirer</button></div>`).join('');
    $$('[data-s]').forEach((x) => { x.oninput = () => { d.steps[+x.dataset.s][x.dataset.k] = x.value; changed(); renderPagePreview(); }; });
    $$('[data-del-s]').forEach((x) => { x.onclick = () => { d.steps.splice(+x.dataset.delS, 1); changed(); renderSteps(); renderPagePreview(); }; });
  }
  function renderPeople() {
    const d = draft;
    $('#people').innerHTML = d.people.map((p, i) => `<div>
      <img src="${e(p.url)}" alt="">
      <input class="inp" data-p="${i}" data-k="name" value="${e(p.name)}" aria-label="Nom" placeholder="Prénom Nom">
      <input class="inp" data-p="${i}" data-k="role" value="${e(p.role)}" aria-label="Rôle" placeholder="Rôle">
      <label class="btn sm" style="cursor:pointer">Changer la photo<input type="file" accept="image/*" data-photo="${i}" hidden></label></div>`).join('');
    $$('[data-p]').forEach((x) => { x.oninput = () => { d.people[+x.dataset.p][x.dataset.k] = x.value; changed(); renderPagePreview(); }; });
    $$('[data-photo]').forEach((x) => { x.onchange = guard(async () => {
      const file = x.files[0]; if (!file) return;
      const out = await api('/api/demos/photo', 'POST', { data: await squarePhoto(file) });
      const p = d.people[+x.dataset.photo]; p.photo = out.photo; p.url = out.url;
      changed(); renderPeople(); renderPagePreview();
      toast('Photo chargée. Cliquez sur « Enregistrer » pour la publier.');
    }); });
  }
  // Recadre au carré (centre) et réduit à 480 px avant l'envoi.
  function squarePhoto(file) {
    return new Promise((ok, ko) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const side = Math.min(img.naturalWidth, img.naturalHeight), out = Math.min(480, side), cv = document.createElement('canvas');
        cv.width = cv.height = out;
        cv.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, out, out);
        URL.revokeObjectURL(url); ok(cv.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => { URL.revokeObjectURL(url); ko(new Error('Cette image ne peut pas être lue.')); };
      img.src = url;
    });
  }
  const draftPage = (base) => ({ ...(base || {}), title: draft.title, description: draft.description, steps: draft.steps, duration: draft.duration,
    people: draft.people.map((p) => ({ name: p.name, role: p.role, photo: p.url })) });
  // Même rendu que la page publique (classes du calendrier), à taille réelle.
  function renderPagePreview() {
    const p = draftPage();
    $('#pv-page').innerHTML = `<div class="lmb lmb-full lmb-solo"><section class="lmb-aside">
      <div class="lmb-who"><div class="lmb-faces">${p.people.map((x) => `<img src="${e(x.photo)}" alt="">`).join('')}</div><div>${p.people.map((x) => `<b>${e(x.name)}</b>${x.role ? ', ' + e(x.role) : ''}`).join('<br>')}</div></div>
      <h1 class="lmb-title">${e(p.title)}</h1>
      ${p.description ? `<p class="lmb-desc">${e(p.description)}</p>` : ''}
      <ul class="lmb-meta"><li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${e(p.duration)} minutes</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg>Visioconférence Google Meet</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>Heure de Monaco</li></ul>
      ${p.steps.length ? `<div class="lmb-steps"><div class="lmb-eyebrow">Déroulé de la démo</div><ol>${p.steps.map((s) => `<li><span>${e(s.time)}</span><span><b>${e(s.title)}</b> ${e(s.text)}</span></li>`).join('')}</ol></div>` : ''}
      </section></div>`;
  }
  // Page entière, avec le vrai calendrier et vos textes non enregistrés
  function openFull() {
    const fv = $('#fullview');
    fv.hidden = false; document.body.style.overflow = 'hidden';
    window.LocMateBooking.mount($('#fullview-page'), { api: '', full: true, page: draftPage });
    $('#fullview-close').focus();
  }
  function closeFull() { $('#fullview').hidden = true; $('#fullview-page').innerHTML = ''; document.body.style.overflow = ''; }
  $('#fullview-close').onclick = closeFull;

  load().then(route).catch((err) => { main.innerHTML = `<p class="loading">${e(err.message)}</p>`; });
})();
