// L'outil peut être servi à la racine (adresse sslip.io) ou sous /outil/ (https://locmate.app/outil/, que les pare-feu d'entreprise laissent passer).
// Sous /outil/, les appels au serveur qui partent de la racine (« /api/… ») reçoivent ce préfixe.
(function () {
  var B = location.pathname.indexOf('/outil/') === 0 || location.pathname === '/outil' ? '/outil' : '';
  window.LM_BASE = B;
  if (!B) return;
  var fix = function (u) { return typeof u === 'string' && u.charAt(0) === '/' && u.charAt(1) !== '/' && u.indexOf(B + '/') !== 0 ? B + u : u; };
  var f = window.fetch;
  if (f) window.fetch = function (u, o) { return f.call(this, fix(u), o); };
  var E = window.EventSource;
  if (E) { window.EventSource = function (u, o) { return new E(fix(u), o); }; window.EventSource.prototype = E.prototype; }
  // Liens qui partent de la racine, générés par les pages
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="/"]');
    if (a) a.setAttribute('href', fix(a.getAttribute('href')));
  }, true);
})();
