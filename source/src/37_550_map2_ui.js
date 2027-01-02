// ── Carte d'expédition refaite (21 nov.) : défilement vers les salles à jouer, chemins de cendres
//    (la compagnie, collée en bas, est dans SCREENS.map.html : .mparty / .mpc)
{ const mm = SCREENS.map.mount; SCREENS.map.mount = function () { const r = mm && mm.apply(this, arguments); fitText(".mpc b");
    setTimeout(() => { try { const v = $("#view"), n = v && v.querySelector(".node.av"); if (!v || !n || UI._mapScrolled === (S.run && S.run.pos && S.run.pos.c)) return;
      UI._mapScrolled = S.run && S.run.pos && S.run.pos.c; const rv = v.getBoundingClientRect(), rn = n.getBoundingClientRect(), pb = v.querySelector(".mparty"), low = pb ? Math.min(rv.bottom, pb.getBoundingClientRect().top) : rv.bottom; if (rn.top >= rv.top + 60 && rn.bottom + Math.max(90, rn.height * 1.6) <= low) return; /* la salle et la suivante se voient déjà : on ne bouge pas (l'en-tête restait caché pour rien) */ const y = rn.top - rv.top + v.scrollTop - rv.height * .38;
      v.scrollTo({ top: Math.max(0, y), behavior: "smooth" }); } catch (e) { } }, 250); return r; }; }
// chemins en pas de cendres (21 nov.) : parcourus = suie et braises, possibles = cendre pâle lumineuse, à venir = traces à peine visibles
function ashTrail(x, a, b, mx, my, style, rng) { // chemin de braises : un fil de cendre sombre semé de tisons rougeoyants
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.max(8, L | 0), pts = [], gap = 26;
  for (let k = 0; k <= N; k++) { const t = k / N, u = 1 - t; pts.push([u * u * a[0] + 2 * u * t * mx + t * t * b[0], u * u * a[1] + 2 * u * t * my + t * t * b[1]]); }
  const P = pts.filter(([px, py]) => Math.hypot(px - a[0], py - a[1]) > gap && Math.hypot(px - b[0], py - b[1]) > gap); if (P.length < 2) return;
  const C = { done: ["#ff7a2a", "#ffd08a", 1, 8], hot: ["#ffcf6a", "#fff4d0", 1, 10], gold: ["#d8962a", "#f0cc80", .75, 5], shut: ["#8a1e14", "#c0402a", .55, 0] }[style] || ["#9a8a78", "#d8ccb8", .35, 0];
  x.save(); x.lineCap = "round"; x.lineJoin = "round";
  // lit de cendre (trait sombre et doux)
  x.globalAlpha = .55 * C[2]; x.strokeStyle = "#0c0806"; x.lineWidth = 5; x.beginPath(); x.moveTo(...P[0]); for (const p of P) x.lineTo(...p); x.stroke();
  // tisons : petits traits allongés espacés, qui suivent la courbe
  let acc = 0, on = true; x.globalAlpha = C[2]; x.shadowColor = C[0]; x.shadowBlur = C[3];
  for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); acc += d;
    if (on) { const g = x.createLinearGradient(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]); x.strokeStyle = C[1]; x.lineWidth = 2.1; x.beginPath(); x.moveTo(...P[i - 1]); x.lineTo(...P[i]); x.stroke(); }
    if (acc > (on ? 6 : 5)) { acc = 0; on = !on; } }
  // quelques étincelles sur le chemin parcouru
  if (style === "done" || style === "hot") { x.shadowBlur = 6; x.fillStyle = C[1]; for (let i = 0; i < P.length; i += 9) if (rng() < .5) { x.beginPath(); x.arc(P[i][0] + (rng() - .5) * 6, P[i][1] + (rng() - .5) * 6, .9, 0, 7); x.fill(); } }
  x.restore(); }
paintMapBg = function (c, run, W, H, pos) { // pas de cendres peints
  const x = c.getContext("2d"), k = c.width / W, rng = mkRng((run.seed || 7) * 13 + (run.floor || 0));
  x.save(); x.scale(k, k); x.clearRect(0, 0, W, H); const cur = run.pos;
  // salles encore atteignables depuis la position actuelle (avant le premier pas : toutes)
  const R = new Set(), key = n => n.c + ":" + n.i, st = cur ? [run.map[cur.c][cur.i]] : run.map[0].slice();
  while (st.length) { const n = st.pop(); if (!n || R.has(key(n))) continue; R.add(key(n)); for (const j of n.links) if (run.map[n.c + 1]) st.push(run.map[n.c + 1][j]); }
  for (const col of run.map) for (const n of col) for (const j of n.links) {
    const m = run.map[n.c + 1][j], from = cur && cur.c === n.c && cur.i === n.i, a = pos(n), b = pos(m);
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, bend = (rng() - .5) * .5 * L; // courbe douce, d'un côté ou de l'autre
    const mx = (a[0] + b[0]) / 2 - dy / L * bend, my = (a[1] + b[1]) / 2 + dx / L * bend;
    ashTrail(x, a, b, mx, my, n.visited && m.visited ? "done" : from ? "hot" : R.has(key(n)) && R.has(key(m)) ? "gold" : "shut", rng); }
  x.restore(); };
