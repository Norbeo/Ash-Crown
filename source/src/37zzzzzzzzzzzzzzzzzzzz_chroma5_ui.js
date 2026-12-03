// Lame d'ombre (voleur) : teinture réaliste (28 nov. 14 h 31, demande de l'utilisateur).
// Remplace la recoloration : on garde exactement les ombres et lumières de l'illustration,
// on teint seulement les tissus/cuirs avec une couleur sourde ; les noirs restent noirs, le métal garde son acier.
const CHROMA_DYE = /^hero_ombre_/;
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

// 3 déc. : tenues de la sorcière par zones — on garde l'illustration d'origine (ombres, matières, détails)
// et on pose 3 couleurs sourdes (chapeau, cape, robe/corsage) + une teinte de métal ; la peau ne change pas.
const ZONE_OUT = {
  sorciere: {
    deuil:    { hat: [105, .45], cape: [145, .42], body: [30, .38], m: [170, 140, 95] },
    sang:     { hat: [0, .25], cape: [352, .55], body: [25, .35], m: [190, 150, 90] },
    nuit:     { hat: [228, .5], cape: [222, .5], body: [268, .35], m: [185, 195, 215] },
    givre:    { hat: [205, .25, 1.35], cape: [198, .3, 1.3], body: [228, .22, 1.15], m: [215, 228, 240] },
    cendre:   { hat: [20, .12], cape: [18, .62], body: [358, .42], m: [95, 85, 78] },
    peste:    { hat: [70, .4], cape: [58, .42], body: [285, .35], m: [145, 140, 125] },
    ivoire:   { hat: [40, .1, 1.5], cape: [40, .12, 1.55], body: [210, .18, 1.1], m: [225, 210, 165] },
    emeraude: { hat: [155, .5], cape: [158, .5], body: [0, 0, .8], m: [215, 175, 85], gold: 1 },
    maitre:   { hat: [282, .5], cape: [280, .5], body: [330, .3], m: [200, 205, 218] },
    epreuve:  { hat: [0, 0, .8], cape: [0, 0, .75], body: [0, 0, .8], m: [214, 170, 78], gold: 1 } } };
function chromaZones(im, name, Z) {
  const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d"); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, W, H), d = D.data, SK = chromaSkinMask(d, W, H, false, name);
  const hsv = (h, s, v) => { h = ((h % 360) + 360) % 360; const i = Math.floor(h / 60) % 6, f = h / 60 - Math.floor(h / 60), p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f)); return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i]; };
  const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  // repères : visage (art/skin.json) → bas du chapeau ; axe du corps → cape sur les côtés
  const ZS = (window.ART_SKIN || {})[name], face = ZS && ZS[0];
  const hatY = face ? (face[1] - face[3] * .4) * H : H * .2;
  let x0 = W, x1 = 0; for (let y = (H * .55) | 0; y < H * .8; y += 2) for (let xx = 0; xx < W; xx += 2) if (d[(y * W + xx) * 4 + 3] > 120) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; }
  const CX = (x0 + x1) / 2, HW = Math.max(1, (x1 - x0) / 2);
  const M = Z.m, ml = Math.max(.05, (M[0] * .3 + M[1] * .59 + M[2] * .11) / 255);
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue; const p = i >> 2, px = p % W, py = (p / W) | 0, sk = SK[p];
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0, L = r * .3 + g * .59 + b * .11;
    if (sk > .999) continue;
    // métal / reflets clairs peu saturés → teinte de métal, détails gardés
    const metal = (1 - sm(.18, .32, s)) * sm(.3, .5, mx);
    // zone : chapeau (haut, au-dessus du visage, sur toute la largeur du bord), cape (côtés), robe (centre)
    const yw = sm(hatY - H * .015, hatY + H * .015, py), side = sm(.32, .55, Math.abs(px - CX) / HW);
    const mix = (A, B, t) => [A[0] + (((B[0] - A[0] + 540) % 360) - 180) * t, A[1] + (B[1] - A[1]) * t, (A[2] || 1) + ((B[2] || 1) - (A[2] || 1)) * t];
    const zc = mix(Z.hat, mix(Z.body, Z.cape, side), yw);
    // couleur douce : on garde la clarté d'origine, saturation modérée, rien de criard ; mélange partiel avec l'original
    const v = Math.min(1, (.03 + Math.pow(mx, .85)) * zc[2] * 1.22), o = hsv(zc[0], Math.min(.85, zc[1] * 1.45) * sm(.02, .1, mx), v);
    const k = .9 * (1 - metal);
    let R = r * (1 - k) + o[0] * k, G = g * (1 - k) + o[1] * k, B = b * (1 - k) + o[2] * k;
    if (metal > 0) { const t = [0, 1, 2].map(z => Math.min(1, L * (Z.gold ? 1.2 : 1) * M[z] / 255 / (Z.gold ? .75 : ml))); const mk = metal * (Z.gold ? .85 : .55); R = R * (1 - mk) + t[0] * mk; G = G * (1 - mk) + t[1] * mk; B = B * (1 - mk) + t[2] * mk; }
    if (sk > 0) { R = R * (1 - sk) + r * sk; G = G * (1 - sk) + g * sk; B = B * (1 - sk) + b * sk; }
    d[i] = Math.min(255, R * 255); d[i + 1] = Math.min(255, G * 255); d[i + 2] = Math.min(255, B * 255);
  }
  x.putImageData(D, 0, 0); cv.naturalWidth = W; cv.naturalHeight = H; return cv;
}
{ const ca = chromaArt; chromaArt = function (im, name, key) {
    const m = /^hero_([a-z_]+?)_t\d+$/.exec(name || ""), Z = m && key && ZONE_OUT[m[1]] && ZONE_OUT[m[1]][key];
    if (!Z) return ca.apply(this, arguments);
    const id = "zone|" + name + "|" + key; if (CHROMA_CACHE.has(id)) return CHROMA_CACHE.get(id);
    if (!im || !(im.naturalWidth || im.width)) return im;
    let o = im; try { o = chromaZones(im, name, Z); } catch (e) { return ca.apply(this, arguments); } CHROMA_CACHE.set(id, o); return o; }; }
