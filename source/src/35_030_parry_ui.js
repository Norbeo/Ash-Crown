/* Parade au bon moment : l'anneau, le toucher, le retour. Règles et chiffres dans 08_470_parry.js.
   Le temps de l'anneau REMPLACE l'élan de l'ennemi (CB.pre : playEvents ne le rejoue pas). Coupé en automatique, à ×4 (sauf élites et gardiens), quand on accélère (barre du bas), en mode apaisé, ou dans les Options. */
const BEAT = { p: null, tap: 0 }; // p = anneau en cours { L, t0, D, q, tapAt, ult }
const parryOn = () => !!(S && S.opts && S.opts.parry !== 0 && !S.opts.calm && CB.B && !CB.auto && ((CB.speed || 1) <= 2 || CB.B.enemies.some(beatBig)) && (S.stats.wins || 0) >= 2);
const beatBig = e => !!(e && (e.boss || e.elite || e.chief)); // à ×4, seuls leurs coups méritent qu'on s'arrête
const beatNew = () => ((S.tuto && S.tuto.parry) || 0) < 2 && ((S.tuto && S.tuto.parryN) || 0) < 6; // pas encore pris le coup : anneau plus lent, consigne écrite
const beatNow = () => performance.now();
function beatTap() { const P = BEAT.p; if (!P || P.tapAt != null || !CB.B) return false; /* combat quitté pendant l'anneau */  const now = beatNow(), d = now - P.t0 - P.D; BEAT.tap = now; P.tapAt = now; P.d = d; const k = beatNew() ? 1.5 : 1;
  P.q = d >= -60 * k && d <= 95 ? 2 : d >= -210 * k ? 1 : 0; if (P.q) { S.tuto.parry = (S.tuto.parry || 0) + 1; beatHit(P); if (P.q > 1 && !P.ult && P.L[0] && P.L[0].side === "h" && typeof bark === "function") bark(P.L[0].uid, "parry"); } return true; }
function beatHit(P) { sfx("block"); buzz(P.q > 1 ? [18, 24, 34] : 14); if (P.q > 1) { CB.flash = Math.max(CB.flash || 0, .22); CB.shake = Math.max(CB.shake || 0, .16); if (!S.opts.quick) CB.slow = Math.max(CB.slow || 0, .1); }
  for (const u of P.L) { const v = V(u.uid); if (!v) continue; if (!P.ult) { v.pose = "guard"; v.pt = .6; } if (!P.ult) { fxArt("shield", v.x, v.y - 98 * CB.scale, (P.q > 1 ? 92 : 78) * CB.scale, { al: P.q > 1 ? 1 : .7 }); if (P.q > 1) fxArt("cross", v.x + 30 * CB.scale, v.y - 104 * CB.scale, 74 * CB.scale); } burst(v.x + (P.ult ? 0 : 26 * CB.scale), v.y - 105 * CB.scale, P.q > 1 ? "#ffe9a8" : "#cfe4ff", P.q > 1 ? 24 : 10, { sp: P.q > 1 ? 320 : 200, life: .4, r: 2.2 });
    popText(u.uid, P.ult ? (P.q > 1 ? "En plein cœur !" : "Bien frappé") : P.q > 1 ? "Parade parfaite !" : "Parade", P.q > 1 ? "#ffe07a" : "#cfe4ff", P.q > 1); }
  const n = (CB.B.parS || 0) + 1; if (!P.ult && n >= 3) popText(P.L[0].uid, `${n} d'affilée`, "#ffb050"); }
// l'élan de l'ennemi, sous l'anneau ; rend 0, 1 ou 2
async function beatPlay(u, sk, L, o = {}) { const B = CB.B, v = V(u.uid); if (!v || !L.length) return null; const nw = beatNew() && !o.ult, D = (nw ? ((S.tuto.parry || 0) ? 820 : 1150) : 520) / (nw ? 1 : (CB.speed || 1) > 2 ? 1.35 : (CB.speed || 1) > 1 ? 1.25 : 1), an = skillAnim(u, sk), tv = V(L[0].uid), srcCol = skillColor(u, sk.n);
  const pause = ms => new Promise(r => { const w = { r }; w.id = setTimeout(() => { CB_WAITS.delete(w); r(); }, Math.max(0, ms)); CB_WAITS.add(w); }), left = t => P.t0 + t - beatNow(), off = () => { if (BEAT.p === P) BEAT.p = null; return null; }; // l'anneau d'un combat quitté ne doit pas effacer celui du suivant
  const P = BEAT.p = { L, t0: beatNow(), D, q: 0, ult: o.ult, nw }; S.tuto.parryN = (S.tuto.parryN || 0) + 1; v.pose = "windup"; v.pt = D / 1000 + .1;
  if (typeof animActFx === "function") animActFx(u, v, { k: "act", u: u.uid, sk: sk.n, anim: an, tgt: L[0].uid }); const E = { u: u.uid, sk: sk.n, anim: an, el: (sk.fx || []).map(f => f.k), ult: o.ult }; fxCastAt(v, u, E);
  for (const x of L) { const w = V(x.uid); if (w && (w.pose || "idle") === "idle") { w.pose = "brace"; w.pt = D / 1000 + .2; } }
  const lead = an === "melee" || an === "leap" ? 70 : an === "shoot" ? 190 : 250; await pause(left(D - lead)); if (CB.B !== B) return off();
  if (lead === 70) { { const [dx, dy] = L.length > 1 ? [u.side === "h" ? 60 : -60, 0] : reachOf(v, tv, u); lunge(v, dx, dy, an === "leap" ? 46 : 0, .075); } v.pose = "strike"; v.pt = .62; fxSound(u, E); CB.shake = Math.max(CB.shake || 0, .1); }
  else { v.pose = lead === 250 ? "cast" : "strike"; v.pt = .6; if (lead === 250) glowAt(v, srcCol, 1); fxSound(u, E); for (const x of L) projectile(v, V(x.uid), lead === 190 ? "bolt" : "orb", srcCol); }
  await pause(left(D)); if (CB.B !== B) return off(); if (P.tapAt == null) await pause(95);
  if (CB.B !== B) return off(); CB.pre = { u: u.uid, sk: sk.n }; P.end = beatNow(); BEAT.last = P; off(); return P.q; }
// tour d'un ennemi : l'anneau, puis le vrai calcul avec la parade obtenue. null = pas d'anneau (l'appelant garde le déroulé ordinaire)
async function cbBeat(u) { const B = CB.B; if (!parryOn() || CB.hurry || (CB.speed || 1) > 2 && !beatBig(u)) return null; const pl = foePlan(B, u); if (!pl) return null; await wait(60); if (CB.B !== B || CB.hurry) return null;
  const q = await beatPlay(u, pl.sk, pl.L); if (q == null) return null; if (CB.hurry) { B.parry = 1; return q; } B.parry = q ? (q > 1 ? PARRY.best : PARRY.good) : 1; parryCount(B, q, pl.L);
  // jamais touché : le joueur n'en veut pas, on range l'anneau et on le dit une fois
  const T = S.tuto; if (BEAT.last.tapAt != null) T.parryNo = 0; else if ((T.parryNo = (T.parryNo || 0) + 1) >= 12 && !(S.stats.parry > 20)) { S.opts.parry = 0; T.parryNo = 0; toast("Parade rangée : vous ne vous en serviez pas. Options › Jeu et difficulté pour la retrouver."); }
  return q; }
// ultime offensif : le cri, puis l'anneau sur la cible
async function cbUltBeat(u, sk, tgt) { const B = CB.B; if (!parryOn() || CB.hurry || (CB.speed || 1) > 2 || !sk.isUlt || !(sk.m > 0) || beatNew()) return null; const t = sk.t || "e", L = t === "ae" ? validTargets(B, u, sk) : t === "e" && tgt ? [tgt] : []; if (!L.length) return null; const v = V(u.uid);
  sfx("ult"); if (v && !S.opts.quick) CB.cam = { x: v.x, y: v.y - 110 * CB.scale, z: .16, dur: 1.6, t: 1.6 }; await showCut(u, sk.n, typeof cryOf === "function" ? cryOf(u) : u.name, skillColor(u, sk.n), 1300); if (CB.B !== B) return null; CB.flash = .6;
  const q = await beatPlay(u, sk, L, { ult: 1 }); if (q == null) return null; B.smash = q ? (q > 1 ? PARRY.smashBest : PARRY.smash) : 1; return q; }
if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", e => { if (BEAT.p && !(e.target.closest && e.target.closest("button,a,input,#cbar,#modal:not([hidden])"))) beatTap(); }, true);
  document.addEventListener("keydown", e => { if (e.key === " " && BEAT.p) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) beatTap(); } }, true);
}
// l'anneau : il se referme sur un cercle fixe, devient or quand c'est le moment, éclate si la parade est réussie
function beatDraw(x) { { const n = !!(BEAT.p && BEAT.p.nw); if (n !== BEAT.nwOn) { BEAT.nwOn = n; document.body.classList.toggle("beatnw", n); } } /* premières parades : la bulle de conseil s'efface le temps de l'anneau */ const P = BEAT.p || (BEAT.last && beatNow() - BEAT.last.end < 260 ? BEAT.last : null); if (!P || !CB.B) return; const now = beatNow(), p = (now - P.t0) / P.D, col = P.ult ? "255,150,70" : "207,228,255";
  P.L.forEach((u, i) => { const v = V(u.uid); if (!v || v.x == null) return; const big = u.side === "e" && (u.sz || 1) > 1 ? 1.45 : 1, R = 40 * CB.scale * big + 8, X = v.x + (v.off || 0) * (P.ult ? 0 : 1), Y = v.y - 100 * CB.scale * big; x.save(); x.translate(X, Y);
    if (P.q) { const a = Math.min(1, (now - P.tapAt) / 300); x.globalAlpha = 1 - a; x.lineWidth = (P.q > 1 ? 7 : 4) * (1 - a) + 1; x.strokeStyle = P.q > 1 ? "#ffe07a" : "#cfe4ff"; x.beginPath(); x.arc(0, 0, R * (1 + a * (P.q > 1 ? 1.6 : .8)), 0, 7); x.stroke(); }
    else if (BEAT.p) { const miss = P.tapAt != null, r = R * (1 + 1.75 * Math.max(0, 1 - p)), hot = !miss && now - P.t0 - P.D >= -210 * (beatNew() ? 1.5 : 1), a = Math.min(1, p * 4);
      x.globalAlpha = a * (miss ? .3 : .9); x.lineWidth = 2; x.strokeStyle = hot ? "#ffe07a" : `rgba(${col},.65)`; x.beginPath(); x.arc(0, 0, R, 0, 7); x.stroke(); x.globalAlpha = a * (miss ? .2 : .16); x.fillStyle = hot ? "#ffd25a" : `rgb(${col})`; x.fill();
      x.globalAlpha = a * (miss ? .3 : 1); x.lineWidth = hot ? 5 : 3.5; x.strokeStyle = "rgba(0,0,0,.55)"; x.beginPath(); x.arc(0, 0, r + 1.5, 0, 7); x.stroke(); x.lineWidth = hot ? 4 : 2.6; x.strokeStyle = miss ? "#b05a4a" : hot ? "#ffe07a" : `rgb(${col})`; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    x.restore();
    if (P.nw && !i && BEAT.p && P.tapAt == null) { const s = Math.max(15, Math.min(22, SC.w * .042)), t1 = "Touchez quand l'anneau se referme"; x.save(); x.font = `600 ${s}px "Crimson Pro", Georgia, serif`; const w = x.measureText(t1).width / 2 + 14, cx = Math.max(w + 6, Math.min(SC.w - w - 6, X)), cy = Math.max(s * 2, Y - R * 2.75 - s * .6); x.fillStyle = "rgba(10,7,6,.86)"; x.strokeStyle = "#b98a34"; x.lineWidth = 1; x.beginPath(); x.rect(cx - w, cy - s * 1.05, w * 2, s * 1.75); x.fill(); x.stroke(); x.fillStyle = "#ffe9c0"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t1, cx, cy - s * .15); x.restore(); } }); }
// bilan : les parades parfaites de l'expédition, à partir de trois
if (typeof SCREENS !== "undefined") setTimeout(() => { const rh = SCREENS.results && SCREENS.results.html; if (!rh) return; SCREENS.results.html = function (res) { const s = rh.apply(this, arguments); return res && res.parP >= 3 ? s.replace(/(<div class="rchips">)([\s\S]*?)(<\/div>)/, (m, a, b, c) => `${a}${b}<span class="rchip">${ico("shield", "#cfe4ff", 20)}<b>${res.parP}</b> parades parfaites</span>${c}`) : s; }; }, 0);
