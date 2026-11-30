/* Section 04 : au doigt, un appui sur le bandeau presse le met en pause, un second le relance (comportement du quiz,
   Lilian, 24/08/2026). Seulement au toucher : à la souris, c'est le survol qui met en pause (CSS). JS natif, IIFE. */
(function () {
  var bandeau = document.querySelector('.home-teck .ht-04-bandeau');
  var piste = bandeau && bandeau.querySelector('.ht-04-piste');
  if (!piste) return;
  bandeau.addEventListener('pointerup', function (e) {
    if (e.pointerType === 'touch') piste.classList.toggle('est-en-pause');
  });
})();
