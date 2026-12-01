/* Calendrier de réservation des démos LocMate.
   Utilisé dans la landing (après l'inscription) et sur la page /demo/ (lien direct, e-mails, gestion d'un rendez-vous).
   LocMateBooking.mount(élément, { api, lead, c, rdv, full, source, onHome }) */
(function () {
  var TZ = 'Europe/Monaco';
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var ICON = {
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    video: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg>',
    globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  function hm(iso) { return new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(new Date(iso)).replace(':', 'h'); }
  function endOf(iso, min) { return new Date(Date.parse(iso) + min * 60000).toISOString(); }

  function mount(root, opts) {
    var api = (opts.api || '').replace(/\/+$/, ''), full = !!opts.full;
    var S = { seats: 1, guests: [], view: 'loading', cfg: null, more: 0, day: '', slot: '', month: '', prefill: null, edit: false, error: '', busy: false, booking: null, moving: false, askCancel: false };

    function url(path) {
      var p = [];
      if (opts.lead) p.push('lead=' + encodeURIComponent(opts.lead));
      if (opts.c) p.push('c=' + encodeURIComponent(opts.c));
      if (S.more) p.push('more=' + S.more);
      return api + path + (p.length ? '?' + p.join('&') : '');
    }
    function get(path) {
      return fetch(url(path)).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw Object.assign(new Error(j.error || 'Erreur'), j); return j; }); });
    }
    function post(path, body) {
      return fetch(api + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.error) throw Object.assign(new Error(j.error || 'Erreur ' + r.status), j, { status: r.status }); return j; }); });
    }
    function load(keepDay) {
      var path = opts.rdv ? '/api/booking/manage/' + encodeURIComponent(opts.rdv) : '/api/booking/config';
      return get(path).then(function (cfg) {
        S.cfg = cfg;
        if (opts.page) cfg.page = opts.page(cfg.page);   // aperçu de l'espace interne : textes pas encore enregistrés
        if (cfg.prefill && !S.prefill) S.prefill = cfg.prefill;
        if (cfg.booking) S.booking = cfg.booking;
        var days = cfg.days || [];
        if (!keepDay || !days.some(function (d) { return d.day === S.day; })) {
          var first = days.filter(function (d) { return !d.full; })[0] || days[0];
          S.day = first ? first.day : '';
          S.slot = '';
        }
        S.month = S.day ? S.day.slice(0, 7) : (days[0] ? days[0].day.slice(0, 7) : '');
        if (S.view === 'loading') S.view = opts.rdv ? 'manage' : 'cal';
        if (opts.onConfig) opts.onConfig(cfg);
        render();
      });
    }

    /* ---------- Colonne de présentation (page complète) ---------- */
    function aside() {
      var p = S.cfg.page;
      var people = p.people || [];
      var slotLine = S.slot ? '<li class="lmb-chosen">' + ICON.cal + esc(slotLabel()) + '</li>' : '';
      return '<section class="lmb-aside">' +
        '<div class="lmb-who"><div class="lmb-faces">' + people.map(function (x) { return x.photo ? '<img src="' + esc(x.photo.replace(/^https?:\/\/[^\/]+(?=\/booking\/photo\/)/, api)) + '" alt="' + esc(x.name) + '">' : ''; }).join('') + '</div>' +
        '<div>' + people.map(function (x) { return '<b>' + esc(x.name) + '</b>' + (x.role ? ', ' + esc(x.role) : ''); }).join('<br>') + '</div></div>' +
        '<h1 class="lmb-title">' + esc(p.title) + '</h1>' +
        (p.description ? '<p class="lmb-desc">' + esc(p.description) + '</p>' : '') +
        '<ul class="lmb-meta"><li>' + ICON.clock + esc(p.duration) + ' minutes</li><li>' + ICON.video + 'Visioconférence Google Meet</li><li>' + ICON.globe + 'Heure de Monaco</li>' + slotLine + '</ul>' +
        '</section>';
    }
    // Déroulé : sous la présentation sur ordinateur, après le calendrier sur téléphone
    function stepsBlock() {
      var p = S.cfg.page;
      if (!p.steps || !p.steps.length) return '';
      return '<section class="lmb-aside-steps"><div class="lmb-steps"><div class="lmb-eyebrow">Déroulé de la démo</div><ol>' + p.steps.map(function (s) {
        return '<li><span>' + esc(s.time) + '</span><span><b>' + esc(s.title) + '</b> ' + esc(s.text) + '</span></li>';
      }).join('') + '</ol></div></section>';
    }
    function slotLabel() {
      var d = dayObj(S.day);
      return (d ? d.label : '') + ' · ' + hm(S.slot) + ' – ' + hm(endOf(S.slot, S.cfg.page.duration));
    }
    function dayObj(day) { return (S.cfg.days || []).filter(function (d) { return d.day === day; })[0]; }

    /* ---------- Calendrier ---------- */
    function months() {
      var list = [];
      (S.cfg.days || []).forEach(function (d) { var m = d.day.slice(0, 7); if (list.indexOf(m) < 0) list.push(m); });
      return list;
    }
    function calendar() {
      var cfg = S.cfg, ms = months(), mi = Math.max(0, ms.indexOf(S.month)), month = ms[mi] || S.month;
      var y = +month.slice(0, 4), m = +month.slice(5, 7);
      var first = new Date(Date.UTC(y, m - 1, 1)), lead = (first.getUTCDay() + 6) % 7, count = new Date(Date.UTC(y, m, 0)).getUTCDate();
      var byDay = {}; (cfg.days || []).forEach(function (d) { byDay[d.day] = d; });
      var cells = '';
      for (var i = 0; i < lead; i++) cells += '<span></span>';
      for (var d = 1; d <= count; d++) {
        var key = month + '-' + (d < 10 ? '0' : '') + d, o = byDay[key], ok = o && !o.full, sel = key === S.day;
        cells += '<button type="button" class="lmb-day' + (ok ? ' is-open' : '') + (sel ? ' is-sel' : '') + (o && o.full ? ' is-full' : '') + '" data-day="' + key + '"' +
          (ok ? '' : ' disabled') + ' aria-label="' + esc(o ? o.label + (o.full ? ', complet' : '') : d + ' ' + MONTHS[m - 1] + ', indisponible') + '"' + (sel ? ' aria-pressed="true"' : '') + '>' + d + '</button>';
      }
      var day = dayObj(S.day), slots = day ? day.slots : [];
      var am = slots.filter(function (s) { return s.time < '12:00'; }), pm = slots.filter(function (s) { return s.time >= '12:00'; });
      function group(name, list) {
        if (!list.length) return '';
        return '<div class="lmb-eyebrow">' + name + '</div>' + list.map(function (s) {
          return s.start === S.slot
            ? '<div class="lmb-pick"><span>' + esc(s.time) + '</span><button type="button" class="lmb-btn-red" data-go>' + (S.moving ? 'Choisir' : 'Suivant') + '</button></div>'
            : '<button type="button" class="lmb-slot" data-slot="' + esc(s.start) + '">' + esc(s.time) + '</button>';
        }).join('');
      }
      var hint = cfg.phase === 1
        ? 'Démos du ' + esc(cfg.launchLabel.toLowerCase()) + ' au ' + esc((cfg.days[cfg.days.length - 1] || {}).label ? cfg.days[cfg.days.length - 1].label.toLowerCase() : '') + ', du lundi au vendredi.'
        : 'Les prochains jours disponibles, du lundi au vendredi.';
      var none = !(cfg.days || []).some(function (x) { return !x.full; });
      return '<div class="lmb-head"><h2>' + (S.moving ? 'Choisissez un nouveau créneau' : 'Choisissez votre créneau') + '</h2><p>' + hint + '</p></div>' +
        (S.error ? '<p class="lmb-err" role="alert">' + esc(S.error) + '</p>' : '') +
        '<div class="lmb-cal">' +
          '<div class="lmb-month">' +
            '<div class="lmb-mhead"><span>' + esc(MONTHS[m - 1].charAt(0).toUpperCase() + MONTHS[m - 1].slice(1) + ' ' + y) + '</span><span>' +
              '<button type="button" class="lmb-nav" data-month="-1" aria-label="Mois précédent"' + (mi > 0 ? '' : ' disabled') + '>' + ICON.prev + '</button>' +
              '<button type="button" class="lmb-nav" data-month="1" aria-label="Mois suivant"' + (mi < ms.length - 1 ? '' : ' disabled') + '>' + ICON.next + '</button></span></div>' +
            '<div class="lmb-grid"><span class="lmb-dow">LUN.</span><span class="lmb-dow">MAR.</span><span class="lmb-dow">MER.</span><span class="lmb-dow">JEU.</span><span class="lmb-dow">VEN.</span><span class="lmb-dow">SAM.</span><span class="lmb-dow">DIM.</span>' + cells + '</div>' +
            (cfg.canMore ? '<button type="button" class="lmb-more" data-more>' + (none ? 'Tout est complet sur ces dates : voir d’autres dates' : 'Aucun créneau ne vous convient ? Voir d’autres dates') + '</button>' : '') +
          '</div>' +
          '<div class="lmb-slots">' + (day
            ? '<div class="lmb-dayname">' + esc(day.label) + '</div><div class="lmb-left">' + (slots.length ? slots.length + (slots.length > 1 ? ' créneaux disponibles' : ' créneau disponible') : 'Complet') + '</div>' + group('Matin', am) + group('Après-midi', pm)
            : '<p class="lmb-muted">Aucune date disponible pour le moment. Revenez bientôt : de nouveaux créneaux ouvrent chaque jour.</p>') +
          '</div>' +
        '</div>';
    }

    /* ---------- Informations ---------- */
    function known() { var p = S.prefill; return !!(p && p.name && p.agency && p.email); }
    function form() {
      var p = S.prefill || {}, recap = known() && !S.edit;
      var field = function (id, label, type, value, auto, extra) {
        return '<div class="lmb-field"><label for="lmb-' + id + '">' + label + '</label><input class="lmb-input" id="lmb-' + id + '" name="' + id + '" type="' + type + '" value="' + esc(value || '') + '" autocomplete="' + auto + '"' + (extra || '') + '></div>';
      };
      return '<button type="button" class="lmb-back" data-back>' + ICON.prev + 'Changer de créneau</button>' +
        '<div class="lmb-head"><h2>' + (recap ? 'Vérifiez vos informations' : 'Vos informations') + '</h2><p>' + esc(slotLabel()) + ' · ' + esc(S.cfg.page.duration) + ' minutes</p></div>' +
        '<div class="lmb-form" role="form" aria-label="Vos informations">' +
        (recap
          ? '<div class="lmb-known"><div class="lmb-kv"><div><span>Nom et prénom</span><b>' + esc(p.name) + '</b></div><div><span>Agence</span><b>' + esc(p.agency) + '</b></div><div><span>E-mail</span><b>' + esc(p.email) + '</b></div></div>' +
            '<button type="button" class="lmb-link" data-edit>Modifier</button></div>' +
            '<p class="lmb-note">Repris de votre inscription.</p>' +
            '<div class="lmb-fields one">' + field('phone', 'Votre téléphone', 'tel', p.phone, 'tel', ' inputmode="tel" placeholder="+377 6 00 00 00 00"') + '</div>'
          : '<div class="lmb-fields">' + field('name', 'Nom et prénom', 'text', p.name, 'name') + field('agency', 'Nom de l’agence', 'text', p.agency, 'organization') +
            field('email', 'Adresse e-mail', 'email', p.email, 'email', ' inputmode="email"') + field('phone', 'Téléphone', 'tel', p.phone, 'tel', ' inputmode="tel" placeholder="+377"') + '</div>') +
        seatsHtml() +
        (S.error ? '<p class="lmb-err" role="alert">' + esc(S.error) + '</p>' : '') +
        '<div class="lmb-submit"><button type="button" data-submit class="lmb-btn-red lmb-big"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Réservation…' : 'Confirmer la démo') + '</button>' +
        '<span>Nous vous écrivons personnellement pour confirmer le rendez-vous et vous envoyer le lien de visio.</span></div></div>';
    }

    // Combien serez-vous ? puis les collègues (facultatif), qui reçoivent aussi l'invitation
    function seatsHtml() {
      var n = S.seats || 1, opts5 = [1, 2, 3, 4, 5];
      var rows = '';
      for (var i = 0; i < Math.min(n, 5) - 1; i++) {
        var g = S.guests[i] || {};
        rows += '<div class="lmb-guest"><input class="lmb-input" data-guest="' + i + '" data-k="name" value="' + esc(g.name || '') + '" placeholder="Prénom et nom" aria-label="Nom du collègue ' + (i + 1) + '" autocomplete="off">' +
          '<input class="lmb-input" type="email" data-guest="' + i + '" data-k="email" value="' + esc(g.email || '') + '" placeholder="E-mail" aria-label="E-mail du collègue ' + (i + 1) + '" autocomplete="off"></div>';
      }
      return '<div class="lmb-seats"><div class="lmb-label" id="lmb-seats-l">Combien serez-vous à la démo ?</div>' +
        '<div class="lmb-seg" role="group" aria-labelledby="lmb-seats-l">' + opts5.map(function (k) {
          return '<button type="button" data-seats="' + k + '" aria-pressed="' + (k === Math.min(n, 5)) + '"' + (k === Math.min(n, 5) ? ' class="on"' : '') + '>' + (k === 1 ? 'Seul(e)' : k === 5 ? '5 et +' : k) + '</button>';
        }).join('') + '</div>' +
        (n > 1 ? '<div class="lmb-guests"><div class="lmb-label">Vos collègues <span>facultatif</span></div>' + rows + '</div>' : '') +
        '</div>';
    }

    /* ---------- Confirmation et gestion ---------- */
    function details(b) {
      return '<div class="lmb-kv"><div><span>Date</span><b>' + esc(b.label) + '</b></div><div><span>Durée</span><b>' + esc(S.cfg.page.duration) + ' minutes</b></div>' +
        '<div><span>Visio</span><b>' + (b.visio ? '<a href="' + esc(b.visio) + '" target="_blank" rel="noopener">' + esc(b.visio.replace(/^https:\/\//, '')) + '</a>' : 'Lien envoyé avant la démo') + '</b></div></div>';
    }
    function addToCal(b) {
      return '<div class="lmb-addcal"><a class="lmb-btn-line" href="' + esc(b.gcal) + '" target="_blank" rel="noopener">Ajouter à Google Agenda</a>' +
        '<a class="lmb-btn-line" href="' + esc(b.ics) + '">Apple Calendrier ou Outlook</a></div>';
    }
    function done() {
      var b = S.booking;
      return '<div class="lmb-done"><div class="lmb-bigcheck">' + ICON.check + '</div>' +
        '<div><h2 class="lmb-display">' + (S.moving ? 'Votre démo est déplacée.' : 'Votre démo est réservée.') + '</h2>' +
        '<p class="lmb-muted">' + (S.moving ? 'C’est noté, votre nouveau créneau est réservé.' : 'Merci pour votre intérêt. Votre créneau est réservé : nous vous écrivons personnellement pour vous envoyer le lien de visio.') + '</p></div>' +
        details(b) + addToCal(b) +
        '<p class="lmb-muted">Un empêchement ? <a href="' + esc(b.manage) + '">Reporter ou annuler</a> depuis ce lien : pensez à le garder.</p>' +
        (opts.onHome ? '<button type="button" class="lmb-btn-ink" data-home>Retour à l’accueil</button>' : '') + '</div>';
    }
    function manage() {
      var b = S.booking, past = Date.parse(b.start) < Date.now();
      if (b.status === 'annule') {
        return '<div class="lmb-done"><h2 class="lmb-display">Votre démo est annulée.</h2><p class="lmb-muted">Vous pouvez choisir un autre créneau quand vous le souhaitez.</p>' +
          '<a class="lmb-btn-red lmb-big" href="' + esc(b.demo) + '">Réserver un autre créneau</a></div>';
      }
      if (b.status !== 'confirme' || past) {
        return '<div class="lmb-done"><h2 class="lmb-display">Cette démo a eu lieu.</h2><p class="lmb-muted">Merci pour cet échange. Pour toute question, répondez simplement à notre e-mail.</p></div>';
      }
      return '<div class="lmb-done"><div><h2 class="lmb-display">Votre démo est prévue.</h2><p class="lmb-muted">Bonjour ' + esc(String(b.name || '').split(' ')[0]) + ', voici votre rendez-vous avec l’équipe LocMate.</p></div>' + details(b) + addToCal(b) +
        (S.error ? '<p class="lmb-err" role="alert">' + esc(S.error) + '</p>' : '') +
        (S.askCancel
          ? '<div class="lmb-confirm"><p>Annuler votre démo ? Le créneau sera libéré et vous pourrez en réserver un autre plus tard.</p><div class="lmb-row"><button type="button" class="lmb-btn-red" data-cancel-yes' + (S.busy ? ' disabled' : '') + '>Oui, annuler</button><button type="button" class="lmb-btn-line" data-cancel-no>Garder ma démo</button></div></div>'
          : '<div class="lmb-row"><button type="button" class="lmb-btn-ink" data-move>Choisir un autre créneau</button><button type="button" class="lmb-btn-line" data-cancel>Annuler la démo</button></div>') +
        '</div>';
    }

    /* ---------- Rendu ---------- */
    function render() {
      var body;
      if (S.view === 'loading') body = '<p class="lmb-muted lmb-pad">Chargement des disponibilités…</p>';
      else if (S.view === 'error') body = S.fatal
        ? '<div class="lmb-done"><h2 class="lmb-display">Ce lien n’est plus valable.</h2><p class="lmb-muted">Il a peut-être été remplacé par un e-mail plus récent. Vous pouvez choisir un nouveau créneau.</p><a class="lmb-btn-red lmb-big" href="' + esc(location.pathname) + '">Réserver une démo</a></div>'
        : '<div class="lmb-pad"><p class="lmb-err">Le calendrier ne répond pas. Vérifiez votre connexion puis réessayez.</p><button type="button" class="lmb-btn-ink" data-retry>Réessayer</button></div>';
      else if (S.view === 'cal') body = calendar();
      else if (S.view === 'form') body = form();
      else if (S.view === 'done') body = done();
      else body = manage();
      var wide = full && (S.cfg || S.view === 'error');
      var side = wide && S.cfg;
      root.innerHTML = '<div class="lmb' + (wide ? ' lmb-full' : '') + (wide && !side ? ' lmb-solo' : '') + '">' + (side ? aside() : '') +
        '<section class="lmb-main" aria-live="polite">' + body + '</section>' + (side ? stepsBlock() : '') + '</div>';
      bind();
    }
    function focusFirst(sel) { var el = $(sel, root); if (el) el.focus({ preventScroll: true }); }
    // Téléphone : l'écran suit chaque étape (horaires du jour choisi, formulaire, confirmation)
    function reveal(sel, onlyNarrow) {
      if (onlyNarrow && window.innerWidth > 860) return;
      var el = $(sel, root); if (!el) return;
      var top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.55) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    function bind() {
      $$('[data-day]', root).forEach(function (b) { b.onclick = function () { S.day = b.dataset.day; S.slot = ''; S.error = ''; render(); focusFirst('.lmb-slot'); reveal('.lmb-slots', true); }; });
      $$('[data-slot]', root).forEach(function (b) { b.onclick = function () { S.slot = b.dataset.slot; S.error = ''; render(); focusFirst('[data-go]'); }; });
      $$('[data-month]', root).forEach(function (b) { b.onclick = function () { var ms = months(), i = ms.indexOf(S.month) + +b.dataset.month; if (ms[i]) { S.month = ms[i]; render(); } }; });
      var more = $('[data-more]', root); if (more) more.onclick = function () { S.more++; more.disabled = true; load(true).then(function () { var d = (S.cfg.days || []).filter(function (x) { return !x.full && x.day > S.day; })[0]; if (d) { S.day = d.day; S.month = d.day.slice(0, 7); S.slot = ''; render(); } }).catch(fail); };
      var go = $('[data-go]', root); if (go) go.onclick = function () { if (S.moving) return confirmMove(); S.view = 'form'; S.error = ''; render(); reveal('.lmb-main'); var f = $('.lmb-input', root); if (f && !f.value) f.focus({ preventScroll: true }); else focusFirst('#lmb-phone'); };
      var back = $('[data-back]', root); if (back) back.onclick = function () { S.view = 'cal'; S.error = ''; render(); reveal('.lmb-main'); };
      var edit = $('[data-edit]', root); if (edit) edit.onclick = function () { keep(); S.edit = true; render(); focusFirst('#lmb-name'); };
      // Pas de <form> : dans la landing, le calendrier est déjà à l'intérieur du formulaire d'inscription.
      var sb = $('[data-submit]', root); if (sb) sb.onclick = submit;
      $$('[data-seats]', root).forEach(function (b) { b.onclick = function () { keep(); S.seats = +b.dataset.seats; render(); var g = $('[data-guest="0"]', root); if (g && S.seats > 1) g.focus(); }; });
      $$('.lmb-form .lmb-input', root).forEach(function (i) { i.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); submit(); } }; });
      var retry = $('[data-retry]', root); if (retry) retry.onclick = function () { S.view = 'loading'; render(); load().catch(fail); };
      var home = $('[data-home]', root); if (home) home.onclick = function () { opts.onHome(); };
      var mv = $('[data-move]', root); if (mv) mv.onclick = function () { S.moving = true; S.view = 'cal'; S.slot = ''; S.error = ''; render(); };
      var cn = $('[data-cancel]', root); if (cn) cn.onclick = function () { S.askCancel = true; render(); focusFirst('[data-cancel-no]'); };
      var no = $('[data-cancel-no]', root); if (no) no.onclick = function () { S.askCancel = false; render(); };
      var yes = $('[data-cancel-yes]', root); if (yes) yes.onclick = cancel;
    }
    function keep() {   // garde la saisie en cours
      var p = S.prefill || (S.prefill = {});
      ['name', 'agency', 'email', 'phone'].forEach(function (k) { var el = $('#lmb-' + k, root); if (el) p[k] = el.value.trim(); });
      $$('[data-guest]', root).forEach(function (el) { var i = +el.dataset.guest; S.guests[i] = S.guests[i] || {}; S.guests[i][el.dataset.k] = el.value.trim(); });
    }
    function submit() {
      if (S.busy) return;
      keep();
      var p = S.prefill, digits = (p.phone || '').replace(/\D/g, '');
      var miss = !p.name ? ['name', 'Indiquez votre nom et prénom.'] : !p.agency ? ['agency', 'Indiquez le nom de votre agence.']
        : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email || '') ? ['email', 'Indiquez une adresse e-mail valide.'] : digits.length < 8 ? ['phone', 'Indiquez votre numéro de téléphone.'] : null;
      var guests = S.guests.slice(0, Math.max(0, Math.min(S.seats, 5) - 1)).filter(function (g) { return g && (g.name || g.email); });
      if (!miss && guests.some(function (g) { return g.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(g.email); })) miss = ['guests', 'L’e-mail d’un collègue n’est pas valide.'];
      if (miss) { S.error = miss[1]; if (['phone', 'guests'].indexOf(miss[0]) < 0 && known()) S.edit = true; render(); focusFirst('#lmb-' + miss[0]); return; }
      S.busy = true; S.error = ''; render();
      post('/api/booking/book', { start: S.slot, lead: opts.lead || '', c: opts.c || '', name: p.name, first: p.first && p.name === [p.first, p.last].filter(Boolean).join(' ') ? p.first : '', last: p.first && p.name === [p.first, p.last].filter(Boolean).join(' ') ? p.last : '', agency: p.agency, email: p.email, phone: p.phone, seats: S.seats, guests: guests, source: opts.source || 'lien' })
        .then(function (j) { S.busy = false; S.booking = j.booking; S.view = 'done'; render(); focusFirst('.lmb-display'); reveal('.lmb-main'); if (opts.onBooked) opts.onBooked(j); })
        .catch(function (err) {
          S.busy = false; S.error = err.message || 'La réservation n’a pas abouti. Réessayez.';
          if (err.taken) { S.view = 'cal'; S.slot = ''; load(true).catch(fail); return; }
          if (err.field && ['phone', 'guests'].indexOf(err.field) < 0 && known()) S.edit = true;
          render(); if (err.field) focusFirst('#lmb-' + err.field);
        });
    }
    function confirmMove() {
      if (S.busy) return;
      S.busy = true; render();
      post('/api/booking/manage/' + encodeURIComponent(opts.rdv), { action: 'move', start: S.slot })
        .then(function (j) { S.busy = false; S.booking = j.booking; S.view = 'done'; render(); })
        .catch(function (err) { S.busy = false; S.error = err.message; S.slot = ''; load(true).catch(fail); });
    }
    function cancel() {
      S.busy = true; render();
      post('/api/booking/manage/' + encodeURIComponent(opts.rdv), { action: 'cancel' })
        .then(function (j) { S.busy = false; S.askCancel = false; S.booking = j.booking; render(); })
        .catch(function (err) { S.busy = false; S.error = err.message; render(); });
    }
    function fail(err) { S.fatal = err && err.error ? err.error : ''; S.view = 'error'; render(); }

    render();
    load().catch(fail);
    return { reload: function () { return load(true); } };
  }
  window.LocMateBooking = { mount: mount };
})();
