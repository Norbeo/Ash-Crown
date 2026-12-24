// ===== Animations des personnages en combat (16 déc. 2026) =====
// Aucune nouvelle illustration : chaque image est déformée à l'affichage.
// Repos : respiration (le buste se soulève), tissus qui ondulent, léger balancement.
// Attaque : élan propre à l'arme (lourde, rapide, tir, sort). Coup reçu : recul, écrasement.
// Mort : le personnage s'affaisse et se dissout en cendres, du haut vers le bas.
// Effets de classe : particules propres à chaque classe quand elle agit.

const ANIM_WPN = {
  masse: "lourd", marteau: "lourd", hache: "lourd", espadon: "lourd", hallebarde: "lourd", faux: "lourd",
  dagues: "vif", rapiere: "vif", faucille: "vif",
  arbalete: "tir",
  grimoire: "sort", baton: "sort", croix: "sort", encensoir: "sort", luth: "sort",
};
const ANIM_STRIPS = 22;

function animStyle(u) {
  if (u.side === "h") return ANIM_WPN[(CLASSES[u.cls] || {}).wpn] || "lourd";
  return (u.sz || 1) > 1 ? "lourd" : "monstre";
}
const _ease = p => p < 0 ? 0 : p > 1 ? 1 : p * p * (3 - 2 * p);
function _bump(s, peak) { s = clamp(s, 0, 1); return s < peak ? _ease(s / peak) : 1 - _ease((s - peak) / (1 - peak)); }

// Pose du moment : penchée (cisaillement, haut du corps vers l'avant = +x), écrasement, soulèvement
function animPose(u, v, pose, t) {
  const st = animStyle(u), ph = (u.uid.length * 1.7 + (u.uid.charCodeAt(u.uid.length - 1) || 0) * .37);
  const o = { lean: 0, sx: 1, sy: 1, lift: 0, breath: 0, rip: 1, trail: 0 };
  // respiration et balancement, toujours un peu présents
  const big = (u.sz || 1) > 1;
  o.breath = Math.sin(t * (big ? 1.5 : 2.1) + ph) * (big ? .018 : .014);
  o.lean = Math.sin(t * 1.05 + ph * 1.3) * .012;
  if (pose === "agony") { o.breath = Math.sin(t * 1.4 + ph) * .028; o.lean = .05 + Math.sin(t * 1.4 + ph) * .015; o.sy = .97; o.rip = .5; }
  const pt = Math.max(0, v.pt || 0);
  if (pose === "windup") {
    const s = 1 - pt / .25, k = _ease(s * 1.4);
    if (st === "lourd") { o.lean -= .2 * k; o.sy = 1 - .05 * k; o.sx = 1 + .03 * k; }
    else if (st === "vif") { o.lean -= .08 * k; o.sy = 1 - .06 * k; }
    else if (st === "tir") { o.lean -= .03 * k; }
    else { o.lean -= .1 * k; o.sy = 1 - .04 * k; }
  } else if (pose === "strike") {
    const dur = v.ptMax || .5, s = 1 - pt / dur;
    if (st === "lourd") { const p = _bump(s, .22); o.lean += .3 * p; o.sy = 1 - .07 * p; o.sx = 1 + .07 * p; o.trail = p; }
    else if (st === "vif") { const p = Math.abs(Math.sin(s * Math.PI * 2)) * (1 - s * .5); o.lean += .16 * p; o.sx = 1 + .06 * p; o.sy = 1 - .03 * p; o.trail = p; }
    else if (st === "tir") { const p = _bump(s, .1); o.lean -= .1 * p; o.sy = 1 - .02 * p; o.lift = 0; }
    else if (st === "sort") { const p = _bump(s, .3); o.lift = 10 * p; o.sy = 1 + .04 * p; o.lean -= .04 * p; }
    else { const p = _bump(s, .25); o.lean += .22 * p; o.sx = 1 + .06 * p; o.sy = 1 - .05 * p; o.trail = p; }
  } else if (pose === "cast" || pose === "buff") {
    const dur = v.ptMax || .6, s = 1 - pt / dur, p = _bump(s, .3);
    o.lift = (pose === "cast" ? 12 : 7) * p; o.sy = 1 + .045 * p; o.lean -= .05 * p; o.rip = 1 + 1.5 * p;
  } else if (pose === "guard" || pose === "brace") { o.lean -= .06; o.sy = .96; o.sx = 1.02;
  } else if (pose === "dodge") { o.lean -= .24; o.sy = .97;
  } else if (pose === "hurt") {
    const k = clamp(pt / .35, 0, 1), heavy = Math.abs(v.kick || 0) > 20;
    o.lean -= (heavy ? .22 : .15) * k; o.sy = 1 - (heavy ? .07 : .05) * k; o.sx = 1 + .03 * k;
    o.lean += Math.sin(t * 60) * .02 * k; // tremblement
  }
  return o;
}

// Dessin d'une image par bandes horizontales (respiration + ondulation des tissus), composé hors écran
// pour éviter les filets entre les bandes ; dissolution par un masque dégradé ; éclair blanc à l'impact.
let ANIM_OC = null;
function warpDraw(x, sp, o, t, ph, die, alpha, flash) {
  const W = sp.width, H = sp.height, ay = Math.min(sp.ay, H), ax = sp.ax;
  if (!W || !H || sp.blank || ay < 20) { x.globalAlpha = alpha; x.drawImage(sp, -ax, -sp.ay); return; }
  const pad = Math.ceil(H * .06) + 4, cw = W + pad * 2, ch = H + pad * 2;
  if (!ANIM_OC) ANIM_OC = mkCanvas(cw, ch);
  const oc = ANIM_OC; if (oc.width < cw || oc.height < ch) { oc.width = Math.max(oc.width, cw); oc.height = Math.max(oc.height, ch); }
  const c = oc.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, cw, ch);
  c.translate(pad + ax, pad + ay);
  const n = ANIM_STRIPS, span = ay, A = span * .006 * o.rip;
  const g = hN => _ease((hN - .3) / .5); // la respiration soulève surtout le buste et la tête
  const yOf = yS => -(ay - yS) * (1 + o.breath * g((ay - yS) / span));
  for (let i = 0; i < n; i++) {
    const y0 = span * i / n, y1 = span * (i + 1) / n, hm = (ay - (y0 + y1) / 2) / span;
    const dx = A * Math.sin(t * 1.9 + hm * 5.5 + ph) * Math.sin(clamp((hm - .06) / .78, 0, 1) * Math.PI);
    const d0 = yOf(y0), d1 = yOf(y1);
    c.drawImage(sp, 0, y0, W, y1 - y0 + (i < n - 1 ? .8 : 0), -ax + dx, d0, W, d1 - d0 + (i < n - 1 ? .8 : 0));
  }
  if (H > ay + .5) c.drawImage(sp, 0, ay, W, H - ay, -ax, 0, W, H - ay);
  if (die > 0) { // dissolution : tout ce qui est au-dessus de la ligne s'efface en fondu
    const cut = 1.05 - die * 1.25, yc = -span * cut, gr = c.createLinearGradient(0, yc - span * .16, 0, yc);
    gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    c.globalCompositeOperation = "destination-out"; c.fillStyle = gr; c.fillRect(-ax - pad, -ay - pad, cw, ch);
    if (die > .55) { c.globalAlpha = (die - .55) / .45; c.fillStyle = "#000"; c.fillRect(-ax - pad, -ay - pad, cw, ch); c.globalAlpha = 1; }
  }
  if (flash > 0) { c.globalCompositeOperation = "source-atop"; c.globalAlpha = Math.min(1, flash) * .85; c.fillStyle = "#fff6e8"; c.fillRect(-ax - pad, -ay - pad, cw, ch); c.globalAlpha = 1; }
  c.globalCompositeOperation = "source-over";
  x.globalAlpha = alpha; x.drawImage(oc, 0, 0, cw, ch, -ax - pad, -ay - pad, cw, ch);
}

// Remplace le dessin simple de l'unité (appelé par drawCombat, origine aux pieds, regard vers +x)
function drawUnitBody(x, u, v, sp, pose, t) {
  const o = animPose(u, v, pose, t), ph = u.uid.length * 1.3;
  const die = v.dying ? clamp(1 - v.a, 0, 1) : 0, base = v.dying ? 1 : v.a;
  if (die > 0) { x.scale(1 + .06 * die, 1 - .14 * die); ashFx(u, v, die); }
  x.translate(0, -o.lift * CB.scale * (sp.hd || 1));
  x.transform(1, 0, -o.lean, 1, 0, 0); // cisaillement : les pieds restent au sol
  x.scale(o.sx, o.sy);
  if (o.trail > .05 && !S.opts.calm) { // traînée de l'élan
    for (const [d, a] of [[-34, .16], [-18, .28]]) { x.globalAlpha = base * a * o.trail; x.drawImage(sp, -sp.ax + d * CB.scale * (sp.hd || 1), -sp.ay); }
  }
  warpDraw(x, sp, o, t, ph, die, base, (v.flash || 0) * .75);
}

// Cendres et braises qui s'envolent de la ligne de dissolution
function ashFx(u, v, die) {
  if (die >= .98 || Math.random() > .75) return;
  const h = 190 * CB.scale * ((u.sz || 1) > 1 ? 1.4 : 1), y = v.y - h * clamp(1.05 - die * 1.25, 0, 1);
  for (let i = 0; i < 2; i++) {
    const ember = Math.random() < .35;
    CB.fx.push({ x: v.x + (Math.random() - .5) * 70 * CB.scale, y, vx: (Math.random() - .5) * 40 + (u.side === "e" ? 20 : -20), vy: -40 - Math.random() * 70, g: -30, r: (ember ? 2.2 : 2.6) * (.6 + Math.random() * .6), col: ember ? "#ff9a40" : "#3a302a", t: 0, life: .9 + Math.random() * .7, add: ember });
  }
}

// Particules propres à chaque classe quand elle agit
const CLASS_FX = {
  templier: ["#ffe09a", "holy"], pretresse: ["#fff0b8", "holy"], exorciste: ["#f4f0d0", "holy"],
  pyromancien: ["#ff7a2a", "fire"], necromancien: ["#8aff9a", "soul"], gardien_runes: ["#7ac8ff", "rune"],
  medecin_peste: ["#a8d860", "puff"], sorciere: ["#9ad870", "leaf"], menestrel: ["#c8a0ff", "note"],
  berserker: ["#d0201a", "blood"], lame_ombre: ["#5a3a7a", "smoke"], arbaletriere: ["#e8d8b0", "spark"],
  chasseur_sorcieres: ["#d8e0f0", "spark"], hallebardier: ["#e0e0e8", "spark"], revenant: ["#9ab8d8", "soul"],
};
function classFxOf(cls) { if (CLASS_FX[cls]) return CLASS_FX[cls]; const k = Object.keys(CLASS_FX).find(c => cls && cls.indexOf(c) === 0); return k ? CLASS_FX[k] : null; }
function animActFx(u, v, e) {
  if (!u || !v || u.side !== "h") return; const cf = classFxOf(u.cls); if (!cf) return;
  const [col, kind] = cf, s = CB.scale, cx = v.x, cy = v.y - 100 * s, n = e.ult ? 2 : 1;
  for (let r = 0; r < n; r++) {
    if (kind === "holy") burst(cx, cy - 20 * s, col, 14, { up: 120, g: -60, sp: 90, life: .9, r: 2.5 });
    else if (kind === "fire") burst(cx + 20 * s, cy, col, 18, { up: 160, g: -120, sp: 110, life: .7, r: 3.2 });
    else if (kind === "soul") burst(cx, cy, col, 12, { up: 90, g: -50, sp: 70, life: 1.1, r: 3 });
    else if (kind === "rune") burst(cx, cy - 10 * s, col, 12, { up: 60, g: 0, sp: 130, life: .8, r: 2.6 });
    else if (kind === "puff") burst(cx, cy, col, 10, { up: 40, g: -20, sp: 60, life: 1.2, r: 4, add: false });
    else if (kind === "leaf") burst(cx, cy, col, 10, { up: 80, g: 60, sp: 110, life: 1, r: 2.6, add: false });
    else if (kind === "note") burst(cx, cy - 30 * s, col, 10, { up: 100, g: -40, sp: 80, life: 1, r: 2.8 });
    else if (kind === "blood") burst(cx + 30 * s, cy + 10 * s, col, 14, { up: 120, g: 420, sp: 160, life: .6, r: 2.4, add: false });
    else if (kind === "smoke") burst(cx, cy + 20 * s, col, 14, { up: 30, g: -15, sp: 90, life: .9, r: 4, add: false });
    else burst(cx + 30 * s, cy, col, 10, { up: 60, g: 200, sp: 200, life: .4, r: 2 });
  }
}
