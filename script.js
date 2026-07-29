/* ==========================================================================
   LE FIDÉLIA — script.js
   Comportements, chacun expliqué et isolé dans sa propre fonction :
   1. Menu burger (ouverture du menu latéral mobile + calque d'arrière-plan)
   2. Fermeture du menu (clic sur un lien, clic sur le calque)
   3. Apparition progressive des blocs au défilement (IntersectionObserver)
   ========================================================================== */

/*
  fermerMenu()
  Fonction centrale qui referme le menu latéral mobile : utilisée à la fois
  quand on clique sur un lien de navigation et quand on clique sur le calque
  sombre derrière le menu. Regrouper la logique ici évite de la dupliquer.
*/
function fermerMenu() {
  const nav = document.getElementById('nav-principale');
  const burger = document.getElementById('burger');
  const overlay = document.getElementById('nav-overlay');
  if (!nav || !burger) return;

  nav.classList.remove('nav--ouvert');
  burger.classList.remove('burger--ouvert');
  burger.setAttribute('aria-expanded', 'false');

  if (overlay) {
    overlay.classList.remove('nav__overlay--visible');
  }

  // On réautorise le défilement de la page derrière le menu
  document.body.style.overflow = '';
}

/*
  initMenuBurger()
  Gère l'ouverture et la fermeture du menu latéral mobile au clic sur le
  bouton burger (qui se transforme visuellement en croix, voir style.css).
  Affiche/masque également le calque sombre en arrière-plan et bloque le
  défilement de la page tant que le menu est ouvert.
*/
function initMenuBurger() {
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav-principale');
  const overlay = document.getElementById('nav-overlay');

  if (!burger || !nav) return;

  burger.addEventListener('click', function () {
    const estOuvert = nav.classList.toggle('nav--ouvert');
    burger.classList.toggle('burger--ouvert', estOuvert);
    // aria-expanded prévient les lecteurs d'écran de l'état du menu
    burger.setAttribute('aria-expanded', estOuvert ? 'true' : 'false');

    if (overlay) {
      overlay.classList.toggle('nav__overlay--visible', estOuvert);
    }

    // Empêche la page de défiler derrière le menu latéral pendant qu'il est ouvert
    document.body.style.overflow = estOuvert ? 'hidden' : '';
  });
}

/*
  initFermetureAuClic()
  Referme le menu mobile automatiquement quand on clique sur un lien de
  navigation, pour éviter que le panneau reste ouvert après un défilement.
*/
function initFermetureAuClic() {
  const nav = document.getElementById('nav-principale');
  if (!nav) return;

  const liens = nav.querySelectorAll('.nav__lien');
  liens.forEach(function (lien) {
    lien.addEventListener('click', fermerMenu);
  });
}

/*
  initFermetureViaOverlay()
  Referme le menu latéral quand on clique en dehors de lui, sur le calque
  sombre affiché derrière (comportement classique d'un menu "off-canvas").
*/
function initFermetureViaOverlay() {
  const overlay = document.getElementById('nav-overlay');
  if (!overlay) return;

  overlay.addEventListener('click', fermerMenu);
}

/*
  initFermetureViaCroix()
  Referme le menu latéral au clic sur la croix dédiée affichée en haut du
  panneau mobile (bouton #nav-fermer).
*/
function initFermetureViaCroix() {
  const fermer = document.getElementById('nav-fermer');
  if (!fermer) return;

  fermer.addEventListener('click', fermerMenu);
}

/*
  initApparitionAuDefilement()
  Fait apparaître en fondu les blocs marqués ".anim-reveal" lorsqu'ils
  entrent dans la zone visible de l'écran, grâce à IntersectionObserver
  (plus performant qu'une écoute de l'évènement "scroll").
  Ne fait rien si l'utilisateur préfère limiter les animations
  (prefers-reduced-motion), auquel cas les blocs restent simplement visibles.
*/
function initApparitionAuDefilement() {
  const blocs = document.querySelectorAll('.anim-reveal');
  if (blocs.length === 0) return;

  const preferReduitAnimations = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (preferReduitAnimations) {
    blocs.forEach(function (bloc) {
      bloc.classList.add('anim-visible');
    });
    return;
  }

  const observateur = new IntersectionObserver(
    function (entrees) {
      entrees.forEach(function (entree) {
        if (entree.isIntersecting) {
          entree.target.classList.add('anim-visible');
          // Une fois apparu, on arrête d'observer ce bloc (l'animation ne se rejoue pas)
          observateur.unobserve(entree.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  blocs.forEach(function (bloc) {
    observateur.observe(bloc);
  });
}

// Point d'entrée : on attend que le DOM soit prêt avant d'attacher les événements
document.addEventListener('DOMContentLoaded', function () {
  initMenuBurger();
  initFermetureAuClic();
  initFermetureViaOverlay();
  initFermetureViaCroix();
  initApparitionAuDefilement();
});
