// iPhone, jeu ajouté à l'écran d'accueil (28 déc. 2026). Deux défauts d'iOS 26/27 que la page doit contourner :
// 1. icône installée avec une barre d'état transparente (jusqu'à la v0.319) : iOS donne une page plus courte que l'écran, d'une hauteur de barre d'état.
//    La bande qui manque en bas couvre déjà la barre de geste : la marge basse n'a plus à la compter (sinon double vide sous les menus).
// 2. iOS pose un flou sur le haut de l'écran, jusqu'à 38 px sous la barre d'état : rien de lisible ne doit s'y trouver.
// Icône installée depuis la v0.320 : barre d'état opaque, pas de bande ni de flou (#iostop, voir head.html).
(function () {
  if (navigator.standalone !== true) return; var H = document.documentElement;
  function f() {
    var p = document.createElement("div"); p.style.cssText = "position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top,0px)"; H.appendChild(p); var top = parseFloat(getComputedStyle(p).paddingTop) || 0; p.remove();
    var por = matchMedia("(orientation:portrait)").matches, gap = por && top > 10 ? Math.round(Math.max(screen.width, screen.height) - innerHeight) : 0; if (gap < 15 || gap > 90) gap = 0;
    var blur = por && top > 10 && window.CSS && CSS.supports && CSS.supports("anchor-name", "--a");
    H.style.setProperty("--gap", gap + "px"); H.style.setProperty("--sat", blur ? "calc(env(safe-area-inset-top,0px) + 32px)" : "env(safe-area-inset-top,0px)"); H.style.setProperty("--sab", gap ? "max(0px,calc(env(safe-area-inset-bottom,0px) - " + gap + "px))" : "env(safe-area-inset-bottom,0px)");
    H.classList.toggle("iosgap", gap > 0); H.classList.toggle("iosblur", !!blur);
  }
  f(); addEventListener("resize", f); addEventListener("load", f); addEventListener("orientationchange", function () { setTimeout(f, 300); });
})();
