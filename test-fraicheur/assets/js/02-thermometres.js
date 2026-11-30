/* Section 02 : la vidéo des thermomètres se lance quand la section est visible, et s'arrête quand on la quitte.
   Muette, en boucle, sans son jamais. JS natif, aucune variable globale. Si l'utilisateur a demandé moins
   d'animations, la vidéo ne part pas toute seule : l'image d'attente reste, et les commandes s'affichent. */
(function () {
  var video = document.querySelector('.home-teck .ht-02-video');
  if (!video) return;
  video.muted = true;

  var moinsDeMouvement = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (moinsDeMouvement || !('IntersectionObserver' in window)) {
    video.controls = true;
    return;
  }

  // Le seuil se lit sur intersectionRatio : isIntersecting reste vrai tant qu'un seul pixel dépasse,
  // la vidéo ne s'arrêterait donc jamais en sortant de l'écran.
  var SEUIL = 0.35;
  var observateur = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (entree) {
      if (entree.intersectionRatio >= SEUIL) {
        var lecture = video.play();
        if (lecture && lecture.catch) lecture.catch(function () { video.controls = true; });
      } else {
        video.pause();
      }
    });
  }, { threshold: [0, SEUIL] });

  observateur.observe(video);
})();
