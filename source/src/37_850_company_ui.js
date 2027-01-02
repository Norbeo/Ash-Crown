/* ═══════════ Votre compagnie à l'écran (28 déc. 2026, v0.322) ═══════════
   drawBlason = seul dessin du blason (écran-titre, Compagnie, Porte, carte, bilan, carte à partager). Logique et données : 08_410. */
const BLZ_PATH = { // contour dans un carré de 100
  ecu: x => { x.moveTo(8, 8); x.quadraticCurveTo(50, 16, 92, 8); x.lineTo(92, 46); x.bezierCurveTo(92, 72, 74, 88, 50, 98); x.bezierCurveTo(26, 88, 8, 72, 8, 46); x.closePath(); },
  rondache: x => { x.arc(50, 52, 45, 0, 7); },
  pavois: x => { x.moveTo(16, 6); x.lineTo(84, 6); x.quadraticCurveTo(92, 50, 84, 88); x.quadraticCurveTo(50, 102, 16, 88); x.quadraticCurveTo(8, 50, 16, 6); x.closePath(); },
  targe: x => { x.moveTo(50, 3); x.lineTo(88, 18); x.quadraticCurveTo(78, 40, 88, 60); x.quadraticCurveTo(76, 86, 50, 98); x.quadraticCurveTo(24, 86, 12, 60); x.quadraticCurveTo(22, 40, 12, 18); x.closePath(); },
};
const BLZ_FILL = { // seconde couleur
  plein: () => { }, parti: x => x.fillRect(50, 0, 50, 100), coupe: x => x.fillRect(0, 50, 100, 50), tranche: x => { x.beginPath(); x.moveTo(0, 0); x.lineTo(100, 100); x.lineTo(0, 100); x.fill(); },
  ecartele: x => { x.fillRect(50, 0, 50, 50); x.fillRect(0, 50, 50, 50); }, pal: x => x.fillRect(33, 0, 34, 100), fasce: x => x.fillRect(0, 34, 100, 32),
  chevron: x => { x.beginPath(); x.moveTo(0, 82); x.lineTo(50, 38); x.lineTo(100, 82); x.lineTo(100, 108); x.lineTo(50, 64); x.lineTo(0, 108); x.fill(); },
  croix: x => { x.fillRect(38, 0, 24, 100); x.fillRect(0, 34, 100, 24); }, sautoir: x => { x.save(); x.translate(50, 50); for (const a of [.78, -.78]) { x.save(); x.rotate(a); x.fillRect(-90, -11, 180, 22); x.restore(); } x.restore(); },
  raye: x => { for (let i = 0; i < 4; i++) x.fillRect(12 + i * 24, 0, 12, 100); }, bordure: () => { },
};
function blzReady(C) { const n = BLZ_EMB[C.e][1]; return !!(typeof UIA !== "undefined" && UIA.n[n] && artImg(uiFile(n))); }
function drawBlason(x, cx, cy, size, C, o = {}) {
  const k = size / 100, P = () => { x.beginPath(); (BLZ_PATH[C.s] || BLZ_PATH.ecu)(x); }, A = (BLZ_COL[C.a] || BLZ_COL.sang)[1], B = (BLZ_COL[C.b] || BLZ_COL.or)[1];
  x.save(); x.translate(cx - size / 2, cy - size / 2); x.scale(k, k);
  if (!o.flat) { x.save(); x.translate(0, 3); x.shadowColor = "rgba(0,0,0,.8)"; x.shadowBlur = 8 * k; x.fillStyle = "#0b0908"; P(); x.fill(); x.restore(); }
  x.save(); P(); x.clip(); x.fillStyle = A; x.fillRect(0, 0, 100, 100); x.fillStyle = B; (BLZ_FILL[C.p] || BLZ_FILL.plein)(x);
  if (C.p === "bordure") { x.strokeStyle = B; x.lineWidth = 26; P(); x.stroke(); }
  // matière peinte : le bois et le fer des cadres du jeu, fondus dans les couleurs
  const tx = artHas("uk_btn_dark") && artImg("uk_btn_dark"); if (tx) { const tw = tx.naturalWidth || tx.width, th = tx.naturalHeight || tx.height; for (const [m, al] of [["overlay", .8], ["multiply", .1]]) { x.save(); x.globalCompositeOperation = m; x.globalAlpha = al; x.translate(50, 50); x.rotate(m === "overlay" ? 1.571 : .4); x.drawImage(tx, tw * .2, th * .28, tw * .34, th * .44, -76, -76, 152, 152); x.restore(); } }
  // bois peint et usé : veines, éraflures, lumière en haut à gauche, ombre au bord
  const R = mkRng(hashStr(C.s + C.p + C.a)); x.globalAlpha = .13; x.strokeStyle = "#000"; x.lineWidth = .7; for (let i = 0; i < 16; i++) { const y0 = R() * 100; x.beginPath(); x.moveTo(R() * 100, y0); x.lineTo(R() * 100, y0 + (R() - .5) * 30 + 14); x.stroke(); }
  x.globalAlpha = .16; x.strokeStyle = "#fff2d0"; x.lineWidth = .6; for (let i = 0; i < 9; i++) { const a = R() * 100, b = R() * 100; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 6 + R() * 12, b + (R() - .5) * 8); x.stroke(); } x.globalAlpha = 1;
  let g = x.createRadialGradient(34, 26, 6, 50, 50, 68); g.addColorStop(0, "rgba(255,240,210,.26)"); g.addColorStop(.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.62)"); x.fillStyle = g; x.fillRect(0, 0, 100, 100); x.restore();
  // emblème peint, posé sur un halo sombre pour rester lisible sur toutes les couleurs
  const n = BLZ_EMB[C.e] && BLZ_EMB[C.e][1], im = n && UIA.n[n] && artImg(uiFile(n));
  if (im) { const c = uiCell(n), cw = (im.naturalWidth || im.width) / c.c, ch = (im.naturalHeight || im.height) / c.r, w = C.s === "rondache" ? 62 : 60, y = C.s === "ecu" ? 47 : 51;
    g = x.createRadialGradient(50, y, 6, 50, y, 36); g.addColorStop(0, "rgba(0,0,0,.5)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.save(); P(); x.clip(); x.fillStyle = g; x.fillRect(0, 0, 100, 100); x.restore();
    x.imageSmoothingQuality = "high"; x.drawImage(im, c.x * cw, c.y * ch, cw, ch, 50 - w / 2, y - w / 2, w, w); }
  // cerclage de fer, rivets
  x.lineJoin = "round"; P(); x.strokeStyle = "#0d0b0a"; x.lineWidth = 7.5; x.stroke(); g = x.createLinearGradient(0, 0, 100, 100); g.addColorStop(0, "#b8a888"); g.addColorStop(.35, "#6a5c48"); g.addColorStop(.7, "#3a3128"); g.addColorStop(1, "#7a6a52"); P(); x.strokeStyle = g; x.lineWidth = 4.6; x.stroke(); P(); x.strokeStyle = "rgba(255,236,200,.28)"; x.lineWidth = .9; x.stroke();
  if (size > 44) for (const [a, b] of { ecu: [[8.5, 9], [91.5, 9], [50, 97], [9, 50], [91, 50]], rondache: [[50, 7], [50, 97], [5, 52], [95, 52]], pavois: [[16, 7], [84, 7], [16, 88], [84, 88]], targe: [[50, 4], [88, 18.5], [12, 18.5], [50, 97]] }[C.s] || []) { x.beginPath(); x.arc(a, b, 3.1, 0, 7); x.fillStyle = "#1a1512"; x.fill(); x.beginPath(); x.arc(a - .5, b - .6, 2.1, 0, 7); x.fillStyle = "#c8b48c"; x.fill(); }
  x.restore();
}
// vignette du blason : se peint seule dès que ses icônes sont là
function blzHTML(px, C, cls = "") { blzSoon(); return `<canvas class="blzc ${cls}" data-blz="${C ? [C.e, C.s, C.p, C.a, C.b].join(",") : ""}" style="width:${px}px;height:${px}px"></canvas>`; }
let BLZ_T = 0; const BLZ_TITLE = { c: null }; // écran-titre : la partie n'est pas encore ouverte
function blzSoon() { if (BLZ_T || typeof requestAnimationFrame === "undefined") return; BLZ_T = 1; requestAnimationFrame(() => { BLZ_T = 0; blzPaint(); }); }
function blzPaint() { let wait = 0; for (const c of document.querySelectorAll("canvas.blzc:not([data-ok])")) { const v = c.dataset.blz.split(","), C = v.length === 5 ? { e: v[0], s: v[1], p: v[2], a: v[3], b: v[4] } : S ? comp() : BLZ_TITLE.c; if (!C || !BLZ_EMB[C.e]) continue;
    const px = parseFloat(c.style.width) || 48, d = Math.min(3, (devicePixelRatio || 1) * (window.VPK || 1)); c.width = c.height = Math.round(px * d * 1.12); c.style.margin = `-${(px * .06).toFixed(1)}px`; c.style.width = c.style.height = (px * 1.12).toFixed(1) + "px"; drawBlason(c.getContext("2d"), c.width / 2, c.height / 2, px * d, C); if (blzReady(C)) c.dataset.ok = 1; else { wait = 1; c.style.width = c.style.height = px + "px"; } }
  if (wait) { clearTimeout(blzPaint.t); blzPaint.t = setTimeout(blzPaint, 250); } }

// ── éditeur : un grand blason, quatre volets, tout change sous les yeux ──
const CE = { tab: "e", get: null, set: null };
function compEdit(C, done) { CE.C = Object.assign({}, C); CE.done = done; CE.tab = "e"; const g = !!S;
  modal(`<h2>${g ? "Votre compagnie" : "Votre blason"}</h2><div class="cedit"><div class="cetop"><button class="btn ghost sm cedice" data-a="ceRoll" aria-label="Au hasard" title="Au hasard">${ico("dice", "#e8c878", 36)}</button><div class="ceprev"></div><span class="cedice"></span></div>
    <input class="cename" id="cename" maxlength="${COMP_NMAX}" value="${esc(CE.C.n)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Nom de la compagnie">
    <div class="cetabs">${[["e", "Emblème"], ["p", "Motif"], ["c", "Couleurs"], ["s", "Forme"]].concat(g && S.heroes.length ? [["l", "Porteur"], ["k", "Bastion"]] : []).map(([k, n]) => `<button class="btn sm" data-a="ceTab" data-v="${k}">${n}</button>`).join("")}</div><div class="cebody"></div></div>
    <div class="row stickgo" style="justify-content:center"><button class="btn main" data-a="ceSave">Garder</button></div>`, { mount: m => { const i = m.querySelector("#cename"); i.oninput = () => { CE.C.n = i.value; CE.named = 1; }; i.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") i.blur(); }; ceDraw(); } }); CE.named = 0; }
function ceDraw(part) { const m = $("#modal"), C = CE.C; if (!m.querySelector(".cedit")) return; const pv = m.querySelector(".ceprev"); pv.innerHTML = blzHTML(innerHeight < 500 ? 96 : innerHeight < 740 ? 104 : 132, C); m.querySelectorAll(".cetabs .btn").forEach(b => b.classList.toggle("on", b.dataset.v === CE.tab)); if (part) return;
  const T = CE.tab, mini = (o, v, on, lab) => `<button class="cecell ${on ? "on" : ""}" data-a="ceSet" data-v="${v}" aria-label="${lab}">${blzHTML(54, Object.assign({}, C, o))}<small>${lab}</small></button>`; let h = "";
  if (T === "e") h = Object.keys(BLZ_EMB).sort((a, b) => blzOpen(b) - blzOpen(a)).map(k => { const E = BLZ_EMB[k], ok = blzOpen(k); return `<button class="cecell ${C.e === k ? "on" : ""} ${ok ? "" : "lock"}" data-a="${ok ? "ceSet" : "ceLock"}" data-v="${ok ? "e:" : ""}${k}" aria-label="${E[0]}">${ok ? ico(E[1], "#e8c878", 46) : uiShade(E[1], 46)}<small>${ok ? E[0] : ico("lock", "#8a7a68", 13)}</small></button>`; }).join("");
  if (T === "p") h = Object.keys(BLZ_PAT).map(k => mini({ p: k }, "p:" + k, C.p === k, BLZ_PAT[k])).join("");
  if (T === "s") h = Object.keys(BLZ_SHAPE).map(k => mini({ s: k }, "s:" + k, C.s === k, BLZ_SHAPE[k])).join("");
  if (T === "l") h = heroOrder().slice(0, 40).map(x => `<button class="cecell ${(C.lead || (compLead() || {}).id) === x.id ? "on" : ""}" data-a="ceSet" data-v="lead:${x.id}">${canvasSlotHD("h:" + x.id, 54, 54, 3)}<small>${esc(x.name.split(" ")[0])}</small></button>`).join("");
  if (T === "k") h = skyCells(C);
  const sw = (f, t) => `<div class="ceswt">${t}</div><div class="cesw">${Object.keys(BLZ_COL).map(k => `<button class="${C[f] === k ? "on" : ""}" style="--c:${BLZ_COL[k][1]}" data-a="ceSet" data-v="${f}:${k}" aria-label="${BLZ_COL[k][0]}" title="${BLZ_COL[k][0]}"></button>`).join("")}</div>`;
  const b = m.querySelector(".cebody"); b.className = "cebody" + (T === "c" ? "" : T === "k" ? " grid sky" : " grid"); b.innerHTML = T === "c" ? sw("a", "Le fond") + sw("b", C.p === "plein" ? "Le motif (choisissez-en un d'abord)" : "Le motif") : (T === "l" ? `<p class="small dim cehelp">Le porte-étendard mène la marche sur la carte et sur l'écran-titre.</p>` : "") + h;
  if (T === "l") fillCanvases(m, (c, id) => paintHero(c, heroById(id.slice(2)))); if (T === "k") skyFill(b); }
ACT.ceTab = k => { CE.tab = k; ceDraw(); };
ACT.ceSet = v => { const [f, k] = v.split(/:(.+)/); CE.C[f] = k; if (f === "e" && !CE.named && !CE.C.own) { CE.C.n = compNameFor(k); const i = $("#cename"); if (i) i.value = CE.C.n; } const b = document.querySelector("#modal .cebody"), y = b ? b.scrollTop : 0; ceDraw(); if (b) b.scrollTop = y; const p = document.querySelector("#modal .ceprev"); if (p) { p.classList.remove("pop"); void p.offsetWidth; p.classList.add("pop"); } };
ACT.ceLock = k => toast(`${BLZ_EMB[k][0]} : ${blzNeed(k)}.`);
ACT.ceRoll = () => { const n = CE.named || CE.C.own ? CE.C.n : null; CE.C = Object.assign(compRoll(), { lead: CE.C.lead, own: CE.C.own, sky: CE.C.sky, stat: CE.C.stat, dec: CE.C.dec, decN: CE.C.decN }, n ? { n } : {}); const i = $("#cename"); if (i) i.value = CE.C.n; ceDraw(); };
ACT.ceSave = () => { const C = CE.C; C.n = compClean(C.n) || compNameFor(C.e); C.own = 1; const f = CE.done; closeModal(); if (f) f(C); };
ACT.blason = () => { if (!S) return; compEdit(comp(), C => { S.comp = Object.assign(S.comp, C); save(); sfx("bell"); PAWN.key = ""; refresh(); }); };

// ── renommer un héros : une fenêtre du jeu (avant : boîte du navigateur) ──
ACT.rename = id => { const h = heroById(id); if (!h) return; modal(`<h2>Son nom</h2><div class="cedit"><div class="cetop">${canvasSlotHD("h:" + h.id, 104, 104, 3)}</div><div class="row cenrow"><input class="cename" id="cename" maxlength="28" value="${esc(h.name)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Nom du héros"><button class="btn ghost sm" data-a="rnRoll" data-v="${h.cls}" aria-label="Proposer un nom" title="Proposer un nom">${ico("dice", "#e8c878", 36)}</button></div></div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn main" data-a="rnSave" data-v="${h.id}">Garder</button></div>`,
  { mount: m => { fillCanvases(m, c => paintHero(c, h)); const i = m.querySelector("#cename"); i.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") ACT.rnSave(h.id); }; } }); };
ACT.rnRoll = cls => { const i = $("#cename"); if (i) i.value = heroName(CLASS_FEMALE.has(cls)); };
ACT.rnSave = id => { const h = heroById(id), i = $("#cename"), n = i && i.value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 28); if (h && n) { if (n !== h.name) h.named = 1; h.name = n; save(); } navClose(); refresh(); }; // retour à la fiche d'où l'on venait, à jour

// un héros en pied, corps toujours à la même hauteur (une arme levée dépasse au-dessus) ; false si l'image n'est pas là
function heroFig(c, h, body = .8) { const L = heroLook(h), A = heroArtOf(L); if (!A) return false; const im = A.im, W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, b = artBox(im); if (!b) return false; const top = Math.min(HERO_TOP_MAX, (window.ART_META || {})[A.nm] || 0), s = Math.min(c.height * body / (b.y + b.h - top * H), c.height * .985 / b.h), cx = (window.ART_CX || {})[A.nm], fx = cx == null ? (b.x + b.w / 2) / W : cx, x = c.getContext("2d");
  x.save(); x.imageSmoothingQuality = "high"; if (ART_FLIP.has(A.nm)) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(im, c.width / 2 - fx * W * s, c.height - 4 - (b.y + b.h) * s, W * s, H * s); x.restore(); return true; }
// ── écran-titre : vos héros sortent de l'ombre ──
function titleParty(d) { const H = d.heroes || [], ids = (d.run && d.run.party) || d.mainParty || []; let L = ids.map(id => H.find(h => h.id === id)).filter(Boolean).slice(0, 4); if (L.length < 4) L = L.concat(H.filter(h => !L.includes(h)).sort((a, b) => b.lvl - a.lvl).slice(0, 4 - L.length));
  const l = d.comp && L.findIndex(h => h.id === d.comp.lead); if (l > 0) L.unshift(L.splice(l, 1)[0]); return L.length < 3 ? L : [L[2], L[0], L[1], L[3]].filter(Boolean); }
{ const th = SCREENS.title.html, tm = SCREENS.title.mount; SCREENS.title.html = function () { let h = th.apply(this, arguments); const d = load(); if (!d || !(d.heroes || []).length) return h; const s0 = S; let C = d.comp;
    try { S = d; C = comp(); } catch (e) { } finally { S = s0; } if (!C) return h; BLZ_TITLE.c = C; const L = titleParty(d);
    h = h.replace(/<p class="lore"[\s\S]*?<\/p><\/div><div class="tl-b">/, `</div><div class="tl-party n${L.length}">${L.map((x, i) => `<canvas data-tp="${esc(x.id)}" width="520" height="640" style="--i:${i}"></canvas>`).join("")}</div><div class="tl-b">`);
    return h.replace(/<div class="panel" style="padding:8px 14px;margin-bottom:8px;max-width:340px;text-align:left">([\s\S]*?)<\/div>\s*<button/, (m, a) => `<div class="panel tlsave">${blzHTML(58)}<div><b class="tlname">${esc(C.n)}</b>${a.replace(/ · \d+ héros/, "")}</div></div><button`); };
  SCREENS.title.mount = function () { tm.apply(this, arguments); fitText("#view .tlname"); clearInterval(UI.tlT); const d = load(), Q = [...document.querySelectorAll("canvas[data-tp]")]; if (!d || !Q.length) return; let n = 0;
    const P = $("#view .tl-party"), T = $("#view .tl-b"), box = P && P.offsetParent; if (T && box && innerWidth < innerHeight * 1.2) P.style.setProperty("--tlb", Math.round(box.getBoundingClientRect().bottom - T.getBoundingClientRect().top + 6) + "px"); // les pieds juste au-dessus du panneau
    const go1 = () => { const s0 = S; for (const c of Q.slice()) { const h = d.heroes.find(x => x.id === c.dataset.tp); let ok = false; try { S = d; ok = heroFig(c, h); if (ok) liveFig(c, h, .8); } catch (e) { ok = true; } finally { S = s0; } if (ok) { c.classList.add("in"); Q.splice(Q.indexOf(c), 1); } } if (!Q.length || UI.screen && UI.screen !== "title" || ++n > 160) clearInterval(UI.tlT); };
    UI.tlT = setInterval(go1, 180); }; }

// ── nouvelle partie : le nom et le blason se choisissent d'un toucher, sans étape de plus ──
{ const nh = SCREENS.newgame.html; SCREENS.newgame.html = function () { const h = nh.apply(this, arguments); if (NG.step < 2) return h; if (!NG.comp) { const s0 = S; try { S = null; NG.comp = compRoll(); } finally { S = s0; } }
    return h.replace(/<h1>Votre compagnie<\/h1><p class="lore ngd">[\s\S]*?<\/p>/, `<button class="ngcomp" data-a="ngComp">${blzHTML(64, NG.comp)}<span><small>Votre compagnie</small><b>${esc(NG.comp.n)}</b></span><i>✎</i></button><p class="lore ngd">Quatre âmes ont répondu à l'appel. Touchez un héros pour le connaître.</p>`); };
  const nm = SCREENS.newgame.mount; SCREENS.newgame.mount = function () { const r = nm.apply(this, arguments); fitText("#view .ngcomp b"); return r; };
  ACT.ngComp = () => { const s0 = S; S = null; try { compEdit(NG.comp, C => { NG.comp = C; refresh(); }); } finally { S = s0; } };
  const n0 = newGame; newGame = function () { const r = n0.apply(this, arguments); if (NG.comp) { S.comp = Object.assign({}, NG.comp, { own: 1 }); NG.comp = null; } S.cntV = 1; return r; }; }

// ── page Compagnie : votre nom, votre blason ──
{ const hh = SCREENS.heroes.html, hm = SCREENS.heroes.mount; SCREENS.heroes.html = function () { const C = comp(), r = compRank(); return hh.apply(this, arguments).replace(/<h1>[\s\S]*?<\/h1>/, `<button class="comphd" data-a="blason" title="Changer le nom et le blason">${blzHTML(50)}<span><b>${esc(C.n)}</b><small>${C.own ? "Rang de compagnie " + (roman(r) || "0") : "Choisissez votre nom et votre blason"}</small></span><i>✎</i></button>`); };
  SCREENS.heroes.mount = function () { const r = hm.apply(this, arguments); fitText("#view .comphd b"); return r; }; }

// ── page du héros : ce qu'il a vécu ──
function memoHTML(h, n = 3) { const L = (h.memo || []).map(m => memoLine(h, m)).filter(Boolean).slice(0, n); return L.length || h.hi ? `<div class="hmemo"><h3>Souvenirs</h3>${L.map(([ic, t, r]) => `<div>${ico(ic, "#e8c878", 20)}<span>${t}${r ? `<small>${r}</small>` : ""}</span></div>`).join("")}${h.hi ? `<div>${ico("banner", "#e8c878", 20)}<span><i>« ${esc(h.hi)} »</i><small>Ses premiers mots au Bastion</small></span></div>` : ""}</div>` : ""; }
{ const h0 = SCREENS.hero.html; SCREENS.hero.html = function (id) { const s = h0.apply(this, arguments), h = heroById(id); return h ? s.replace('<details class="lmore hall"', () => memoHTML(h) + '<details class="lmore hall"') : s; }; }

// ── bilan : sous votre bannière, le temps fort d'abord ──
{ const rh = SCREENS.results.html; SCREENS.results.html = function (res) { let s = rh.apply(this, arguments); if (!res) return s; try {
      const M = res.memo, h = M && heroById(M[0]), L = h && memoLine(h, M[1]);
      const X = (L ? `<div class="moment" data-go="hero" data-arg="${h.id}">${canvasSlotHD("h:" + h.id, 74, 74, 3)}<div><small>Temps fort</small><b>${esc(h.name.split(" ")[0])}</b><span>${L[1]}</span></div></div>` : "")
        + (res.rank ? rwLine("banner", "#e8c878", `Rang de compagnie ${roman(res.rank)}`, compName()) : "") + (res.blz || []).map(k => `<div class="reward rwd" data-a="blason">${ico(BLZ_EMB[k][1], "#e8c878", 40)}<div><b>Nouvel emblème : ${BLZ_EMB[k][0]}</b><small>Touchez pour l'essayer sur votre blason</small></div></div>`).join("");
      s = s.replace(/<h1 style="text-align:center/, () => `<div class="resblz">${blzHTML(56)}<small>${esc(compName())}</small></div><h1 style="text-align:center`); if (X) s = s.replace('<div class="rchips">', () => X + '<div class="rchips">'); } catch (e) { console.warn("bilan", e.message); } return s; }; }

// ── Bastion : le blason sur la Porte, et des héros qui parlent de ce qu'ils ont vécu ──
const GATE = { key: "", cv: null };
function blzSprite(px) { const C = comp(), k = [C.e, C.s, C.p, C.a, C.b, px].join(); if (GATE.key === k) return GATE.cv; const ok = blzReady(C), c = mkCanvas(px, px); drawBlason(c.getContext("2d"), px / 2, px / 2, px * .88, C); if (ok) { GATE.key = k; GATE.cv = c; } return c; }
{ const db = drawBuilding; drawBuilding = function (x, k, bx, by, s) { const r = db.apply(this, arguments); if (k === "porte" && S) { const D = bldDims(k, s, 1); if (D) { const w = Math.min(D.w * .3, D.h * .26), cv = blzSprite(Math.max(24, Math.round(w * (SC.dpr || 1)))), ky = typeof porteStage === "function" && porteStage() > 1 ? .57 : .66; x.drawImage(cv, bx - w / 2, by - D.h * ky - w / 2, w, w); } } return r; }; }
const HSAY = { t: 0, n: 0 };
function hubSayStop() { clearTimeout(HSAY.t); document.querySelectorAll(".hubsay").forEach(e => e.remove()); }
function hubSay() { clearTimeout(HSAY.t); if (UI.screen !== "bastion" || !S) return; HSAY.t = setTimeout(hubSay, 21000 + Math.random() * 9000);
  if (!$("#modal").hidden || document.hidden || document.querySelector(".calmret,.loadveil,#chapcard") || $("#cine") && !$("#cine").hidden || $("#evo")) { clearTimeout(HSAY.t); HSAY.t = setTimeout(hubSay, 4000); return; }
  const W = (typeof BLIFE !== "undefined" && BLIFE.walk || []).filter(w => w.sp && !w.sp.blank && w.y > SC.h * .3), w = W.length && pick(W.filter(w => w.id !== HSAY.last).length ? W.filter(w => w.id !== HSAY.last) : W), h = w && heroById(w.id); if (!h) return; HSAY.last = h.id;
  let t = ""; try { t = heroSay(h); } catch (e) { return; } if (!t) return; w.wait = Math.max(w.wait || 0, 6.5);
  hubBubble(w, h.name.split(" ")[0], frTypo(esc(t)), () => go("hero", h.id)); }
{ const bm = SCREENS.bastion.mount; SCREENS.bastion.mount = function () { const r = bm && bm.apply(this, arguments); if (S && !S.compSeen && (S.stats.runs || 0) > 0) { S.compSeen = 1; if (!comp().own) toast(`Nouveau : votre compagnie porte un nom et un blason, « ${esc(compName())} ». Changez-les dans Héros.`, "good"); } clearTimeout(HSAY.t); HSAY.t = setTimeout(hubSay, 5000); return r; };
  const g0 = go; go = function (s) { hubSayStop(); return g0.apply(this, arguments); }; const m0 = modal; modal = function () { document.querySelectorAll(".hubsay").forEach(e => e.remove()); return m0.apply(this, arguments); }; }

// ── carte : le porte-étendard mène la marche ──
const PAWN = { key: "", url: "" };
function pawnURL() { const h = (() => { const l = comp().lead, r = S.run; return r && r.party.includes(l) && heroById(l) || r && heroById(r.party.find(id => !r.fallen.includes(id))) || compLead(); })(); if (!h) return ""; const C = comp(), L = heroLook(h), k = [h.id, L.key, C.e, C.s, C.p, C.a, C.b].join(); if (PAWN.key === k) return PAWN.url;
  const b = heroBust(L, 150); if (!b || !blzReady(C)) return ""; const c = document.createElement("canvas"); c.width = 180; c.height = 210; const x = c.getContext("2d");
  x.save(); x.shadowColor = "#000"; x.shadowBlur = 12; x.shadowOffsetY = 5; x.fillStyle = "#0c0a09"; x.beginPath(); x.moveTo(90, 208); x.lineTo(56, 150); x.lineTo(124, 150); x.fill(); x.beginPath(); x.arc(90, 88, 78, 0, 7); x.fill(); x.restore();
  x.save(); x.beginPath(); x.arc(90, 88, 72, 0, 7); x.clip(); const g = x.createRadialGradient(90, 60, 10, 90, 90, 90); g.addColorStop(0, BLZ_COL[C.a][1]); g.addColorStop(1, "#0a0807"); x.fillStyle = g; x.fillRect(0, 0, 180, 180); x.drawImage(b, 16, 14, 150, 150); x.restore();
  x.beginPath(); x.arc(90, 88, 74, 0, 7); x.strokeStyle = "#0c0a09"; x.lineWidth = 12; x.stroke(); x.strokeStyle = "#e8c878"; x.lineWidth = 6; x.stroke(); drawBlason(x, 146, 142, 62, C); PAWN.key = k; return PAWN.url = c.toDataURL(); }
{ const mt = mapToken; mapToken = function (t) { if (t === "pawn" && S && S.run) { try { const u = pawnURL(); if (u) return u; } catch (e) { } } return mt.apply(this, arguments); }; }

// ── avant un gardien déjà rencontré : quelqu'un s'en souvient ──
{ const bi = bossIntro; bossIntro = function (bs, ov) { const r = bi.apply(this, arguments); if (ov || !bs || !S || !S.run) return r; return Promise.resolve(r).then(z => { try { const B = CB.B, M = B && bossMemory(S.run.party.filter(id => !S.run.fallen.includes(id)), bs.key), u = M && B.heroes.find(q => q.hid === M[0].id), v = u && CB.vis[u.uid]; if (v) { CB.lastBark = SC.t; CB.txt.push({ id: u.uid + "b", x: v.x, y: v.y - 210 * CB.scale, text: "« " + M[1] + " »", col: "#f0dcae", t: 0, life: 3.4, bark: 1 }); } } catch (e) { } return z; }); }; }

// ── Archives › Rang : la prochaine récompense en image, les couleurs en pastilles ──
rankHTML = function () { const r = compRank(), p = compPts(), a = r * r * 40, nx = compNext(), C = S.cosm || {}, N = [];
  for (const k in BLZ_EMB) if (typeof BLZ_EMB[k][3] === "number" && BLZ_EMB[k][3] > r) N.push([BLZ_EMB[k][3], uiShade(BLZ_EMB[k][1], 44), "Emblème : " + BLZ_EMB[k][0]]); for (const [kd, nm] of [["frame", "Cadre"], ["tint", "Lueur"]]) for (const [lv, n, c] of COSM[kd]) if (lv > r) N.push([lv, `<i class="rkd" style="--c:${c}"></i>`, nm + " : " + n]); N.sort((x, y) => x[0] - y[0]);
  const row = (kind, nm) => `<h3>${nm}</h3><div class="cesw big">${COSM[kind].map(([lv, n, c], i) => { const ok = lv <= r, on = (C[kind] || 0) === i; return `<button class="${on ? "on" : ""} ${ok ? "" : "lock"} ${c ? "" : "none"}" style="--c:${c || "#17130f"}" data-a="${ok ? "cosm" : "cosmLock"}" data-v="${kind}|${i}" title="${n}" aria-label="${n}">${ok ? "" : ico("lock", "#c8b898", 15)}</button>`; }).join("")}</div>`;
  return `<div class="rkhead"><button data-a="blason" aria-label="Changer le blason">${blzHTML(116)}</button><b>${esc(compName())}</b><small>Rang ${roman(r) || "0"}</small><div class="bar xp"><i style="width:${clamp(100 * (p - a) / (nx - a), 2, 100)}%"></i></div><p class="small dim">Encore ${fmt(nx - p)} points pour le rang ${roman(r + 1)}</p>
    <div class="row" style="justify-content:center"><button class="btn gold" data-a="blason">Changer le blason</button><button class="btn" data-a="compCard">Partager</button></div></div>
    ${N.length ? `<h3>À venir</h3><div class="rknext">${N.slice(0, 4).map(([lv, im, n]) => `<div>${im}<span>${n}</span><small>Rang ${roman(lv)}</small></div>`).join("")}</div>` : ""}${row("frame", "Cadre des portraits")}${row("tint", "Lueur du Bastion")}
    <details class="lmore"><summary>Comment gagner des points</summary><p class="small">25 par gardien différent vaincu, 15 par succès, 2 par niveau de héros, 3 par expédition, 200 par cycle.</p></details>`; };
ACT.cosmLock = v => { const [k, i] = v.split("|"), c = COSM[k][+i]; toast(`${c[1]} : rang de compagnie ${roman(c[0])}.`); };

// ── carte de la compagnie : une image à garder ou à envoyer ──
const cardBgs = () => ["bg_port", "bg_camp", ...REGIONS.filter(r => r.id !== "abime" && S.prog[r.id] && S.prog[r.id].clears).map(r => "bg_" + r.id + "_boss").reverse()].filter(artHas); // fonds au choix : la porte, le feu de camp, l'antre de chaque gardien vaincu
const cardBgName = n => n === "bg_port" ? "La Porte" : n === "bg_camp" ? "Le feu de camp" : (regionById(n.slice(3, -5)) || {}).n || "";
async function compCardCanvas(fond = S.cardBg) { const bgn = cardBgs().includes(fond) ? fond : "bg_port", W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), C = comp(), L = titleParty(S); const names = [bgn, ...L.map(h => heroShownName(heroLook(h)))].filter(artHas);
  for (const n of names) artImg(n); for (let i = 0; i < 40 && artReady(names) < 1; i++) await new Promise(r => setTimeout(r, 200)); if (document.fonts && document.fonts.load) await Promise.all(["900 60px Cinzel", "700 40px Cinzel", "500 34px \"Crimson Pro\""].map(f => document.fonts.load(f).catch(() => { })));
  x.fillStyle = "#0b0908"; x.fillRect(0, 0, W, H); const bg = artImg(bgn); if (bg) { const iw = bg.naturalWidth || bg.width, ih = bg.naturalHeight || bg.height, s = Math.max(W / iw, H / ih); x.globalAlpha = bgn === "bg_port" ? .62 : .94; x.drawImage(bg, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s); x.globalAlpha = 1; }
  let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(8,6,6,.92)"); g.addColorStop(.3, "rgba(8,6,6,.25)"); g.addColorStop(.62, "rgba(8,6,6,.15)"); g.addColorStop(.8, "rgba(8,6,6,.93)"); g.addColorStop(1, "rgba(8,6,6,1)"); x.fillStyle = g; x.fillRect(0, 0, W, H); g = x.createRadialGradient(W / 2, 700, 40, W / 2, 700, 560); g.addColorStop(0, "rgba(255,150,60,.24)"); g.addColorStop(1, "rgba(255,120,40,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const n = L.length, w = 560, st = n > 1 ? Math.min(238, 730 / (n - 1)) : 0, x0 = W / 2 - st * (n - 1) / 2 - w / 2, ord = L.map((h, i) => i).sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
  for (const i of ord) { const t = document.createElement("canvas"); t.width = w; t.height = 690; if (!heroFig(t, L[i], .8)) continue; const X = x0 + i * st, Y = 312 + (i === 0 || i === n - 1 ? -12 : 14); x.fillStyle = "rgba(0,0,0,.55)"; x.beginPath(); x.ellipse(X + w / 2, Y + 682, 120, 15, 0, 0, 7); x.fill(); x.drawImage(t, X, Y); }
  const tx = (t, y, f, col, max = 980, sp = 0) => { x.font = f; x.textAlign = "center"; x.fillStyle = col; if ("letterSpacing" in x) x.letterSpacing = sp + "px"; let s = 1; const m = x.measureText(t).width; if (m > max) s = max / m; x.save(); x.translate(W / 2, y); x.scale(s, s); x.shadowColor = "#000"; x.shadowBlur = 14; x.fillText(t, 0, 0); x.restore(); if ("letterSpacing" in x) x.letterSpacing = "0px"; };
  drawBlason(x, W / 2, 142, 210, C); tx(C.n, 326, "900 66px Cinzel, serif", "#f0d490");
  x.font = "700 30px Cinzel, serif"; x.textAlign = "center"; L.forEach((h, i) => { const X = x0 + i * st + w / 2, nm = h.name.split(" ")[0]; x.fillStyle = "#f0dcae"; x.shadowColor = "#000"; x.shadowBlur = 10; x.font = "700 30px Cinzel, serif"; x.fillText(nm, X, 1050); x.font = "500 27px 'Crimson Pro', serif"; x.fillStyle = "#c8b898"; x.fillText("niveau " + h.lvl, X, 1084); }); x.shadowBlur = 0;
  const ch = REGIONS.filter(r => r.id !== "abime" && S.prog[r.id] && S.prog[r.id].clears).length, B = Math.max(0, ...S.heroes.map(h => (h.st || {}).best || 0)), F = [[ch, ch > 1 ? "chapitres" : "chapitre"], [bossTotal(), "gardiens"], [S.stats.kills || 0, "ennemis"], [B, "plus beau coup"]];
  F.forEach(([v, t], i) => { const X = 150 + i * 260; x.fillStyle = "#ffe0a0"; x.font = "900 52px Cinzel, serif"; x.fillText(fmt(v), X, 1176); x.fillStyle = "#b8a888"; x.font = "500 28px 'Crimson Pro', serif"; x.fillText(t, X, 1212); });
  x.strokeStyle = "#6a5236"; x.lineWidth = 2; x.beginPath(); x.moveTo(120, 1112); x.lineTo(960, 1112); x.stroke(); tx("Cinderealm", 1296, "900 44px Cinzel, serif", "#d8b070", 900, 6); x.lineWidth = 6; x.strokeStyle = "#8a6a3e"; x.strokeRect(16, 16, W - 32, H - 32); x.lineWidth = 2; x.strokeStyle = "#3a2c1c"; x.strokeRect(27, 27, W - 54, H - 54); return c; }
ACT.compCard = async () => { modal(`<h2>${esc(compName())}</h2><div class="ccard"><p class="small dim">La compagnie prend la pose…</p></div><div class="ccbg">${cardBgs().map(n => { const th = "th_" + n.slice(3, -5); return `<button class="${n === (S.cardBg || "bg_port") ? "on" : ""}" data-cb="${n}" style="background-image:url(${artUrl(artHas(th) ? th : n)})" title="${esc(cardBgName(n))}" aria-label="${esc(cardBgName(n))}"></button>`; }).join("")}</div>`);
  const m = document.querySelector("#modal .box"), box = m.querySelector(".ccard"); let run = 0, url = null;
  const draw = async () => { const k = ++run; let c; try { c = await compCardCanvas(); } catch (e) { console.warn("carte", e.message); if (k === run) box.innerHTML = "<p>L'image n'a pas pu être créée.</p>"; return; } if (k !== run || !box.isConnected) return;
    c.toBlob(b => { if (!b || !box.isConnected || k !== run) return; if (url) URL.revokeObjectURL(url); const u = url = URL.createObjectURL(b), f = new File([b], "cinderealm.jpg", { type: "image/jpeg" }), sh = navigator.canShare && navigator.canShare({ files: [f] });
      box.innerHTML = `<img src="${u}" alt="${esc(compName())}"><div class="row" style="justify-content:center">${sh ? `<button class="btn main" id="ccsh">Partager</button>` : `<a class="btn main" href="${u}" download="cinderealm.jpg">Enregistrer</a>`}</div>`; const s = box.querySelector("#ccsh"); if (s) s.onclick = () => navigator.share({ files: [f], title: "Cinderealm", text: compName() }).catch(() => { }); }, "image/jpeg", .92); };
  m.querySelector(".ccbg").addEventListener("click", e => { const b = e.target.closest("[data-cb]"); if (!b) return; S.cardBg = b.dataset.cb; save(); sfx("click"); m.querySelectorAll(".ccbg button").forEach(x => x.classList.toggle("on", x === b)); draw(); }); draw(); };
