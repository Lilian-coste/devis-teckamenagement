/* Section 03 : les trois avis. JS natif, aucune bibliothèque, aucune variable globale (contrainte de Séverine, 02/11).
   1. Sur téléphone, les points suivent l'avis affiché pendant le défilement horizontal natif (scroll-snap en CSS).
   2. Sur téléphone seulement, l'avis passe au suivant toutes les 4 s, et après le dernier revient au premier (Lilian, retour
      vidéo du 10/11, [00:02:53] à [00:03:08] : « Au bout de 4 secondes, faut que automatiquement, faut que l'avis, il change »).
      Comme les cartes de la section 05 : une copie des avis est posée à la suite du rail (invisible aux lecteurs d'écran, cachée
      dès 768 px par le CSS), pour qu'après le dernier avis le rail continue vers le premier sans revenir en arrière.
      Le passage s'arrête tant que le doigt est posé sur le rail, et ne tourne que si la section est à l'écran et l'onglet visible.
   3. Si la personne a demandé à son système de réduire les animations, rien ne bouge tout seul (comme le héros, 01-heros.js).
   4. Les points sont des boutons : un toucher sur un point amène cet avis (défilement doux), et les 4 s repartent de là
      (Lilian, 10/11, vers 19h). Un point vise toujours le vrai avis, jamais sa copie de fin de rail.
   Capture ?fige : l'état de départ, sans avancer. */
(function () {
  var section = document.getElementById('ht-03-avis');
  if (!section) return;
  var rail = section.querySelector('.ht-03-rail');
  var points = section.querySelectorAll('.ht-03-point');
  if (!rail || !points.length) return;
  var items = rail.querySelectorAll('.ht-03-item');
  var N = items.length;
  if (N < 2) return;

  var DELAI = 4000;
  var telephone = window.matchMedia('(max-width: 767px)');
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fige = document.documentElement.classList.contains('fige');
  var minuteur = 0, fin = 0, attente = 0, courant = 0, visible = false, touche = false;
  var largeur = window.innerWidth;

  // Les copies, seulement si le passage automatique peut tourner : avec « Réduire les animations », le rail reste celui d'avant
  if (!calme.matches) {
    for (var c = 0; c < N; c++) {
      var copie = items[c].cloneNode(true);
      copie.classList.add('ht-03-clone');
      copie.setAttribute('aria-hidden', 'true');
      copie.setAttribute('inert', '');
      rail.appendChild(copie);
    }
  }

  // L'écart entre deux avis (largeur d'une carte et son espacement), et le rang de l'avis calé à gauche
  function pas() { return items[1].getBoundingClientRect().left - items[0].getBoundingClientRect().left; }
  function rang() { var p = pas(); return p > 0 ? Math.round(rail.scrollLeft / p) : 0; }

  function marquer() {
    attente = 0;
    var i = ((rang() % N) + N) % N;
    courant = i;
    for (var k = 0; k < points.length; k++) {
      points[k].classList.toggle('est-actif', k === i);
      if (k === i) points[k].setAttribute('aria-current', 'true'); else points[k].removeAttribute('aria-current');
    }
  }

  // Un point touché : on va au vrai avis i, et le minuteur repart de là (même si l'avis était déjà affiché)
  function choisir(i) {
    var p = pas();
    if (!(p > 0)) return;
    clearTimeout(minuteur);
    rail.scrollTo({ left: i * p, behavior: calme.matches ? 'auto' : 'smooth' });
    programmer();
  }
  for (var b = 0; b < points.length; b++) {
    points[b].addEventListener('click', (function (i) { return function () { choisir(i); }; })(b));
  }

  function programmer() {
    clearTimeout(minuteur);
    if (fige || calme.matches || !telephone.matches || !visible || touche || document.hidden) return;
    minuteur = setTimeout(suivant, DELAI);
  }

  function suivant() {
    var p = pas();
    if (!(p > 0)) return;
    var cible = rang() + 1;
    if (cible >= rail.children.length) cible = 0;   // sans copies : on revient au premier
    rail.scrollTo({ left: cible * p, behavior: 'smooth' });
  }

  // Fin d'un défilement, au doigt ou automatique : si l'on est sur une copie, on revient sans bruit sur le vrai avis, puis on
  // relance les 4 s
  function arrivee() {
    fin = 0;
    var p = pas();
    if (p > 0 && rail.scrollLeft >= N * p - p / 2) rail.scrollLeft = rail.scrollLeft - N * p;
    marquer();
    programmer();
  }

  rail.addEventListener('scroll', function () {
    if (!attente) attente = requestAnimationFrame(marquer);
    clearTimeout(minuteur);
    clearTimeout(fin);
    fin = setTimeout(arrivee, 140);
  }, { passive: true });

  // Le doigt posé sur le rail arrête le passage ; il reprend 4 s après que le doigt s'est levé et que le rail s'est calé
  function poser() { touche = true; clearTimeout(minuteur); }
  function lever() {
    if (!touche) return;
    touche = false;
    clearTimeout(fin);
    fin = setTimeout(arrivee, 140);
  }
  rail.addEventListener('touchstart', poser, { passive: true });
  rail.addEventListener('touchend', lever, { passive: true });
  rail.addEventListener('touchcancel', lever, { passive: true });
  rail.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') poser(); });
  window.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') lever(); });

  // Le passage ne tourne que quand le rail est à l'écran, et jamais dans un onglet caché
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entrees) {
      visible = entrees[0].isIntersecting;
      programmer();
    }, { threshold: 0.5 }).observe(rail);
  } else {
    visible = true;
  }
  document.addEventListener('visibilitychange', programmer);

  function ecouter(requete) {
    if (requete.addEventListener) requete.addEventListener('change', programmer);
    else if (requete.addListener) requete.addListener(programmer);
  }
  ecouter(telephone);
  ecouter(calme);

  // Seul un changement de largeur recale le rail (la barre d'adresse de Safari change la hauteur, pas la largeur)
  window.addEventListener('resize', function () {
    if (window.innerWidth === largeur) return;
    largeur = window.innerWidth;
    var p = pas();
    if (p > 0) rail.scrollLeft = courant * p;
  });

  marquer();
  programmer();
})();
