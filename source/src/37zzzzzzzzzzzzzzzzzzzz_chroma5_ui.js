// Lame d'ombre (voleur) : teinture réaliste (28 nov. 14 h 31, demande de l'utilisateur).
// Remplace la recoloration : on garde exactement les ombres et lumières de l'illustration,
// on teint seulement les tissus/cuirs avec une couleur sourde ; les noirs restent noirs, le métal garde son acier.
const CHROMA_DYE = /^hero_/;
function chromaDye(im, name, P, key) {
  const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d"); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, W, H), d = D.data, SK = chromaSkinMask(d, W, H, /berserker/.test(name), name);
  const hsv = (h, s, v) => { h = ((h % 360) + 360) % 360; const i = Math.floor(h / 60) % 6, f = h / 60 - Math.floor(h / 60), p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f)); return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i]; };
  const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  // 3 déc. : une teinte nette par tenue (P.dye), appliquée aussi aux tissus très sombres (chapeau, capuche, cape) ; seul « Noir et or » garde le noir
  const Y = P.dye || { h: P.p[0], s: Math.min(.5, P.p[1] * .7), v: 1, g: .8, f: .06 };
  const hue = Y.h, sat = P.trial ? 0 : Y.s, vk = P.trial ? .72 : Y.v, gam = Y.g || .8, flo = P.trial ? 0 : (Y.f == null ? .06 : Y.f), M = Y.m || P.m || [150, 150, 150], mk = (Y.mk != null ? Y.mk : (P.mk || .5)) * .35;
  const GOLD = !!Y.gold || key === "epreuve";
  const GM = GOLD ? [214, 170, 78] : M;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue;
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0;
    // peau : seulement les pixels qui ont vraiment une teinte de peau claire (capuche, masque, chapeau sombres sont teints)
    if (SK[i >> 2] > .5) { const hh = mx === mn ? 0 : mx === r ? 60 * (((g - b) / (mx - mn) + 6) % 6) : mx === g ? 60 * ((b - r) / (mx - mn) + 2) : 60 * ((r - g) / (mx - mn) + 4); if (hh > 6 && hh < 40 && s > .15 && s < .5 && mx > .2) continue; }
    const metal = GOLD ? (1 - sm(.3, .45, s)) * sm(.26, .42, mx) : (1 - sm(.12, .25, s)) * sm(.38, .55, mx); // reflets clairs et neutres = métal
    const v = Math.min(1, (flo + (1 - flo) * Math.pow(mx, gam)) * vk), se = sat * sm(.0, .07, mx) * (1 - metal);
    const o = hsv(hue, se, v); let R = o[0], G = o[1], B = o[2];
    if (metal > 0) { const L = r * .3 + g * .59 + b * .11, ml = Math.max(.05, (GM[0] * .3 + GM[1] * .59 + GM[2] * .11) / 255), k = GOLD ? metal : metal * Math.min(1, mk * 2.2);
      const t = [0, 1, 2].map(z => Math.min(1, L * (GOLD ? 1.25 : 1) * GM[z] / 255 / (GOLD ? 1 : ml))); R = R * (1 - k) + t[0] * k; G = G * (1 - k) + t[1] * k; B = B * (1 - k) + t[2] * k; }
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
