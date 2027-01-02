// ===== Petits portraits nets (24 déc. 2026) =====
// Avant : le buste était agrandi depuis une petite version du personnage, et la tête de la frise ne faisait que 48 px.
// Maintenant : tout portrait est découpé directement dans l'illustration d'origine (800 px de haut), puis légèrement accentué.
const FACE_BOX = new WeakMap(); // silhouette de chaque illustration, en parts de l'image
function artBox(im) {
  let b = FACE_BOX.get(im); if (b) return b; const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, h = 260, w = Math.max(1, Math.round(W * h / H)), c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 20) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  b = x1 < 0 ? null : { x: x0 / w * W, y: y0 / h * H, w: (x1 - x0 + 1) / w * W, h: (y1 - y0 + 1) / h * H }; if (b) FACE_BOX.set(im, b); return b;
}
// accentuation douce ; les bords transparents ne comptent pas (sinon liseré clair)
const rctx = c => c.getContext("2d", { willReadFrequently: true }); // petit canevas relu pixel par pixel : gardé en mémoire simple, sans aller-retour avec la carte graphique
function crisp(cv, k = .4) {
  try { const w = cv.width, h = cv.height, x = cv.getContext("2d"), I = x.getImageData(0, 0, w, h), s = I.data, o = new Uint8ClampedArray(s), W = w * 4;
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const p = (j * w + i) * 4; if (s[p + 3] < 200) continue;
      for (let c = 0; c < 3; c++) { const v = s[p + c], a = s[p - 1] < 200 ? v : s[p - 4 + c], b = s[p + 7] < 200 ? v : s[p + 4 + c], u = s[p - W + 3] < 200 ? v : s[p - W + c], d = s[p + W + 3] < 200 ? v : s[p + W + c]; o[p + c] = v + k * (v - (a + b + u + d) / 4); } }
    I.data.set(o); x.putImageData(I, 0, 0); } catch (e) { } return cv;
}
// buste d'un héros, visage repéré dans art/hface.json
function heroBust(L, size) {
  const nm = heroShownName(L), F = window.ART_HFACE && window.ART_HFACE[nm]; let im = artImg(nm); if (!im || !F) return null;
  if (L.outfit && typeof chromaArt === "function") im = chromaArt(im, nm, L.outfit) || im; const b = artBox(im); if (!b) return null;
  const fh = b.h * (1 - (F[1] - .06)), span = fh * .4, top = b.y + F[1] * b.h - span * .42, left = b.x + F[0] * b.w - span / 2, cv = mkCanvas(size, size), x = rctx(cv); x.imageSmoothingQuality = "high";
  x.save(); if (ART_FLIP.has(nm)) { x.translate(size, 0); x.scale(-1, 1); } x.drawImage(im, left, top, span, span, 0, 0, size, size); x.restore();
  if (L.tint) { const cp = mkCanvas(size, size); cp.getContext("2d").drawImage(cv, 0, 0); x.save(); hueWash(x, size, size, L.tint); x.globalCompositeOperation = "destination-in"; x.drawImage(cp, 0, 0); x.restore(); }
  return crisp(cv, size < span ? .45 : .3);
}
{ const hc = heroCanvas; heroCanvas = function (h, size = 96, full = false) {
    if (full) return hc.apply(this, arguments); const L = heroLook(h), key = L.key + size + "N"; let src = PORT_CACHE[key];
    if (!src) { try { src = heroBust(L, size); } catch (e) { src = null; } if (!src) return hc.apply(this, arguments);
      const x = src.getContext("2d"), g = x.createLinearGradient(0, size * .78, 0, size); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.75)"); x.globalCompositeOperation = "destination-out"; x.fillStyle = g; x.fillRect(0, size * .78, size, size * .22); x.globalCompositeOperation = "source-over"; PORT_CACHE[key] = src; }
    const out = document.createElement("canvas"); out.width = src.width; out.height = src.height; out.className = "port"; out.getContext("2d").drawImage(src, 0, 0); return out; }; }
// têtes de la frise de combat et des listes : 144 px au lieu de 48 (héros) ou 128
const FACE_HD = 144, faceCv = () => { const c = document.createElement("canvas"); c.width = c.height = FACE_HD; return c; };
artFace = function (n, bg) {
  const F = window.ART_FACE ? window.ART_FACE[n] : null, im = F && artImg(n); if (!im) return null; if (FACE_URL[n]) return FACE_URL[n];
  try { const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, s = F[2] * H, c = faceCv(), x = rctx(c); x.imageSmoothingQuality = "high"; x.fillStyle = bg; x.fillRect(0, 0, FACE_HD, FACE_HD);
    x.save(); if (/^(pet|hero)_/.test(n) && ART_FLIP.has(n)) { x.translate(FACE_HD, 0); x.scale(-1, 1); } x.drawImage(im, F[0] * W - s / 2, F[1] * H - s / 2, s, s, 0, 0, FACE_HD, FACE_HD); x.restore();
    return FACE_URL[n] = crisp(c, .4).toDataURL(); } catch (e) { console.warn("face", n, e.message); return null; }
};
{ const uf = unitFace; unitFace = function (u) {
    if (u.side === "h") { const h = u.hid && heroById(u.hid), L = h && heroLook(h); if (L) { CB.faces = CB.faces || {}; const k = "N" + L.key; if (CB.faces[k]) return CB.faces[k];
        try { const b = heroBust(L, FACE_HD); if (b) { const c = faceCv(), x = c.getContext("2d"); x.fillStyle = "#1a2416"; x.fillRect(0, 0, FACE_HD, FACE_HD); x.drawImage(b, 0, 0); return CB.faces[k] = c.toDataURL(); } } catch (e) { console.warn("face", e.message); } } }
    return uf.apply(this, arguments); }; }
// compagnons et monstres dans les listes : dessinés assez grands pour remplir la vignette sans agrandissement
paintPet = function (c, id, evo) { const ph = (PET_H[(PETS[id] && PETS[id].artOf) || id] || 100) * (evo ? 1.25 : 1), sp = petSprite(id, { evo }, 0, Math.min(6, Math.max(c.width / 160, c.height / ph, c.width / (evo ? 150 : 120)))); if (!sp.blank) { fitSprite(c, sp); crisp(c, .25); } };
paintMon = function (c, key) { const M = MONSTERS[key], big = (M.sz || 1) > 1, sp = monSprite(key, {}, 0, Math.min(4, Math.max(c.width / (big ? 330 : 250), c.height / (MON_H[M.art || key] || (big ? 335 : 190))))); if (!sp.blank) { fitSprite(c, sp, true); crisp(c, .25); } };
