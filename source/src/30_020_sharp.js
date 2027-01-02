// ===== Netteté (23 déc. 2026) =====
// Avant : décors dessinés dans un cadre fixe de 1280 × 720 puis étirés, densité d'écran plafonnée à 2,
// vignettes, compagnon et héros du Bastion dessinés sans tenir compte de la densité → tout paraissait pixellisé.
const SHARP = { max: 2.75, slow: 0, n: 0 };
// densité de dessin de la scène : celle de l'écran, bornée par un budget de pixels (fluidité) et par l'adaptation automatique
function sceneDpr() {
  const d = (window.devicePixelRatio || 1) * (window.VPK || 1), px = innerWidth * innerHeight;
  return Math.max(Math.min(d, 1), Math.min(d, SHARP.max, Math.max(Math.min(d, 1.5), Math.sqrt(5.2e6 / Math.max(1, px)))));
}
// décor à la résolution réellement affichée (16/9, au plus la taille de l'illustration) ; 3 décors gardés en mémoire
const SHARP_BG = [];
function paintScene(id) {
  const need = Math.max(SC.w, SC.h * 16 / 9) * (SC.dpr || 1), w = Math.round(clamp(need, 1280, 2560) / 16) * 16, h = w * 9 / 16, cv = paintRegion(id, w, h), k = id + w + "x" + h;
  if (BG_CACHE[k]) { const i = SHARP_BG.indexOf(k); if (i !== SHARP_BG.length - 1 || i < 0) { if (i >= 0) SHARP_BG.splice(i, 1); SHARP_BG.push(k);
    while (SHARP_BG.length > 3) { const o = SHARP_BG.shift(); if (BG_CACHE[o]) { cvFree(BG_CACHE[o]); delete BG_CACHE[o]; } } } }
  return cv;
}
// vignette : même taille à l'écran, mais dessinée à la densité de l'écran
function cvSharp(c) {
  if (c._sharp) return; c._sharp = 1;
  const d = Math.min(3, (window.devicePixelRatio || 1) * (window.VPK || 1)), cw = c.clientWidth, st = getComputedStyle(c), shown = cw || (st.width === "auto" ? c.width : parseFloat(st.width) || c.width);
  const f = Math.min(3, shown * d / c.width, 900 / c.width); if (!(f > 1.08)) return;
  c.width = Math.round(c.width * f); c.height = Math.round(c.height * f);
  if (cw ? Math.abs(c.clientWidth - cw) > 1 : st.width === "auto") c.style.width = shown + "px";
}
// appareil trop lent en combat : on redescend la densité d'un cran (une seule fois par palier)
setInterval(() => { if (document.hidden || typeof CB === "undefined" || UI.screen !== "combat" || SC.dpr <= 1.5) { SHARP.slow = 0; return; }
  let n = 0; const t0 = performance.now(), f = () => { n++; const e = performance.now() - t0; if (e < 1000) return requestAnimationFrame(f); if (document.hidden) return;
    if (n / e * 1000 < 27) { if (++SHARP.slow >= 3) { SHARP.slow = 0; SHARP.max = Math.max(1.5, SC.dpr - .5); dispatchEvent(new Event("resize")); } } else SHARP.slow = 0; };
  requestAnimationFrame(f); }, 4000);
