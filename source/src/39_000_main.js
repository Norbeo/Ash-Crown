/* ═══════════════════════ Démarrage ═══════════════════════ */
if (HASWIN) {
  const boot = () => {
    sceneInit(); uiEvents(); tipEvents();
    artPreload();
    // l'installation hors connexion attend que le jeu soit affiché (elle prenait la moitié du réseau pendant le chargement)
    if (window.CC_SW && "serviceWorker" in navigator) { const reg = () => setTimeout(() => navigator.serviceWorker.register("sw.js").catch(() => { }), 2500); if (document.readyState === "complete") reg(); else addEventListener("load", reg, { once: true }); }
    go("title");
    document.addEventListener("pointerdown", () => { audioInit(); if (SND.ctx && SND.ctx.state !== "running" && !document.hidden) SND.ctx.resume(); /* « interrupted » sur iPhone après un appel */ if (!SND.mOn && S) musicPlay(UI.screen === "combat" ? "combat" : "bastion"); else if (!SND.mOn) musicPlay("titre"); }, { once: false });
  };
  const boot0 = () => { if (window.CC_PD && typeof pdInit === "function") pdInit().then(boot, boot); else boot(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot0); else boot0();
}
