// ===== Vignettes rapides (27 déc. 2026, v0.319) =====
// Avant : chaque portrait passait par un sprite géant (jusqu'à 2 600 px de haut) relu pixel par pixel, tout d'un bloc : 0,4 à 0,9 s d'écran figé sur un téléphone moyen.
// Maintenant : l'illustration est dessinée directement dans la vignette (silhouette mesurée une fois sur une copie de 260 px), et les vignettes se remplissent par petits paquets.
const ARTMISS = { n: 0 }; // image demandée mais pas encore arrivée : la vignette respire en attendant
function artFit(c, im, o = {}) { // toute la silhouette tient dans la vignette, pieds en bas
  const b = artBox(im); if (!b) return false; const pad = o.pad == null ? 6 : o.pad, s = Math.min((c.width - pad * 2) / b.w, (c.height - pad * 2) / b.h), w = b.w * s, h = b.h * s;
  const T = o.hue ? mkCanvas(c.width, c.height) : c, x = c.width <= 260 ? rctx(T) : T.getContext("2d"); x.save(); x.imageSmoothingQuality = "high"; if (o.flip) { x.translate(c.width, 0); x.scale(-1, 1); }
  x.drawImage(im, b.x, b.y, b.w, b.h, (c.width - w) / 2, c.height - pad - h, w, h); x.restore();
  if (o.hue) { const y = c.width <= 260 ? rctx(c) : c.getContext("2d"); hueWash(x, T.width, T.height, o.hue); // recoloration : les ombres restent, puis on retrouve le contour d'origine
    x.globalCompositeOperation = "destination-in"; x.save(); if (o.flip) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(im, b.x, b.y, b.w, b.h, (c.width - w) / 2, c.height - pad - h, w, h); x.restore(); y.drawImage(T, 0, 0); cvFree(T); }
  return true;
}
function heroArtOf(L) { let im = heroArt(L); if (!im) return null; const nm = heroShownName(L); if (L.outfit && typeof chromaArt === "function") im = chromaArt(im, nm, L.outfit) || im; return { im, nm }; }
{ const p0 = paintHero; paintHero = function (c, h, full) { if (!full) return p0(c, h, full); const L = heroLook(h), A = heroArtOf(L); if (!A) { ARTMISS.n++; return p0(c, h, full); }
    const H = Math.round(c.width * 1.25); if (c.height !== H) c.height = H; if (!artFit(c, A.im, { flip: ART_FLIP.has(A.nm), hue: L.tint, pad: Math.round(c.width * .05) })) p0(c, h, full); }; }
paintPet = function (c, id, evo) { const P = PETS[id] || {}, k = P.artOf || id, n = "pet_" + k + (evo ? "_evo" : ""), im = artImg(n), i2 = im || artImg("pet_" + k); if (!i2) ARTMISS.n++; if (i2 && artFit(c, i2, { flip: ART_FLIP.has(im ? n : "pet_" + k), hue: P.hue }) && c.width <= 260) crisp(c, .25); };
paintMon = function (c, key) { const M = MONSTERS[key] || {}, n = "mon_" + (M.art || key), im = artImg(n); if (!im && artHas(n)) ARTMISS.n++; if (im && artFit(c, im, { flip: ART_FLIP.has(n), hue: M.hue }) && c.width <= 260) crisp(c, .25); };
// densité d'écran : on lit toutes les tailles, puis on écrit (avant, chaque vignette forçait une mise en page)
function cvSharpAll(L) {
  const d = Math.min(3, (window.devicePixelRatio || 1) * (window.VPK || 1)), J = [];
  for (const c of L) { if (c._sharp) continue; c._sharp = 1; const cw = c.clientWidth, st = cw ? "" : getComputedStyle(c).width, shown = cw || (st === "auto" ? c.width : parseFloat(st) || c.width), f = Math.min(3, shown * d / c.width, 900 / c.width); if (f > 1.08) J.push([c, f, cw, shown, st]); }
  for (const [c, f] of J) { const w = Math.round(c.width * f), h = Math.round(c.height * f); c.width = w; c.height = h; }
  const W = J.map(([c, , cw, , st]) => cw ? Math.abs(c.clientWidth - cw) > 1 : st === "auto"); J.forEach(([c, , , shown], i) => { if (W[i]) c.style.width = shown + "px"; });
}
// remplissage : ce qui est à l'écran d'abord, 40 ms au plus d'un coup ; le reste suit, image par image
const FILLQ = []; let fillOn = 0;
function fillOne(c, fn) { ARTMISS.n = 0; try { fn(c, c.dataset.cv); } catch (e) { console.error(e); } c.classList.toggle("wait", ARTMISS.n > 0); }
function fillStep() { const t0 = performance.now(); while (FILLQ.length && performance.now() - t0 < 9) { const [c, fn] = FILLQ.shift(); if (c.isConnected) fillOne(c, fn); } if (FILLQ.length) requestAnimationFrame(fillStep); else fillOn = 0; }
fillCanvases = function (root, fn) {
  const L = [...root.querySelectorAll("canvas[data-cv]")]; cvSharpAll(L); const r = ART_REPAINT.find(e => e[0] === root); if (r) r[1] = fn; else ART_REPAINT.push([root, fn]);
  if (L.length < 3) return L.forEach(c => fillOne(c, fn));
  const H = innerHeight, near = [], far = []; for (const c of L) { const b = c.getBoundingClientRect(); (b.width && b.top < H && b.bottom > 0 ? near : far).push(c); }
  const t0 = performance.now(); for (const c of near) if (performance.now() - t0 < 40) fillOne(c, fn); else FILLQ.push([c, fn]);
  fillLater(far, fn); if (FILLQ.length && !fillOn) { fillOn = 1; requestAnimationFrame(fillStep); }
};
// 31 déc. : une vignette hors de l'écran (page longue, rubrique repliée) n'est peinte, et son image demandée, qu'au moment où elle approche.
// Avant, le bestiaire réclamait 150 illustrations d'un coup, la première visible servie en dernier.
const FILLIO = new WeakMap();
function fillLater(L, fn) {
  if (!L.length) return; if (typeof IntersectionObserver === "undefined") { for (const c of L) FILLQ.push([c, fn]); return; }
  let r = L[0].parentElement; while (r && r !== document.body && !(/auto|scroll/.test(getComputedStyle(r).overflowY) && r.scrollHeight > r.clientHeight + 4)) r = r.parentElement; const box = r && r !== document.body && r !== document.documentElement ? r : null, k = box || document.body;
  let io = FILLIO.get(k); if (!io) { io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const c = e.target; io.unobserve(c); if (c._io) { FILLQ.push([c, c._io]); c._io = 0; } } if (FILLQ.length && !fillOn) { fillOn = 1; requestAnimationFrame(fillStep); } }, { root: box, rootMargin: "600px 0px" }); FILLIO.set(k, io); }
  for (const c of L) { c._io = fn; io.observe(c); }
}
// on change d'écran : ce que l'ancien attendait encore repasse au fond
{ const g0 = go; go = function () { if (PIC.hot.length > 4) { for (const n of PIC.hot) if (PIC.img[n]) PIC.img[n].want = 0; PIC.queue.unshift(...PIC.hot.splice(0)); } return g0.apply(this, arguments); }; }
// page d'un héros : ses voisins sont décodés d'avance, le glissement ne marque plus d'arrêt
{ const m0 = SCREENS.hero.mount; SCREENS.hero.mount = function () { const r = m0 && m0.apply(this, arguments), h = heroById(UI.arg); if (h) setTimeout(() => { if (UI.screen !== "hero" || UI.arg !== h.id) return; const N = [1, -1].map(d => heroSide(h, d)).filter(Boolean); artDecode(N.map(n => heroArtName(heroLook(n))), 3000); N.forEach(n => { try { heroCanvas(n, 80); } catch (e) { } }); }, 450); return r; }; }
// mesures sur une copie réduite : relire l'image entière coûtait plus cher que la dessiner
function smallAlpha(src, x, y, w, h, max = 200) { const k = Math.min(1, max / Math.max(w, h)), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)), c = document.createElement("canvas"); c.width = W; c.height = H; const q = c.getContext("2d", { willReadFrequently: true }); q.drawImage(src, x, y, w, h, 0, 0, W, H); return { d: q.getImageData(0, 0, W, H).data, W, H, kx: w / W, ky: h / H }; }
bodyBox = function (cv, b, ratio) {
  if (!b || b.w <= b.h * ratio) return b; const k = "nb" + ratio; if (cv[k]) return cv[k]; const A = smallAlpha(cv, b.x, b.y, b.w, b.h), col = new Float32Array(A.W); let tot = 0;
  for (let y = 0; y < A.H; y++) { const wy = y < A.H * .7 ? 1 : .3; for (let x = 0; x < A.W; x++) if (A.d[(y * A.W + x) * 4 + 3] > 120) { col[x] += wy; tot += wy; } }
  let acc = 0, cx = A.W / 2; for (let x = 0; x < A.W; x++) { acc += col[x]; if (acc >= tot / 2) { cx = x; break; } }
  const w = Math.round(b.h * ratio), x0 = Math.max(0, Math.min(b.w - w, Math.round(cx * A.kx - w / 2))); return cv[k] = { x: b.x + x0, y: b.y, w, h: b.h };
};
cropDraw = function (src, W, pad) {
  const A = smallAlpha(src, 0, 0, src.width, src.height), out = document.createElement("canvas"); let x0 = A.W, y0 = A.H, x1 = -1, y1 = -1; out.width = out.height = W;
  for (let y = 0; y < A.H; y++) for (let x = 0; x < A.W; x++) if (A.d[(y * A.W + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const o = rctx(out); if (x1 < x0) return out; const bx = x0 * A.kx, by = y0 * A.ky, bw = (x1 - x0 + 1) * A.kx, bh = (y1 - y0 + 1) * A.ky, sc = Math.min((W - pad * 2) / bw, (W - pad * 2) / bh);
  o.imageSmoothingQuality = "high"; o.drawImage(src, bx, by, bw, bh, (W - bw * sc) / 2, (W - bh * sc) / 2, bw * sc, bh * sc); return out;
};
// au Bastion, pendant les temps morts : icônes de l'équipement porté et bustes des héros prêts avant d'ouvrir la Forge ou la Compagnie
let warmAt = 0;
function warmBastion() {
  if (!S || Date.now() - warmAt < 60000) return; warmAt = Date.now(); const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(() => f({ timeRemaining: () => 8 }), 60);
  const H = heroOrder().slice(0, 12), J = H.flatMap(h => Object.values(h.gear || {}).filter(Boolean).map(it => () => itemArt(it))).concat(H.map(h => () => { const c = heroCanvas(h, 144); return c; }), ((S.daily && S.daily.merchant && S.daily.merchant.key === S.daily.key && S.daily.merchant.items) || []).map(o => () => itemArt(o.it)), [...(S.inv || [])].sort((a, b) => b.rar - a.rar).slice(0, 12).map(it => () => itemArt(it)));
  const step = D => { if (!S || UI.screen !== "bastion") return; do { const f = J.shift(); if (!f) return; try { f(); } catch (e) { } } while (D.timeRemaining() > 10); idle(step); }; sheetsWarm().then(() => idle(step));
}
{ const m0 = SCREENS.bastion.mount; SCREENS.bastion.mount = function () { const r = m0 && m0.apply(this, arguments); setTimeout(() => { if (UI.screen === "bastion") warmBastion(); }, 1800); return r; }; }
