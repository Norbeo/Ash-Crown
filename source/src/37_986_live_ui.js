// ===== Figures vivantes (1er janv. 2027) =====
// La page d'un héros, la fiche d'un compagnon et celle d'une créature montrent leur personnage vivant : il respire, ses tissus bougent, il remue de temps en temps.
// On le touche : il frappe, incante ou se met en garde, et un héros lance son cri. Même moteur que le combat (35_020, 35_060), aucune image de plus.
// liveOn(canevas, { nm, im, flip, hue, key, u }) pose un second canevas par-dessus la vignette déjà peinte, à la même place et à la même échelle,
// plus large qu'elle pour les armes tendues ; la vignette fixe revient si le rendu n'est pas possible (pas de WebGL, mode « figures vivantes » coupé dans les Options).
const LIVE = new Map(); let liveRaf = 0, liveQ = 1, liveMs = 3;
const liveCan = () => !(S && S.opts && (S.opts.noPose || S.opts.living === 0)) && POSE.ok !== false;
function liveOn(c, o) {
  if (!liveCan() || !c || !c.parentElement || !o.im) return null; const was = LIVE.get(c); if (was && was.o.nm === o.nm && was.o.key === o.key) return was; if (was) liveOff(c);
  const e = { c, o, v: { pose: "idle", pt: 0, tx: 0, a: 1, kick: 0, flash: 0 }, u: o.u, t0: performance.now(), last: 0, next: [] }; LIVE.set(c, e); if (!liveRaf) liveRaf = requestAnimationFrame(liveTick); return e;
}
function liveOff(c) { const e = LIVE.get(c); if (!e) return; LIVE.delete(c); if (e.cv) { e.cv.width = e.cv.height = 1; e.cv.remove(); } c.style.visibility = ""; if (e.o.img) { e.o.img.style.visibility = ""; if (c.parentElement) c.remove(); } }
// place et échelle de la vignette fixe (mêmes calculs que artFit)
function livePlace(e) {
  if (e.o.at) return Object.assign({ l: 0, t: 0, w: e.c.width, h: e.c.height }, e.o.at); // place donnée par l'appelant (cérémonie d'évolution)
  if (e.o.bust) { const { c, o } = e, W = o.im.naturalWidth, H = o.im.naturalHeight; return { l: 0, t: 0, w: c.width, h: c.height, fx: c.width / 2, fy: c.height, ih: c.height, iw: c.height * W / H, cx: .5 }; }
  if (e.o.inn) { const { c, o } = e, im = o.im, W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, B = artBox(im), cx0 = (window.ART_CX || {})[o.nm] || .5, cx = o.flip ? 1 - cx0 : cx0; if (!B) return null; const fig = o.body, pad = o.pad || 6; // dessiné dans la vignette : mêmes calculs que heroFig (body) ou artFit
    const top = Math.min(HERO_TOP_MAX, (window.ART_META || {})[o.nm] || 0), s = fig ? Math.min(c.height * fig / (B.y + B.h - top * H), c.height * .985 / B.h) : Math.min((c.width - pad * 2) / B.w, (c.height - pad * 2) / B.h), low = fig ? 4 : pad, bx = o.flip ? W - B.x - B.w : B.x;
    return { l: 0, t: 0, w: c.width, h: c.height, fx: fig ? c.width / 2 : c.width / 2 + (cx * W - bx - B.w / 2) * s, fy: c.height - low + (H - B.y - B.h) * s, ih: H * s, iw: W * s, cx }; }
  const { c, o } = e, P = c.parentElement, a = c.getBoundingClientRect(), b = P.getBoundingClientRect(); if (a.width < 40 || !P.isConnected) return null;
  const k0 = a.width / (c.offsetWidth || a.width), f = a.width / k0 / c.width, im = o.im, W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, B = artBox(im); if (!B) return null;
  const pad = o.pad == null ? 6 : o.pad, s = Math.min((c.width - pad * 2) / B.w, (c.height - pad * 2) / B.h) * f, w = c.width * f, h = c.height * f;
  const mx = w * .42, mt = h * .22, mb = Math.min(60, h * .08), cx0 = (window.ART_CX || {})[o.nm] || .5, cx = o.flip ? 1 - cx0 : cx0, bx = o.flip ? W - B.x - B.w : B.x;
  return { l: (a.left - b.left) / k0 - mx, t: (a.top - b.top) / k0 - mt, w: w + mx * 2, h: h + mt + mb, fx: mx + w / 2 + (cx * W - bx - B.w / 2) * s * (o.mir ? -1 : 1), fy: mt + h - pad * f + (H - B.y - B.h) * s, ih: H * s, iw: W * s, cx };
}
function liveDraw(e, t, dt) {
  const { o, v, u } = e; let G = e.G; if (!G || e.age++ > 45) { G = livePlace(e); if (!G) return false; e.age = 0; if (!e.G || Math.abs(G.w - e.G.w) + Math.abs(G.h - e.G.h) + Math.abs(G.l - e.G.l) + Math.abs(G.t - e.G.t) > 1) e.fit = 0; e.G = G; }
  const d = o.inn ? 1 : Math.min(2.25, (window.devicePixelRatio || 1) * (window.VPK || 1)) * liveQ, ih = G.ih * d;
  if (!e.sp || Math.abs(e.sp.rig.ih - ih) > 2) e.sp = { hd: 1, rig: { nm: o.nm, key: o.key || "", im: o.im, iw: G.iw * d, ih: Math.min(1000, ih), cx: G.cx, flip: o.flip, hue: o.hue } };
  POSE.n++; const rig = poseRig(e.sp, clamp((e.gap || 16) * .35, 7, 34)); if (!rig) return null; const g = POSE.g;
  if (v.pt > 0) { v.pt -= dt; if (v.pt <= 0) { const q = e.next.shift(); if (q) { v.pose = q[0]; v.pt = q[1]; if (q[2]) q[2](); } else v.pose = "idle"; } }
  if (v.pose !== v._lp) { v._lp = v.pose; v.ptMax = v.pt; }
  const q = poseTarget(u, v, rig, v.pose, t), P = v.rp && v.rp.rig === rig.style ? v.rp : (v.rp = Object.assign({ rig: rig.style, tr: [] }, ...POSE_KEYS.map(k => ({ [k]: 0 }))));
  const E = e.E = { u, v, sp: e.sp, rig, P, ih, ph: 2.1 + (o.ph || 0), pose: v.pose }, sub = v.pose === "strike" && rig.ws.length ? 8 : 1, k = 1 - Math.exp(-dt / sub * q.rate);
  for (let i = 0; i < sub; i++) { for (const z of POSE_KEYS) P[z] += (q[z] - P[z]) * k; poseGeom(E, t, i < sub - 1); poseTip(E); } poseTrail(E);
  if (E.cw > POSE.maxT || E.ch > POSE.maxT) return false; E.x = E.y = 0;
  const A = POSE.cv; if (A.width < E.cw || A.height < E.ch) { A.width = Math.max(A.width, E.cw); A.height = Math.max(A.height, E.ch); }
  g.viewport(0, 0, A.width, A.height); g.disable(g.SCISSOR_TEST); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.SCISSOR_TEST); poseDraw(g, E, A.width, A.height); g.disable(g.SCISSOR_TEST);
  if (o.inn) { const x = e.c.getContext("2d"); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, e.c.width, e.c.height); x.drawImage(A, 0, 0, E.cw, E.ch, Math.round(G.fx) - E.ox, Math.round(G.fy) - E.oy, E.cw, E.ch); x.restore(); if (o.post) o.post(e.c); if (o.mx && !e.mx) { e.mx = 1; e.c.style.transform = "scaleX(-1)"; } if (o.img && !e.shown) { e.shown = 1; o.img.style.visibility = "hidden"; } return true; }
  if (!e.cv) { e.cv = document.createElement("canvas"); e.cv.className = "livecv"; e.c.parentElement.appendChild(e.cv); }
  const cv = e.cv; if (!e.fit) { e.fit = 1; cv.width = Math.round(G.w * d); cv.height = Math.round(G.h * d); cv.style.cssText = `left:${G.l.toFixed(1)}px;top:${G.t.toFixed(1)}px;width:${G.w.toFixed(1)}px;height:${G.h.toFixed(1)}px`; }
  const x = cv.getContext("2d"); x.clearRect(0, 0, cv.width, cv.height);
  const jy = (P.jy || 0) + (rig.bs && rig.bs.hov || 0), sh = clamp(1 - jy * 1.6, .35, 1), rx = Math.min(G.w * .36, Math.max(G.iw * .3, G.ih * .16)) * d * sh; x.save(); x.translate(G.fx * d, G.fy * d - 1); x.scale(1, .13); const gr = x.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(0,0,0,${.6 * sh})`); gr.addColorStop(.7, `rgba(0,0,0,${.32 * sh})`); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(-rx, -rx, rx * 2, rx * 2); x.restore();
  x.save(); x.translate(Math.round(G.fx * d), Math.round(G.fy * d)); if (o.mir) x.scale(-1, 1); x.drawImage(A, 0, 0, E.cw, E.ch, -E.ox, -E.oy, E.cw, E.ch); x.restore();
  if (e.c.style.visibility !== "hidden") { e.c.style.visibility = "hidden"; e.c.style.animation = "none"; } return true;
}
function liveTick(now) {
  liveRaf = 0; for (const [c] of LIVE) if (!c.isConnected) liveOff(c); if (!LIVE.size) { liveFree(); return; }
  liveRaf = requestAnimationFrame(liveTick); if (document.hidden || liveVeil()) return;
  if (LIVE.size > 1 && now - (LIVE.sc || 0) < 130) return; // pendant le défilement, rien ne bouge : la page glisse sans accroc
  const M = document.getElementById("modal"), over = M && !M.hidden;
  let n = 0; const many = LIVE.size > 2; for (const e of [...LIVE.values()].sort((a, b) => a.last - b.last)) { if (many && n >= 2) break; const act = e.v.pose !== "idle" && e.v.pose !== "agony", gap = POSE.job && !e.E ? 0 : act ? LIVE.slow ? 30 : 14 : (LIVE.slow ? 60 : 31) * (many ? 1.35 : 1); if (now - e.last < gap || now - e.t0 < (e.sp ? 260 : 260 + 130 * (e.o.i || 0)) || over && !M.contains(e.c)) continue; // la page finit de s'ouvrir avant la première découpe
    const dt = Math.min(.05, (now - (e.last || now)) / 1000) || .016; e.gap = now - (e.last || now); e.last = now; const t0 = performance.now(); let r; try { r = poseGL() && liveDraw(e, now / 1000, dt); } catch (err) { r = false; }
    if (r === false) { liveOff(e.c); continue; } if (r) { n++; const ms = performance.now() - t0; e.n = (e.n || 0) + 1; if (e.n > 4) liveMs += (ms - liveMs) * .06; if (liveMs > 11 && liveQ > .8) { liveQ = .76; liveMs = 5; e.fit = 0; } else if (liveMs > 12 && !LIVE.slow) { LIVE.slow = 1; liveMs = 6; } else if (liveMs > 24) liveOff(e.c); } }
}
function liveFree() { clearTimeout(LIVE.ft); LIVE.ft = setTimeout(() => { if (LIVE.size || !POSE.g || !["bastion", "heroes", "hero", "codex", "options", "title", "expe", "results", "newgame"].includes(UI.screen)) return; poseDrop(); }, 5000); } // textures rendues quand plus personne ne s'en sert

const liveSnd = u => { if (u.side === "h") { const w = (CLASSES[u.cls] || {}).wpn; return w === "arbalete" ? "shoot" : FX_SND[FX_WPN[w]] || "slash"; } return (u.sz || 1) > 1 || BEASTS[beastType("mon_" + ((MONSTERS[u.key] || {}).art || ""))] === BEASTS.colosse ? "heavy" : "slash"; };
// toucher la figure : trois gestes à tour de rôle
function livePlay(e) {
  if (!e || e.v.pose !== "idle" && e.v.pt > .12) return; const n = e.k = (e.k || 0) + 1, { v, u } = e, hero = u.side === "h", go = (...L) => { e.next = L.slice(1); [v.pose, v.pt] = L[0]; if (L[0][2]) L[0][2](); }, kind = hero ? n % 3 : n % 2 ? 1 : 2;
  if (kind === 1) go(["windup", .26], ["strike", .62, () => sfx(liveSnd(u))]);
  else if (kind === 2) go(["cast", .8, () => sfx(hero ? "buff" : "dark")]); else go(["guard", .7, () => sfx("block")]);
  if (e.o.say) { const s = e.o.say(); if (s) liveSay(e, s); }
}
function liveSay(e, s) { const P = e.c.parentElement.parentElement || e.c.parentElement; let b = P.querySelector(".livesay"); if (b) b.remove(); b = document.createElement("div"); b.className = "livesay"; b.textContent = s; P.appendChild(b);
  try { const c = e.c.getBoundingClientRect(), p = P.getBoundingClientRect(), n = P.querySelector("h1,h2"), y = n ? n.getBoundingClientRect().top : 1e9; b.style.top = Math.round(Math.min(c.bottom - c.height * .05, y - 6) - p.top - b.offsetHeight) + "px"; } catch (er) { } // devant les jambes : le visage reste libre
  setTimeout(() => b.remove(), 2600); }
// à l'ouverture, un premier geste (muet) montre que la figure est vivante
function liveHello(e) { if (e.o.inn || e.hi) return; e.hi = 1; const hero = e.u.side === "h", k = "liveHi_" + (hero ? e.u.cls : e.o.nm); if (UI[k]) return; UI[k] = 1; setTimeout(() => { if (!LIVE.has(e.c) || e.v.pose !== "idle" || e.k) return; if (hero) { e.v.pose = "guard"; e.v.pt = .8; } else { e.v.pose = "windup"; e.v.pt = .3; e.next = [["strike", .62]]; } if (hero && S && S.tuto && !S.tuto.live) { S.tuto.live = 1; liveSay(e, "Touchez-moi, pour voir."); } }, 1100); }
function liveTouch(c, e) { liveHello(e); const P = c.parentElement; if (!P || P._live) return void (P && (P._live = c)); P._live = c; P.classList.add("livehart"); P.addEventListener("click", ev => { if (ev.target.closest("[data-a],button")) return; livePlay(LIVE.get(P._live)); }); }

// ── où les figures prennent vie : les grandes scènes (.hstage) ──
const liveVeil = () => document.querySelector("#chapcard,#retro,#cine:not([hidden])"); // une scène plein écran recouvre tout
const liveStage = c => c.closest && c.closest(".hstage .hart");
{ const p = paintHero; paintHero = function (c, h, full) { const r = p.apply(this, arguments); try { if (full && liveStage(c)) { const L = heroLook(h), A = heroArtOf(L); if (A) { const u = { uid: "L" + String(h.id || h.cls).slice(-4), side: "h", cls: h.cls, sz: 1, look: L }; let k = 0; const e = liveOn(c, { nm: A.nm, im: A.im, flip: ART_FLIP.has(A.nm), hue: L.tint, key: (L.outfit || "") + (L.tint || ""), pad: Math.round(c.width * .05), u, ph: (c.dataset.h || "").length, say: () => k++ % 2 ? "" : S && S.heroes && S.heroes.includes(h) ? heroSay(h) : heroCry(h) }); if (e) { liveTouch(c, e); const sg = Object.values(h.gear || {}).map(g => g ? g.id + ":" + (g.up || 0) : "").join(); if (LIVE.sg && LIVE.sg[0] === h.id && LIVE.sg[1] !== sg) setTimeout(() => { if (LIVE.has(c) && e.v.pose === "idle") { e.v.pose = "cast"; e.v.pt = 1.1; } }, 620); LIVE.sg = [h.id, sg]; } } } } catch (err) { } return r; }; } // une pièce changée ou améliorée : il la brandit
{ const p = paintPet; paintPet = function (c, id, evo) { const r = p.apply(this, arguments); try { if (liveStage(c)) { const P = PETS[id] || {}, k = P.artOf || id, n = "pet_" + k + (evo ? "_evo" : ""), im = artImg(n), nm = im ? n : "pet_" + k, i2 = im || artImg(nm); if (i2) { const e = liveOn(c, { nm, im: i2, flip: ART_FLIP.has(nm), hue: P.hue, key: P.hue || "", u: { uid: "PET", side: "pet", key: "", sz: 1 } }); if (e) liveTouch(c, e); } } } catch (err) { } return r; }; }
{ const p = paintMon; paintMon = function (c, key) { const r = p.apply(this, arguments); try { const gate = c.closest("#bossin"); if (liveStage(c) || gate) { const M = MONSTERS[key] || {}, nm = "mon_" + (M.art || key), im = artImg(nm); if (im) { const e = liveOn(c, { nm, im, flip: !ART_FLIP.has(nm), mir: 1, hue: M.hue, key: M.hue || "", u: { uid: "M" + key, side: "e", key, sz: M.sz || 1 } }); if (e && gate) { if (!e.hi) { e.hi = 1; e.t0 -= 200; setTimeout(() => liveRoar(e, gate), S.opts && S.opts.quick ? 500 : 950); } } else if (e) liveTouch(c, e); } } } catch (err) { } return r; }; }
// entrée en scène d'un gardien ou d'une élite : il se ramasse, puis frappe vers le joueur ; l'écran tremble
function liveRoar(e, gate) { if (!LIVE.has(e.c) || !e.cv) return; e.v.pose = "windup"; e.v.pt = .5; e.next = [["strike", .7, () => { sfx("heavy"); if (!S0Calm() && gate) { gate.classList.remove("bshk"); void gate.offsetWidth; gate.classList.add("bshk"); } }]]; }
// dans une liste (la compagnie, les recrues, la ménagerie), ceux qu'on a sous les yeux respirent : les plus proches du milieu de l'écran, quatre au téléphone, huit sur grand écran ; les autres restent comme ils sont
document.addEventListener("scroll", () => { LIVE.sc = performance.now(); }, { capture: true, passive: true });
const LCARD = { io: null, vis: new Set(), tm: 0 };
function liveCard(c, start) { if (!liveCan() || typeof IntersectionObserver === "undefined") return; c._lw = start; if (!LCARD.io) LCARD.io = new IntersectionObserver(L => { for (const x of L) if (x.intersectionRatio > .75) LCARD.vis.add(x.target); else LCARD.vis.delete(x.target); liveCards(); }, { threshold: [0, .75] }); LCARD.io.observe(c); }
function liveCards(d = 420) { clearTimeout(LCARD.tm); LCARD.tm = setTimeout(() => { const M = $("#modal"), over = M && !M.hidden, mid = innerHeight / 2, L = []; for (const c of LCARD.vis) { if (!c.isConnected) { LCARD.io.unobserve(c); LCARD.vis.delete(c); continue; } if (over && !M.contains(c)) continue; const b = c.getBoundingClientRect(); L.push([Math.abs(b.top + b.height / 2 - mid), c]); }
  L.sort((a, b) => a[0] - b[0]); const on = new Set(L.slice(0, innerWidth <= 700 ? 4 : 8).map(x => x[1])); for (const [c] of LIVE) if (c._lw && !on.has(c)) liveOff(c); for (const c of on) if (!LIVE.has(c)) try { c._lw(); } catch (e) { } }, d); }
{ const p = paintHero; paintHero = function (c, h, full) { const r = p.apply(this, arguments); try { if (full && c.closest(".xpstage")) liveFig(c, h, 0); else if (full && c.closest(".card")) liveCard(c, () => liveFig(c, h, 0, null, 0)); } catch (err) { } return r; }; } // préparation d'une expédition, nouvelle partie
{ const p = paintPet; paintPet = function (c, id, evo) { const r = p.apply(this, arguments); try { if (c.closest(".card") && !liveStage(c)) { const P = PETS[id] || {}, k = P.artOf || id, n = "pet_" + k + (evo ? "_evo" : ""), nm = artImg(n) ? n : "pet_" + k, im = artImg(nm); if (im) liveCard(c, () => liveOn(c, { inn: 1, nm, im, flip: ART_FLIP.has(nm), hue: P.hue, key: P.hue || "", u: { uid: "P" + id, side: "pet", key: "", sz: 1 } })); } } catch (err) { } return r; }; }
{ const m = modal, k = closeModal; modal = function () { const r = m.apply(this, arguments); if (LCARD.vis.size) liveCards(700); return r; }; closeModal = function () { const r = k.apply(this, arguments); if (LCARD.vis.size) liveCards(300); return r; }; }
// un héros déjà peint par heroFig (body = part de la hauteur) ou par paintHero (body 0) se met à vivre dans sa propre vignette ; post(c) = lumière à remettre par-dessus
function liveFig(c, h, body, post, i) {
  const L = heroLook(h), A = heroArtOf(L); if (!A) return null; const e = liveOn(c, { inn: 1, body, post, i: i == null ? [...c.parentElement.parentElement.querySelectorAll("canvas")].indexOf(c) : i, nm: A.nm, im: A.im, flip: ART_FLIP.has(A.nm), hue: body ? null : L.tint, key: (L.outfit || "") + (L.tint || ""), pad: Math.round(c.width * .05), ph: String(h.id || h.cls).length + (String(h.id || h.cls).charCodeAt(1) || 0) * .7, u: { uid: "F" + String(h.id || h.cls).slice(-4), side: "h", cls: h.cls, sz: 1 } }); return e;
}
// même chose pour un héros qui n'est pas à nous (duels) : L = son allure, mirror = il regarde vers la gauche (la toile est retournée à sa première image)
function liveLook(c, L, mirror, body, i) { const A = heroArtOf(L); if (!A) return null; return liveOn(c, { inn: 1, body, i, mx: mirror ? 1 : 0, nm: A.nm, im: A.im, flip: ART_FLIP.has(A.nm), hue: null, key: (L.outfit || "") + "d", ph: i * 1.3, u: { uid: (mirror ? "V" : "W") + i, side: "h", cls: L.cls, sz: 1 } }); }
// un portrait (<img> détouré : hôte d'un bâtiment, marchand, visiteur, rencontre) se met à respirer, et parle quand sa réplique arrive
function liveBust(img) {
  if (!img || img._lb || !liveCan()) return; const nm = (/\/((?:host|npc)_[a-z0-9_]+)\.webp/.exec(img.getAttribute("src") || "") || [])[1], im = nm && artImg(nm); if (!nm) return; if (!im || !img.offsetWidth) { if ((img._lbn = (img._lbn || 0) + 1) < 25 && img.isConnected) setTimeout(() => liveBust(img), 160); return; }
  img._lb = 1; const c = document.createElement("canvas"), d = Math.min(2.5, (window.devicePixelRatio || 1) * (window.VPK || 1)), cs = getComputedStyle(img), w = img.offsetWidth, h = img.offsetHeight, mk = cs.webkitMaskImage || cs.maskImage; c.width = Math.round(w * d); c.height = Math.round(h * d); c.className = "livebust";
  c.style.cssText = `position:absolute;left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${w}px;height:${h}px;z-index:${cs.zIndex};${mk && mk !== "none" ? `-webkit-mask-image:${mk};mask-image:${mk};` : ""}`; img.after(c);
  const e = liveOn(c, { inn: 1, bust: 1, nm, im, img, key: "", flip: false, u: { uid: "B" + nm, side: "e", key: "", sz: 1 } }); if (!e) { c.remove(); return; }
  const again = UI.bustN === nm && Date.now() - UI.bustT < 20000; UI.bustN = nm; UI.bustT = Date.now(); e.t0 += again ? -260 : 420; const talk = n => { e.v.pose = "talk"; e.v.pt = clamp(n * .045, .9, 3.4); }; // déjà là il y a un instant (fenêtre redessinée) : pas d'attente, pas de discours
  const box = img.closest(".hostb,.visst,.npcst"), q = box && box.querySelector("q"); if (!again && q) setTimeout(() => LIVE.has(c) && talk(q.textContent.length), 760); const K = Object.values(HOSTS).concat(Object.values(SHOPKEEPERS)).find(k => "host_" + k.id === nm);
  if (K && q && box.classList.contains("hostb")) { c.style.pointerEvents = "auto"; c.style.cursor = "pointer"; c.addEventListener("click", () => { const typ = x => frTypo(">" + x).slice(1), L = K.idle.filter(x => typ(x) !== q.textContent && x !== e.say), t = pick(L.length ? L : K.idle); e.say = t; q.innerHTML = typ(t); talk(t.length); sfx("click"); }); } // on lui parle : il répond autre chose
}
{ const m = modal; modal = function () { const r = m.apply(this, arguments); setTimeout(() => { const M = $("#modal"); if (M && !M.hidden) for (const i of M.querySelectorAll(".hostb img,.visst .vbust,.npcst img")) liveBust(i); }, 20); return r; }; }
// après une victoire, ils lèvent leurs armes l'un après l'autre
function liveCheer(e, wait) { if (!e) return; const go = () => { if (!LIVE.has(e.c)) return; if (liveVeil()) return void setTimeout(go, 400 + wait * .5); e.v.pose = "cast"; e.v.pt = 1.3; }; setTimeout(go, wait); }

// ═══════════ Fiche d'une créature : elle se tient chez elle, en grand ; un doigt la fait attaquer ═══════════
const monRegion = k => { const b = MONSTERS[k] && MONSTERS[k].boss && typeof bossBase === "function" ? bossBase(k) : k; return REGIONS.find(r => [...(r.pool || []), ...[].concat(r.elite || [], r.boss || [], r.boss2 || [])].includes(b)) || null; };
ACT.monSheet = k => {
  const M = MONSTERS[k]; if (!M) return; const R = monRegion(k), bg = M.boss && R && lairPic(R.id, k) || R && artHas("bg_" + R.id) && "bg_" + R.id || "bg_port", fem = typeof femU === "function" && femU({ key: k, side: "e" }) ? "e" : "", n = S.seen.monsters[k] || 0, tags = M.tags.map(t => t === "bete" ? "bête" : t).join(", ");
  const sk = M.sk.map(s => { let d = ""; try { d = skillText(s, null); } catch (e) { } return `<div class="skl" style="cursor:default">${ico(s.heal ? "heal" : s.m ? "sword" : "curse", "#e8b8a0")}<div style="flex:1;min-width:0"><b>${s.n}</b>${s.every ? ` <span class="tiny dim">tous les ${s.every} tours</span>` : ""}<div class="tiny">${s.summon ? "Appelle des renforts · " : ""}${d}</div></div></div>`; }).join(""), G = typeof bossMarkOf === "function" ? bossMarkOf(k) : null;
  const key = (ic, c, v, l) => `<div>${ico(ic, c, 26)}<b>${v}</b><small>${l}</small></div>`;
  modal(`<div class="hstage sheet mon" style="--rc:${M.boss ? "#c8342a" : M.elite ? "#c88a3a" : "#7a6a5a"};--bg:url(${artUrl(bg)})"><div class="hart">${canvasSlotHD("mon", 340, 290, 2.5)}</div><div class="hid"><h2>${esc(M.n)}</h2><p>${M.boss ? "Gardien" : M.elite ? "Élite" : "Créature"} · ${tags}${R ? " · " + esc(R.n) : ""}</p></div></div>
  <p class="small dim" style="text-align:center;margin:2px 0 8px">${n ? `Vaincu${fem} ${fmt(n)} fois` : `Croisé${fem}, jamais vaincu${fem}`}</p>${LORE[k] ? `<p class="lore" style="margin:8px 0 12px;font-size:16px;line-height:1.5">« ${LORE[k]} »</p>` : ""}
  <div class="hkey">${key("heart", "#e05050", fmt(M.hp), "PV de base")}${key("sword", "#e8c878", M.dmg[0] + "–" + M.dmg[1], "Dégâts")}${key("shield", "#9ab8e8", Math.round((M.prot || 0) * 100) + " %", "Protection")}${key("speed", "#e8c878", M.spd, "Vitesse")}</div>
  ${affinityHTML(M.tags)}${M.elite && !M.boss ? flawHTML({ key: k, elite: 1 }) : ""}${G ? `<div class="itx" style="--c:#b08aff"><b>${ico("curse", "#c8a0ff", 17)} Marque laissée : ${G.n}</b><span>${G.d}</span><span class="dim">Chaque héros présent à la victoire la porte. Elle se purifie à la Chapelle, et son bonus part avec elle.</span></div>` : ""}
  <h3 style="margin-top:14px">En combat</h3><div class="col">${sk}</div><p class="tiny dim" style="margin-top:8px">Rangs ${(M.rk || []).join(", ")} · esquive ${M.dodge || 0} · résistance ${M.res || 0}</p>`, { onClose: null, mount: m => fillCanvases(m, c => paintMon(c, k)) });
};
