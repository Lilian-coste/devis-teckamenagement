/* Page « 3D face à la réalité » : JS natif, sans bibliothèque, sans variable globale.
   1. Le comparateur (repris de la section 08 de l'accueil) : souris (cliquer ou glisser), doigt (glisser à l'horizontale,
      un geste vertical fait défiler la page), clavier (le <input type="range"> reçoit les flèches, Origine et Fin).
   2. Le choix du plan de vue : des onglets ARIA (flèches, Origine, Fin).
   3. L'ouverture d'un projet depuis les cartes et le bouton retour, avec l'adresse #dansou, #parra, #ansart. */
(function () {
  var racine = document.querySelector('.home-teck');
  if (!racine) return;

  Array.prototype.forEach.call(racine.querySelectorAll('[data-v3-comparateur]'), function (boite) {
    var curseur = boite.querySelector('.v3-curseur');
    if (!curseur) return;
    function poser(valeur) {
      var v = Math.max(0, Math.min(100, valeur));
      boite.style.setProperty('--v3-position', v + '%');
      curseur.value = String(Math.round(v));
      curseur.setAttribute('aria-valuetext', Math.round(v) + ' % du visuel 3D');
    }
    function depuis(e) { var r = boite.getBoundingClientRect(); poser((e.clientX - r.left) / r.width * 100); }
    var etat = null;
    boite.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var doigt = e.pointerType !== 'mouse';
      etat = { id: e.pointerId, doigt: doigt, x: e.clientX, y: e.clientY, engage: !doigt };
      if (!doigt) { e.preventDefault(); boite.setPointerCapture(e.pointerId); depuis(e); curseur.focus({ preventScroll: true }); }
    });
    boite.addEventListener('pointermove', function (e) {
      if (!etat || e.pointerId !== etat.id) return;
      if (!etat.engage) {
        var dx = Math.abs(e.clientX - etat.x), dy = Math.abs(e.clientY - etat.y);
        if (dx < 6 || dx < dy) return;
        etat.engage = true; boite.setPointerCapture(e.pointerId);
      }
      depuis(e);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (type) {
      boite.addEventListener(type, function (e) {
        if (type === 'lostpointercapture' && e.target !== boite) return;
        if (etat && e.pointerId === etat.id) etat = null;
      });
    });
    curseur.addEventListener('input', function () { poser(Number(curseur.value)); });
    poser(Number(curseur.value));
  });

  Array.prototype.forEach.call(racine.querySelectorAll('[data-v3-choix]'), function (liste) {
    var onglets = Array.prototype.slice.call(liste.querySelectorAll('[role="tab"]'));
    function choisir(i, focus) {
      onglets.forEach(function (o, j) {
        var actif = i === j;
        o.setAttribute('aria-selected', actif ? 'true' : 'false');
        o.tabIndex = actif ? 0 : -1;
        var p = document.getElementById(o.getAttribute('aria-controls'));
        if (p) p.hidden = !actif;
      });
      if (focus) onglets[i].focus();
    }
    onglets.forEach(function (o, i) {
      o.addEventListener('click', function () { choisir(i, false); });
      o.addEventListener('keydown', function (e) {
        var n = onglets.length, j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % n;
        else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); choisir(j, true); }
      });
    });
  });

  var liste = document.getElementById('v3-liste');
  var retour = racine.querySelector('[data-v3-retour]');
  var projets = Array.prototype.slice.call(racine.querySelectorAll('.v3-projet'));
  function afficher(id) {
    var trouve = false;
    projets.forEach(function (p) { var ok = p.id === 'projet-' + id; p.hidden = !ok; if (ok) trouve = true; });
    liste.hidden = trouve;
    retour.hidden = !trouve;
    window.scrollTo(0, 0);
  }
  function depuisAdresse() { afficher((location.hash || '').replace('#', '')); }
  Array.prototype.forEach.call(racine.querySelectorAll('[data-v3-ouvrir]'), function (b) {
    b.addEventListener('click', function () { location.hash = b.getAttribute('data-v3-ouvrir'); });
  });
  retour.addEventListener('click', function () {
    if (history.pushState) { history.pushState(null, '', location.pathname + location.search); depuisAdresse(); }
    else { location.hash = ''; }
  });
  window.addEventListener('hashchange', depuisAdresse);
  window.addEventListener('popstate', depuisAdresse);
  depuisAdresse();
})();
