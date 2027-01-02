/* ═══════════════════════ Entrée en scène des ultimes (30 déc.) ═══════════════════════
   À l'ultime d'un héros et au changement de phase d'un gardien, son buste traverse l'écran dans une bande oblique, avec le nom du coup et le cri de guerre. Même durée que l'ancien bandeau : aucun temps ajouté.
   Le buste vient de l'illustration d'origine (tenue, livrée et palier compris). Sans illustration, l'ancien bandeau (35_000) reste. */
const CUT = { m: {} };
// buste découpé une fois : hauteur h en pixels d'écran ; rend { c, w, h } ou null
function cutArt(u, h, glowCol) {
  let im, F, nm, flip = false, tint = null, col = null, span; const R = window; const L = u.side === "h" && u.hid && heroById(u.hid) ? heroLook(heroById(u.hid)) : null;
  if (L) { nm = heroShownName(L); im = artImg(nm); F = (R.ART_HFACE || {})[nm]; if (!im || !F) return null; if (L.outfit && typeof chromaArt === "function") im = chromaArt(im, nm, L.outfit) || im; flip = ART_FLIP.has(nm); tint = L.tint; }
  else { const M = MONSTERS[u.key]; if (u.side === "h" || !M) return null; nm = "mon_" + (M.art || u.key); im = artImg(nm); F = (R.ART_FACE || {})[nm]; if (!im || !F) return null; col = M.hue || null; }
  const key = (L ? L.key + nm : u.key) + "|" + Math.round(h) + glowCol; if (CUT.m[key]) return CUT.m[key]; const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height; let cx, top;
  if (L) { const b = artBox(im); if (!b) return null; const fh = b.h * (1 - (F[1] - .06)); span = fh * .47; cx = b.x + F[0] * b.w; top = b.y + F[1] * b.h - span * .3; const up = Math.min(span * .24, Math.max(0, top - b.y)); top -= up; h *= (span + up) / span; span += up; } // chapeaux et cimiers entiers
  else { span = Math.min(H * .72, Math.max(F[2] * H * 1.9, H * .4)); cx = F[0] * W; top = Math.max(0, F[1] * H - span * .42); }
  const w = h * 1.25 * (L ? 1 : 1), c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); const x = c.getContext("2d"), sw = span * w / h; x.imageSmoothingQuality = "high";
  x.save(); if (flip) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(im, cx - sw / 2, top, sw, span, 0, 0, c.width, c.height); x.restore();
  if (tint || col) { const cp = document.createElement("canvas"); cp.width = c.width; cp.height = c.height; cp.getContext("2d").drawImage(c, 0, 0); x.save(); if (tint) hueWash(x, c.width, c.height, tint); else { x.globalCompositeOperation = "color"; x.globalAlpha = .55; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); } x.globalAlpha = 1; x.globalCompositeOperation = "destination-in"; x.drawImage(cp, 0, 0); x.restore(); }
  crisp(c, .3);
  // haut et côtés en fondu (une cape ou un bâton ne finissent pas en ligne droite), puis lueur : tout est calculé une fois, rien par image
  x.globalCompositeOperation = "destination-in"; const m = c.width * .07, g = x.createLinearGradient(0, 0, c.width, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(m / c.width, "#000"); g.addColorStop(1 - m / c.width, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); const t = x.createLinearGradient(0, 0, 0, c.height); t.addColorStop(0, "rgba(0,0,0,0)"); t.addColorStop(.05, "#000"); x.fillStyle = t; x.fillRect(0, 0, c.width, c.height);
  const o = document.createElement("canvas"), q = Math.round(h * .07); o.width = c.width + 2 * q; o.height = c.height + q; const y = o.getContext("2d"); y.shadowColor = rgba(glowCol, .75); y.shadowBlur = q * .7; y.drawImage(c, q, q); y.shadowColor = "rgba(0,0,0,0)"; y.drawImage(c, q, q);
  const n = Object.keys(CUT.m); if (n.length > 6) delete CUT.m[n[0]]; return CUT.m[key] = { c: o, h: o.height, w: o.width }; }
const cutHb = W => CB.port ? Math.min(176, W * .4) : Math.min(210, (CB.stageH || SC.h * .7) * .4);
// préparé d'avance pendant un temps mort (héros dont la jauge approche, gardien) : aucun à-coup au moment du bandeau
function cutWarm(u) { if (!u || S.opts.quick) return; const f = () => { try { if (CB.B) cutArt(u, cutHb(SC.w) * 1.34 * (SC.dpr || 1), u.side === "h" ? skillColor(u, "") : "#ff4a3a"); } catch (e) { } }; window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 300); }
// bandeau d'ultime : le buste s'il est prêt, sinon l'annonce ordinaire
function showCut(u, title, sub, col, ms) { const p = showBanner(title, sub, col, ms); try { if (S.opts.quick || !u) return p; CB.banner.cut = u; const f = u._duo && U(u._duo); u._duo = 0; if (f) { CB.banner.duo = f; CB.banner.sub = `${unitShort(u)} et ${unitShort(f)}`; } } catch (e) { } return p; }
function cutWrap(x, T, w) { const L = [""]; for (const m of String(T).replace(/ ([»?!:;])/g, "\u00a0$1").replace(/« /g, "«\u00a0").split(" ")) { const n = L.length - 1, z = L[n] ? L[n] + " " + m : m; if (L[n] && x.measureText(z).width > w) L.push(m); else L[n] = z; } return L; }
function cutDraw(x, b, k, W, stH) {
  const u = b.cut, R = u.side !== "h", dp = SC.dpr || 1, hb = cutHb(W), hh = hb * 1.34; let A; try { A = cutArt(u, hh * dp, b.col); } catch (e) { A = null; } if (!A) { b.cut = null; return false; }
  const calm = S.opts.calm, io = Math.min(1, k / .13), oo = Math.max(0, (k - .86) / .14), op = easeOut(io) * (1 - oo * oo), sl = hb * .2, d = R ? -1 : 1, cy = CB.port ? (stH * .53 + CB.ground - 182 * (CB.hScale || CB.scale)) / 2 + 8 : stH * .42, h = hb * op, y0 = cy - h / 2, y1 = cy + h / 2; if (h < 1) return true;
  const band = () => { x.beginPath(); x.moveTo(-4, y0 + sl * .5 * d); x.lineTo(W + 4, y0 - sl * .5 * d); x.lineTo(W + 4, y1 - sl * .5 * d); x.lineTo(-4, y1 + sl * .5 * d); x.closePath(); };
  x.save(); x.fillStyle = `rgba(0,0,0,${.42 * op})`; x.fillRect(0, 0, W, stH + 400); // la scène s'efface derrière
  x.save(); band(); x.clip(); x.fillStyle = "#0b0706"; x.fillRect(0, y0 - sl, W, h + 2 * sl);
  const hx = R ? W * .76 : W * .24, g = x.createRadialGradient(hx, cy, 6, hx, cy, W * .72); g.addColorStop(0, rgba(b.col, .4)); g.addColorStop(.5, rgba(b.col, .12)); g.addColorStop(1, rgba(b.col, 0)); x.fillStyle = g; x.fillRect(0, y0 - sl, W, h + 2 * sl);
  // traits de vitesse
  x.globalCompositeOperation = "lighter"; if (!calm) for (let i = 0; i < 16; i++) { const s = (i * 73 % 17) / 17, y = cy - hb / 2 + hb * ((i * 37 % 16) + .5) / 16, len = W * (.2 + .4 * s), px = ((i * 131 % 97) / 97 + b.t * (1.1 + 1.6 * s)) % 1.5 - .3, X = R ? px * W : W - px * W - len, q = (X + len / 2) / W - .5; x.fillStyle = rgba(b.col, .1 + .16 * s); x.fillRect(X, y - sl * q * d, len, 1 + 2 * s); }
  x.restore();
  // liserés
  for (const [y, s] of [[y0, -1], [y1, 1]]) { x.lineCap = "butt"; for (const [o, w, al, c] of [[0, 3, .95, b.col], [5 * s, 1, .5, "#fff0cc"]]) { x.strokeStyle = rgba(c, al); x.lineWidth = w; x.beginPath(); x.moveTo(-4, y + o + sl * .5 * d); x.lineTo(W + 4, y + o - sl * .5 * d); x.stroke(); } }
  // le buste : la tête dépasse de la bande, le bas reste dedans
  let A2 = null; if (b.duo) { try { A2 = cutArt(b.duo, hh * dp, b.col); } catch (e) { } if (!A2) b.duo = null; }
  const w = A.w / dp, H = A.h / dp, e = easeOut(Math.min(1, k / .22)), dr = calm ? 0 : (k - .2) * 16, px = (CB.port ? -w * .17 : W * .5 - w * 1.02) , X = R ? W - px - w + (1 - e) * w * 1.1 - dr + oo * w : px - (1 - e) * w * 1.1 + dr - oo * w;
  x.save(); x.beginPath(); x.moveTo(-4, -400); x.lineTo(W + 4, -400); x.lineTo(W + 4, y1 - sl * .5 * d - 1.5); x.lineTo(-4, y1 + sl * .5 * d - 1.5); x.closePath(); x.clip(); x.globalAlpha = Math.min(1, io * 1.4) * (1 - oo); const ny = y1 + sl * .5 * d * (R ? -.5 : .5) - H + 3; x.drawImage(A.c, X, ny, w, H); if (A2) { const w2 = A2.w / dp, H2 = A2.h / dp; x.translate(W - X, y1 - sl * .25 * d - H2 + 3); x.scale(-1, 1); x.drawImage(A2.c, 0, 0, w2, H2); } // ultime en duo : l'ami en face
  x.restore(); if (A2) { x.save(); band(); x.clip(); x.fillStyle = lgrad(x, 0, cy - h * .1, 0, y1 + sl * .4, [[0, "rgba(8,4,3,0)"], [.55, "rgba(8,4,3,.82)"], [1, "rgba(8,4,3,.9)"]]); x.fillRect(0, cy - h * .1, W, h); x.restore(); }
  // nom du coup et cri
  const tw = A2 ? Math.min(460, W * .86) : CB.port ? W * .56 : Math.min(420, W * .42), tx = A2 ? W / 2 : CB.port ? (R ? tw / 2 + 12 : W - tw / 2 - 12) : (R ? W * .5 - tw * .42 : W * .5 + tw * .42), s = easeOut(Math.min(1, Math.max(0, (k - .1) / .16)));
  if (!b.cL || b.cW !== tw) { b.cW = tw; let f = CB.port ? 31 : 44; const ff = () => x.font = `900 ${f}px "Grenze Gotisch", "Cinzel Decorative", serif`; ff(); let T = cutWrap(x, b.title, tw); while (f > 18 && (T.length > 2 || T.some(l => x.measureText(l).width > tw))) { f -= 1; ff(); T = cutWrap(x, b.title, tw); } b.cf = f; b.cL = T; x.font = "italic 600 16px 'Crimson Pro', Georgia, serif"; b.cS = b.sub ? cutWrap(x, b.sub, tw).slice(0, 3) : []; }
  const th = b.cL.length * b.cf * .92, tot = th + (b.cS.length ? 6 + b.cS.length * 18 : 0); let ty = cy + (A2 ? h * .24 : 0) - tot / 2 + b.cf * .74 - (tx / W - .5) * sl * d; x.textAlign = "center"; x.globalAlpha = s * (1 - oo); x.save(); x.translate(tx, ty); x.scale(1.5 - .5 * s, 1.5 - .5 * s); x.font = `900 ${b.cf}px "Grenze Gotisch", "Cinzel Decorative", serif`; x.lineWidth = 5; x.lineJoin = "round"; x.strokeStyle = "rgba(0,0,0,.9)"; b.cL.forEach((l, i) => { x.strokeText(l, 0, i * b.cf * .92); x.fillStyle = "#fbf0d6"; x.fillText(l, 0, i * b.cf * .92); }); x.restore();
  if (b.cS.length) { x.globalAlpha = Math.min(1, Math.max(0, (k - .2) / .12)) * (1 - oo); x.font = "italic 600 16px 'Crimson Pro', Georgia, serif"; x.lineWidth = 3; x.strokeStyle = "rgba(0,0,0,.8)"; b.cS.forEach((l, i) => { const y = ty - b.cf * .74 + th + 18 + i * 18; x.strokeText(l, tx, y); x.fillStyle = "#e8d6b4"; x.fillText(l, tx, y); }); }
  x.restore(); return true; }
