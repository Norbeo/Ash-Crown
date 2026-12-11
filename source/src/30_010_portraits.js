// ── Cadrage des portraits (22 nov.) : chaque héros est recadré sur sa propre silhouette
//    – en pied : toute la figure tient dans la vignette (pieds en bas, armes comprises)
//    – en buste : tête et épaules centrées, quelle que soit la largeur de l'arme ou de la cape
function portBox(sp) { // boîte de la silhouette + haut de la tête (première rangée assez large, on ignore la pointe des armes levées)
  if (sp.pb) return sp.pb; const b = spriteBox(sp); if (!b) return null;
  const w = sp.width, d = sp.getContext("2d").getImageData(0, 0, w, sp.height).data, rows = [];
  for (let y = b.y; y < b.y + b.h; y++) { let best = 0, bs = 0, run = 0, rs = 0, n = 0, sx = 0;
    for (let x = b.x; x < b.x + b.w; x++) { if (d[(y * w + x) * 4 + 3] > 40) { if (!run) rs = x; run++; n++; sx += x; if (run > best) { best = run; bs = rs; } } else run = 0; }
    rows.push([best, best ? bs + best / 2 : 0, n, n ? sx / n : 0]); }
  // tête = première zone où une masse pleine (≥ 13 % de la largeur) tient sur plusieurs rangées : on écarte lames, hampes et pointes d'armes
  const thr = Math.max(5, b.w * .13), need = Math.max(3, Math.round(b.h * .045)); let head = 0;
  for (let i = 0; i < rows.length - need; i++) { let ok = true; for (let j = 0; j < need; j++) if (rows[i + j][0] < thr) { ok = false; break; } if (ok) { head = i; break; } }
  const bodyH = b.h - head, hz = rows.slice(head, head + Math.max(4, Math.round(bodyH * .16))); let tn = 0, tx = 0; for (const [n, cx] of hz) { tn += n; tx += n * cx; }
  return sp.pb = { b, headY: b.y + head, bodyH, cx: tn ? tx / tn : b.x + b.w / 2 };
}
heroCanvas = function (h, size = 96, full = false) {
  const L = heroLook(h), key = L.key + size + (full ? "F" : "B"); let src = PORT_CACHE[key];
  if (!src) {
    const sp = heroSprite(L, {}, 0, Math.max(size / 110, .5)), W = size, H = full ? Math.round(size * 1.25) : size, cv = mkCanvas(W, H), x = cv.getContext("2d"), P = !sp.blank && portBox(sp);
    if (P) { x.imageSmoothingQuality = "high"; const { b } = P;
      if (full) { const pad = Math.round(W * .05), s = Math.min((W - pad * 2) / b.w, (H - pad * 2) / b.h), w = b.w * s, hh = b.h * s; x.drawImage(sp, b.x, b.y, b.w, b.h, (W - w) / 2, H - pad - hh, w, hh); }
      else { // buste : de 6 % au-dessus de la tête jusqu'à mi-corps
        let top = P.headY - P.bodyH * .06, span = P.bodyH * .56, cx = P.cx;
        // 4 déc. : visage repéré à la main (art/hface.json) → tête centrée, armes levées ignorées
        const nm = typeof heroShownName === "function" && heroShownName(L), F = nm && window.ART_HFACE && window.ART_HFACE[nm];
        if (F) { const fx = ART_FLIP.has(nm) ? 1 - F[0] : F[0], fy = b.y + F[1] * b.h, fh = b.h * (1 - (F[1] - .06)); span = fh * .4; top = fy - span * .42; cx = b.x + fx * b.w; }
        const s = H / span, sx = cx - (W / s) / 2;
        x.drawImage(sp, sx, top, W / s, span, 0, 0, W, H);
        const g = x.createLinearGradient(0, H * .72, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.85)"); x.globalCompositeOperation = "destination-out"; x.fillStyle = g; x.fillRect(0, H * .72, W, H * .28); x.globalCompositeOperation = "source-over"; }
      PORT_CACHE[key] = src = cv;
    } else src = cv; // pas encore chargé : on ne met pas en cache
  }
  const out = document.createElement("canvas"); out.width = src.width; out.height = src.height; out.className = "port"; out.getContext("2d").drawImage(src, 0, 0); return out;
};
// 4 déc. : vignettes en pied (Forge, aperçus de palier) — cadrées du sommet de la tête aux pieds, centrées sur le visage :
// une arme levée au-dessus de la tête ou très écartée ne rapetisse plus le personnage
function heroFit(c, sp, L, ratio = .78) {
  const b0 = spriteBox(sp); if (!b0) return; const nm = heroShownName(L), F = window.ART_HFACE && window.ART_HFACE[nm];
  if (!F) return fitSprite(c, sp, false, ratio, .7);
  const fx = ART_FLIP.has(nm) ? 1 - F[0] : F[0], top = Math.max(b0.y, b0.y + (F[1] - .12) * b0.h), h = b0.y + b0.h - top, w = Math.min(b0.w, h * ratio);
  const x0 = Math.max(b0.x, Math.min(b0.x + b0.w - w, b0.x + fx * b0.w - w / 2)), b = { x: x0, y: top, w, h };
  const x = c.getContext("2d"), pad = 6, s = Math.min((c.width - pad * 2) / Math.max(b.w, b.h * .7), (c.height - pad * 2) / b.h, 1.6), dw = b.w * s, dh = b.h * s;
  const ox = (c.width - dw) / 2 - b.x * s, oy = c.height - pad - dh - b.y * s; // tout le sprite à cette échelle : l'arme continue jusqu'au bord du cadre au lieu d'être tranchée net
  x.save(); x.imageSmoothingQuality = "high"; x.drawImage(sp, ox, oy, sp.width * s, sp.height * s); x.restore();
}
