// Lame d'ombre (voleur) : teinture réaliste (28 nov. 14 h 31, demande de l'utilisateur).
// Remplace la recoloration : on garde exactement les ombres et lumières de l'illustration,
// on teint seulement les tissus/cuirs avec une couleur sourde ; les noirs restent noirs, le métal garde son acier.
const CHROMA_DYE = /^$^/; // plus aucune image : toute la Lame d'ombre est refaite (6 déc.)
function chromaDye(im, name, P, key) {
  const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d"); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, W, H), d = D.data, SK = chromaSkinMask(d, W, H, false, name);
  const hsv = (h, s, v) => { h = ((h % 360) + 360) % 360; const i = Math.floor(h / 60) % 6, f = h / 60 - Math.floor(h / 60), p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f)); return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i]; };
  const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  let hue = P.p[0], sat = P.trial ? 0 : Math.min(.42, P.p[1] * .62), vk = P.trial ? .72 : Math.min(1.22, Math.max(.85, P.p[2])), M = P.m || [150, 150, 150], mk = (P.mk || .5) * .35;
  // 29 nov. : peste ≠ ivoire (vert-jaune maladif sombre) ; tenues « et or » : métal doré
  if (key === "peste") { hue = 72; sat = .34; vk = .88; }
  if (key === "ivoire") { sat = .1; vk = 1.28; }
  const GOLD = key === "epreuve" || key === "emeraude"; if (GOLD) { M = [214, 170, 78]; mk = .9; }
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue;
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0;
    // peau = seulement les pixels qui ont vraiment une teinte de peau (la capuche et le masque autour du visage sont teints, 29 nov.)
    if (SK[i >> 2] > .5) { const hh = mx === mn ? 0 : mx === r ? 60 * (((g - b) / (mx - mn) + 6) % 6) : mx === g ? 60 * ((b - r) / (mx - mn) + 2) : 60 * ((r - g) / (mx - mn) + 4); if (hh > 6 && hh < 40 && s > .15 && s < .65 && mx > .22) continue; }
    const metal = GOLD ? (1 - sm(.3, .45, s)) * sm(.26, .42, mx) : (1 - sm(.12, .25, s)) * sm(.38, .55, mx); // tenues « et or » : métal, os et filigranes dorés // reflets clairs et neutres = acier
    // tissu / cuir : on garde la luminosité, couleur sourde, rien sur les noirs profonds
    const v = Math.min(1, mx * vk), se = sat * sm(.03, .13, mx) * (1 - metal);
    const o = hsv(hue, se, v);
    let R = o[0], G = o[1], B = o[2];
    if (metal > 0 && GOLD) { const L = (r * .3 + g * .59 + b * .11) * 1.25; R = R * (1 - metal) + Math.min(1, M[0] / 255 * L) * metal; G = G * (1 - metal) + Math.min(1, M[1] / 255 * L) * metal; B = B * (1 - metal) + Math.min(1, M[2] / 255 * L) * metal; } else if (metal > 0) { R = R * (1 - metal) + (r * (1 - mk) + M[0] / 255 * mk * mx * 1.3) * metal; G = G * (1 - metal) + (g * (1 - mk) + M[1] / 255 * mk * mx * 1.3) * metal; B = B * (1 - metal) + (b * (1 - mk) + M[2] / 255 * mk * mx * 1.3) * metal; }
    d[i] = Math.min(255, R * 255); d[i + 1] = Math.min(255, G * 255); d[i + 2] = Math.min(255, B * 255);
  }
  x.putImageData(D, 0, 0); return cv;
}
{ const ca = chromaArt; chromaArt = function (im, name, key) {
    if (!key || !CHROMA_DYE.test(name || "")) return ca.apply(this, arguments);
    const O = (typeof OUTFITS !== "undefined" ? OUTFITS : []).find(o => o.k === key); if (!O || !O.pal) return ca.apply(this, arguments);
    const id = "dye|" + name + "|" + key; if (CHROMA_CACHE.has(id)) return CHROMA_CACHE.get(id);
    if (!im || !(im.naturalWidth || im.width)) return im;
    let o = im; try { o = chromaDye(im, name, O.pal, key); } catch (e) { return ca.apply(this, arguments); } CHROMA_CACHE.set(id, o); return o; }; }

// 3 déc. : sorcière repeinte en 3 couleurs (vert mousse = chapeau/cape, rouge sang = robe/corsage, bronze = métal).
// Chaque tenue remplace ces 3 couleurs par celles de sa palette du jeu (p = principale, a = accent, m = métal) ;
// ombres, plis et détails de l'illustration gardés ; peau, cheveux et cuir inchangés.
const HUEMAP = /^hero_(sorciere_(t\d+|druidesse(_t\d+)?|sorciere_noire(_t\d+)?)|berserker_(t\d+|ecorcheur(_t\d+)?|chef_guerre(_t\d+)?)|necromancien_(t\d+|liche(_t\d+)?|maitre_tombes(_t\d+)?)|exorciste_(t\d+|confesseur(_t\d+)?|penitent(_t\d+)?)|templier_(t\d+|bastion(_t\d+)?|inquisiteur(_t\d+)?)|revenant_(t\d+|spectre(_t\d+)?|seigneur_sang(_t\d+)?)|pretresse_(t\d+|sainte(_t\d+)?|martyre(_t\d+)?)|menestrel_(t\d+|heraut(_t\d+)?|chantre(_t\d+)?)|arbaletriere_(t\d+|tireuse_elite(_t\d+)?|chasseresse(_t\d+)?)|pyromancien_(t\d+|archimage(_t\d+)?|demoniste(_t\d+)?)|gardien_runes_(t\d+|thane_pierre(_t\d+)?|forge_tonnerre(_t\d+)?)|medecin_peste_(t\d+|chirurgien(_t\d+)?|apothicaire(_t\d+)?)|chasseur_sorcieres_(t\d+|purificateur(_t\d+)?|traqueur(_t\d+)?)|hallebardier_(t\d+|lansquenet(_t\d+)?|garde_roi(_t\d+)?)|ombre_(t\d+|assassin(_t\d+)?|ombre_sang(_t\d+)?))$/;
// teintes peintes des 2 zones : cape/chapeau et robe/corsage (Sorcière noire : bleu nuit + vert poison)
const HUEZ = n => /^hero_ombre_ombre_sang/.test(n) ? { c: 357, cw: [20, 11], r: 999, rw: [.1, 0], armor: .2, glow: .5, gs: .45, lift: 1.6 } : /^hero_ombre_assassin/.test(n) ? { c: 266, cw: [34, 20], r: 999, rw: [.1, 0], armor: .15, glow: .5, gs: .35, lift: 2.3 } : /^hero_ombre_t/.test(n) ? { c: 999, cw: [.1, 0], r: 350, rw: [24, 13], x: 186, xw: [22, 12], armor: .2, lift: 1.4 } : /garde_roi/.test(n) ? { c: 999, cw: [.1, 0], r: 225, rw: [22, 12], armor: .3, lift: 1.5 } : /lansquenet/.test(n) ? { c: 999, cw: [.1, 0], r: 354, rw: [14, 8], x: 38, xw: [10, 6], armor: .2, lift: 1.1 } : /^hero_hallebardier_t/.test(n) ? { c: 999, cw: [.1, 0], r: 42, rw: [12, 7], x: 205, xw: [18, 10], armor: .25, lift: 1.1 } : /traqueur/.test(n) ? { c: 999, cw: [.1, 0], r: 105, rw: [50, 30], x: 36, xw: [12, 7], armor: .2, lift: 2.4 } : /purificateur/.test(n) ? { c: 999, cw: [.1, 0], r: 26, rw: [12, 7], x: 358, xw: [12, 7], armor: .3, glow: .32, gs: .45, gh: 30, lift: 1.1 } : /^hero_chasseur_sorcieres_t/.test(n) ? { c: 999, cw: [.1, 0], r: 6, rw: [20, 12], x: 200, xw: [30, 16], armor: .25, lift: 1.5 } : /apothicaire/.test(n) ? { c: 999, cw: [.1, 0], r: 328, rw: [22, 12], x: 66, xw: [22, 12], armor: .25, glow: .17, gs: .3, gh: 85, lift: 1.3 } : /chirurgien/.test(n) ? { c: 999, cw: [.1, 0], r: 6, rw: [14, 8], armor: .38, lift: 1.3 } : /^hero_medecin_peste_t/.test(n) ? { c: 999, cw: [.1, 0], r: 28, rw: [14, 8], x: 135, xw: [34, 18], armor: .3, glow: .45, gs: .3, lift: 1.4 } : /forge_tonnerre/.test(n) ? { c: 999, cw: [.1, 0], r: 352, rw: [16, 9], armor: .3, glow: .4, gs: .15 } : /thane_pierre/.test(n) ? { c: 999, cw: [.1, 0], r: 30, rw: [16, 9], x: 74, xw: [14, 8], armor: .3, glow: .16, gs: .3, lift: 1.5 } : /^hero_gardien_runes_t/.test(n) ? { c: 999, cw: [.1, 0], r: 212, rw: [22, 12], x: 18, xw: [12, 7], armor: .22, glow: .26, gs: .12, lift: 1.7 } : /demoniste/.test(n) ? { c: 999, cw: [.1, 0], r: 286, rw: [24, 14], x: 356, xw: [14, 8], armor: .7, glow: .2, gs: .3 } : /archimage/.test(n) ? { c: 999, cw: [.1, 0], r: 18, rw: [14, 8], armor: .5, glow: .5 } : /^hero_pyromancien_t/.test(n) ? { c: 999, cw: [.1, 0], r: 356, rw: [17, 10], x: 25, xw: [9, 5], armor: .4, glow: .32 } : /chasseresse/.test(n) ? { c: 88, cw: [26, 15], r: 22, rw: [9, 5], x: 8, xw: [6, 4] } : /tireuse_elite/.test(n) ? { c: 222, cw: [26, 15], r: 352, rw: [18, 10], armor: .45 } : /^hero_arbaletriere_t/.test(n) ? { c: 200, cw: [26, 15], r: 22, rw: [16, 9], x: 76, xw: [22, 12] } : /chantre/.test(n) ? { c: 205, cw: [40, 25], r: 2, rw: [16, 9], armor: .6 } : /heraut/.test(n) ? { c: 37, cw: [12, 7], r: 208, rw: [24, 13] } : /^hero_menestrel_t/.test(n) ? { c: 125, cw: [40, 25], r: 355, rw: [18, 10], x: 32, xw: [8, 4] } : /martyre/.test(n) ? { c: 356, cw: [16, 9], r: 305, rw: [20, 11] } : /sainte/.test(n) ? { c: 210, cw: [26, 15], r: 999, rw: [0.1, 0] } : /^hero_pretresse_/.test(n) ? { c: 218, cw: [26, 15], r: 999, rw: [0.1, 0] } : /seigneur_sang/.test(n) ? { c: 352, cw: [18, 10], r: 999, rw: [0.1, 0], x: 40, xw: [12, 6], armor: .3 } : /spectre/.test(n) ? { c: 210, cw: [30, 18], r: 999, rw: [0.1, 0], armor: .3 } : /^hero_revenant_/.test(n) ? { c: 185, cw: [26, 15], r: 210, rw: [0.1, 0], x: 20, xw: [12, 6], armor: .25 } : /inquisiteur/.test(n) ? { c: 2, cw: [20, 11], r: 999, rw: [0.1, 0], x: 290, xw: [34, 20], split: .32 } : /bastion/.test(n) ? { c: 218, cw: [26, 15], r: 210, rw: [0.1, 0], x: 36, xw: [12, 6] } : /^hero_templier_/.test(n) ? { c: 6, cw: [15, 9], r: 224, rw: [24, 13], x: 40, xw: [10, 5] } : /penitent/.test(n) ? { c: 352, cw: [18, 9], r: 222, rw: [26, 14], x: 44, xw: [12, 6], armor: /_t(8|9|10)$/.test(n) ? .55 : .35 } : /confesseur/.test(n) ? { c: 355, cw: [20, 10], r: 190, rw: [30, 18] } : /^hero_exorciste_/.test(n) ? { c: 224, cw: [24, 13], r: 272, rw: [26, 14], x: 352, xw: [18, 9] } : /maitre_tombes/.test(n) ? { c: 95, cw: [45, 28], r: 24, rw: [14, 8], x: 42, xw: [12, 6] } : /liche/.test(n) ? { c: 282, cw: [34, 20], r: 226, rw: [32, 18] } : /^hero_necromancien_/.test(n) ? { c: 112, cw: [40, 24], r: 282, rw: [32, 18], x: 355, xw: [20, 10] } : /chef_guerre/.test(n) ? { c: 224, cw: [30, 18], r: 160, rw: [34, 20], x: 356, xw: [16, 8] } : /ecorcheur/.test(n) ? { c: 356, cw: [18, 9], r: 182, rw: [30, 18], x: 262, xw: [42, 26] } : /^hero_berserker_/.test(n) ? { c: 354, cw: [18, 9], r: 222, rw: [34, 20], x: 150, xw: [34, 20] } : /sorciere_noire/.test(n) ? { c: 222, cw: [40, 26], r: 78, rw: [30, 18] } : { c: 92, cw: [52, 34], r: 354, rw: [34, 18] };
// couples cape/chapeau + robe/corsage, fidèles au thème de chaque tenue du jeu
const BERS_SETS = {
  deuil: { cape: [150, .45, 1.1], robe: [30, .45, 1.05], sash: [90, .35, 1.0] }, sang: { cape: [354, .62, 1.15], robe: [0, .1, .75], sash: [40, .5, 1.05] },
  nuit: { cape: [225, .55, 1.15], robe: [265, .4, 1.05], sash: [200, .25, 1.2] }, givre: { cape: [205, .3, 1.45], robe: [230, .18, 1.25], sash: [190, .15, 1.5] },
  cendre: { cape: [28, .07, 1.05], robe: [18, .65, 1.1], sash: [0, .5, .9] }, peste: { cape: [72, .35, 1.05], robe: [285, .38, 1.05], sash: [40, .2, 1.0] },
  ivoire: { cape: [40, .12, 1.75], robe: [210, .2, 1.2], sash: [30, .25, 1.3] }, emeraude: { cape: [160, .5, 1.15], robe: [0, 0, .7], sash: [44, .55, 1.15] },
  maitre: { cape: [282, .52, 1.15], robe: [300, .18, .8], sash: [44, .55, 1.1] }, epreuve: { cape: [0, 0, .6], robe: [0, 0, .5], sash: [44, .6, 1.1] } };
const SORC_PAIRS = {
  deuil: { cape: [150, .45, 1.1], robe: [28, .45, 1.05] }, sang: { cape: [354, .6, 1.15], robe: [0, .12, .8] },
  nuit: { cape: [225, .55, 1.15], robe: [270, .4, 1.05] }, givre: { cape: [205, .3, 1.45], robe: [235, .18, 1.25] },
  cendre: { cape: [28, .07, 1.05], robe: [18, .65, 1.1] }, peste: { cape: [72, .35, 1.05], robe: [285, .38, 1.05] },
  ivoire: { cape: [40, .12, 1.75], robe: [210, .2, 1.2] }, emeraude: { cape: [160, .5, 1.15], robe: [0, 0, .7] },
  maitre: { cape: [282, .52, 1.15], robe: [300, .18, .8] }, epreuve: { cape: [0, 0, .6], robe: [0, 0, .55] } };
function chromaMap(im, name, P, key) {
  const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d"); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, W, H), d = D.data, SK = chromaSkinMask(d, W, H, false, name);
  const hsv = (h, s, v) => { h = ((h % 360) + 360) % 360; const i = Math.floor(h / 60) % 6, f = h / 60 - Math.floor(h / 60), p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f)); return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i]; };
  const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const ad = (a, b) => { const z = Math.abs(a - b) % 360; return z > 180 ? 360 - z : z; };
  const SP = (/berserker|necromancien|exorciste|templier|revenant|pretresse|menestrel|arbaletriere|pyromancien|gardien_runes|medecin_peste|chasseur_sorcieres|hallebardier|ombre_t|ombre_assassin|ombre_ombre_sang/.test(name) ? BERS_SETS : SORC_PAIRS)[key] || {}, A3 = SP.sash, tr = !!P.trial, A1 = SP.cape || P.p, A2 = SP.robe || P.a, M = P.m, ml = Math.max(.05, (M[0] * .3 + M[1] * .59 + M[2] * .11) / 255), GOLD = !!P.goldHi || key === "emeraude";
  const ZH = HUEZ(name); // une seule fois par image (avant : à chaque pixel)
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue; const sk = SK[i >> 2]; if (sk > .999) continue;
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), dd = Math.max(mx - mn, 1e-6), s = mx ? (mx - mn) / mx : 0;
    let h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h *= 60; if (h < 0) h += 360;
    let wG = sm(ZH.cw[0], ZH.cw[1], ad(h, ZH.c)) * sm(.1, .2, s) * sm(.04, .08, mx); let wR = sm(ZH.rw[0], ZH.rw[1], ad(h, ZH.r)) * sm(.14, .28, s) * sm(.03, .07, mx) * (1 - sm(.55, .75, mx) * sm(10, 22, ad(h, ZH.r)));
    if (ZH.split) { const dk = 1 - sm(ZH.split - .07, ZH.split + .07, mx); wR = Math.max(wR, wG * dk); wG *= 1 - dk; }
    let wX = ZH.x != null ? sm(ZH.xw[0], ZH.xw[1], ad(h, ZH.x)) * sm(.14, .26, s) * sm(.03, .07, mx) : 0;
    const wM = (1 - wG) * (1 - wR) * (1 - wX) * sm(12, 6, Math.max(0, Math.abs(h - 36) - 14)) * sm(.32, .48, mx) * sm(.2, .35, s);
    if (ZH.glow) { const g = 1 - sm(ZH.glow, ZH.glow + .12, mx) * sm(ZH.gs || .5, (ZH.gs || .5) + .15, s) * (ZH.gh != null ? 1 - sm(25, 40, ad(h, ZH.gh)) : 1); wG *= g; wR *= g; wX *= g; } // feu et runes lumineuses gardent leur couleur
    const wT0 = 0, wT = Math.max(wG, wR, wM, wX); if (wT < .02 && !ZH.armor) continue;
    // couleur cible : même clarté que l'original (plis et ombres gardés), teinte et saturation de la tenue
    const cloth = (C, w) => { const v = Math.min(1, mx * (C[2] || 1) * 1.05 * (ZH.lift || 1)), c = hsv(C[0], Math.min(.85, (C[1] || 0) * (.6 + .6 * s) * (ZH.lift ? 1.35 : 1)), v); return c; };
    let R = r, G = g, B = b;
    if (wG > .02) { const c = cloth(A1); R = R * (1 - wG) + c[0] * wG; G = G * (1 - wG) + c[1] * wG; B = B * (1 - wG) + c[2] * wG; }
    if (wR > .02) { const c = cloth(ZH.c === 999 ? A1 : A2); /* 6 déc. : sans zone de cape, le tissu principal prend la couleur vive de la tenue */ R = R * (1 - wR) + c[0] * wR; G = G * (1 - wR) + c[1] * wR; B = B * (1 - wR) + c[2] * wR; }
    if (wX > .02 && A3) { const c = cloth(A3); R = R * (1 - wX) + c[0] * wX; G = G * (1 - wX) + c[1] * wX; B = B * (1 - wX) + c[2] * wX; }
    // 4 déc. : armure de fer noir du Pénitent légèrement teintée de la couleur de la tenue (gris neutres, reflets gardés)
    if (ZH.armor && wT < .3 && s < .22 && mx > .06 && mx < .7) { const c = cloth([A1[0], Math.min(.55, (A1[1] || 0) * 1.1 + .12), 1.1]), k = ZH.armor * (1 - sm(.45, .7, mx)) * (1 - Math.max(wG, wR, wX)); R = R * (1 - k) + c[0] * k; G = G * (1 - k) + c[1] * k; B = B * (1 - k) + c[2] * k; }
    if (wM > .02) { const L = r * .3 + g * .59 + b * .11, t = [0, 1, 2].map(z => Math.min(1, L * M[z] / 255 / ml * (GOLD ? 1.1 : 1))), k = wM * .8; R = R * (1 - k) + t[0] * k; G = G * (1 - k) + t[1] * k; B = B * (1 - k) + t[2] * k; }
    if (sk > 0) { R = R * (1 - sk) + r * sk; G = G * (1 - sk) + g * sk; B = B * (1 - sk) + b * sk; }
    d[i] = Math.min(255, R * 255); d[i + 1] = Math.min(255, G * 255); d[i + 2] = Math.min(255, B * 255);
  }
  x.putImageData(D, 0, 0); cv.naturalWidth = W; cv.naturalHeight = H; return cv;
}
{ const ca = chromaArt; chromaArt = function (im, name, key) {
    if (!key || !HUEMAP.test(name || "")) return ca.apply(this, arguments);
    const O = (typeof OUTFITS !== "undefined" ? OUTFITS : []).find(o => o.k === key); if (!O || !O.pal) return ca.apply(this, arguments);
    const id = "map|" + name + "|" + key; if (CHROMA_CACHE.has(id)) return CHROMA_CACHE.get(id);
    if (!im || !(im.naturalWidth || im.width)) return im;
    let o = im; try { o = chromaMap(im, name, O.pal, key); } catch (e) { return ca.apply(this, arguments); } CHROMA_CACHE.set(id, o); return o; }; }
