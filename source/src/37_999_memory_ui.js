// ===== Mémoire (31 déc. 2026, v0.352) =====
// Un téléphone ferme une page trop lourde sans prévenir. On rend donc ce que l'écran suivant n'utilisera pas :
// au Bastion, tout ce que le combat a préparé (sprites, découpes animées, grands canevas) ; en combat, les bâtiments et le ciel du Bastion. Tout se refait tout seul au retour.
const MEM = { t: 0 };
function memCombat() { // hors du combat et de la carte
  if (typeof CB !== "undefined" && !CB.B) { for (const id in CB.vis) if (CB.vis[id]) dropCache(CB.vis[id].cache || {}); CB.vis = {}; CB.petCache = null; }
  if (typeof CUT !== "undefined" && CUT.m) dropCache(CUT.m);
  if (typeof fxFree === "function") fxFree();
  if (ANIM_OC) { cvFree(ANIM_OC); ANIM_OC = null; }
  poseDrop();
}
function memHub() { for (const D of [BLD_CACHE, BLD_FIT]) for (const k in D) { cvFree(D[k]); delete D[k]; } if (typeof SKY !== "undefined" && SKY.key) { if (SKY.cv) cvFree(SKY.cv); SKY.cv = null; SKY.key = null; } }
{ const g0 = go; go = function (scr) { const r = g0.apply(this, arguments); clearTimeout(MEM.t); try { if (scr === "bastion" || scr === "heroes" || scr === "codex") MEM.t = setTimeout(() => { if (["bastion", "heroes", "codex"].includes(UI.screen)) memCombat(); }, 1800); else if (scr === "combat") MEM.t = setTimeout(() => { if (UI.screen === "combat") memHub(); }, 2500); } catch (e) { } return r; }; }
