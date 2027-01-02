/* ═══════════ Clavier et manette (1er janv. 2027) ═══════════
   Flèches ou croix : passer d'un bouton à l'autre. Entrée, Espace ou A : valider (sans choix, le bouton rouge de l'écran). Échap ou B : revenir.
   En combat : 1 à 6 les compétences, haut et bas pour en changer, gauche et droite la cible, Entrée frappe ; A automatique, P potion, C compagnon, R retarder, T passer le tour.
   La manette envoie les mêmes touches que le clavier : une seule logique, `kfKey`. Rien ne change pour qui joue au doigt ou à la souris. */
const KF = { el: null, id: null, ac: null, at: 0, used: 0 };
const KF_TOP = "#proview .pro,.jackpot,#evo,#chapcard,#cine:not([hidden]),#modal:not([hidden])";
function kfRoot() { const L = [...document.querySelectorAll(KF_TOP)].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.height; }); return L.find(e => e.id !== "modal") || L[0] || document.getElementById("app"); }
function kfList(root) {
  const W = innerWidth, out = []; for (const e of root.querySelectorAll("button,[data-a],[data-go],summary,a[href],input,select")) { if (e.disabled || e.matches(".lock,.wlock") || e.closest("summary,.nextgoal") && !e.matches("summary,.nextgoal")) continue; const b = e.getBoundingClientRect(); if (b.width < 12 || b.height < 12 || b.right < 4 || b.left > W - 4) continue;
    const st = getComputedStyle(e); if (st.visibility === "hidden" || st.pointerEvents === "none" || +st.opacity < .05) continue; const p = out[out.length - 1]; if (p && p.e.contains(e) && Math.abs(p.b.width - b.width) < 6 && Math.abs(p.b.height - b.height) < 6) continue; out.push({ e, b }); } return out; }
const kfMain = root => [...root.querySelectorAll(".btn.main:not([disabled]):not(.off),#nextgoal,.pro")].find(e => e.getBoundingClientRect().width > 0);
const kfSig = e => [e.tagName, e.dataset.a || "", e.dataset.v || "", e.dataset.go || "", e.dataset.arg || "", e.dataset.opt || "", e.dataset.a || e.dataset.go ? "" : e.textContent.slice(0, 24)].join("|");
function kfSet(e, L) { if (KF.el) KF.el.classList.remove("kf"); KF.el = e; KF.id = e ? kfSig(e) : null; if (!e) return; e.classList.add("kf"); const b = e.getBoundingClientRect(); if (b.top < 70 || b.bottom > innerHeight - 90) e.scrollIntoView({ block: "center", behavior: S && S.opts.calm ? "auto" : "smooth" }); }
// après un rafraîchissement, le même bouton (même action) reste choisi
function kfCur(root, L) { if (KF.scr !== UI.screen + root.id) { KF.scr = UI.screen + root.id; if (KF.el) KF.el.classList.remove("kf"); KF.el = KF.id = null; } // autre écran ou autre fenêtre : on repart du bouton évident
  if (KF.el && KF.el.isConnected && root.contains(KF.el)) return L.find(q => q.e === KF.el) || null; const q = KF.id && L.find(q => kfSig(q.e) === KF.id); if (q) kfSet(q.e); else KF.el = null; return q || null; }
function kfMove(dx, dy) {
  const root = kfRoot(), L = kfList(root); if (!L.length) return; const c = kfCur(root, L);
  if (!c) { const m = kfMain(root), a = root.querySelector(".node.av,.choice:not([disabled])"); return kfSet(m || a || (L.find(q => q.b.top > 60) || L[0]).e); }
  if (c.e.matches(".node.av") && dx) { const N = [...root.querySelectorAll(".node.av")].map(e => [e, e.getBoundingClientRect()]).sort((p, q) => p[1].top - q[1].top || p[1].left - q[1].left).map(q => q[0]), i = N.indexOf(c.e); if (N.length > 1) { kfSet(N[(i + dx + N.length) % N.length]); sfx("hover"); } return; } // carte : gauche et droite passent d'un chemin à l'autre
  const cx = c.b.left + c.b.width / 2, cy = c.b.top + c.b.height / 2; let best = null, bs = 1e9;
  for (const q of L) { if (q.e === c.e || q.e.contains(c.e) && q.b.height > c.b.height * 3) continue; const x = q.b.left + q.b.width / 2, y = q.b.top + q.b.height / 2;
    const along = dx ? (dx > 0 ? q.b.left - c.b.right : c.b.left - q.b.right) : (dy > 0 ? q.b.top - c.b.bottom : c.b.top - q.b.bottom), mid = dx ? (x - cx) * dx : (y - cy) * dy; if (mid < 6 || along < -Math.min(dx ? c.b.width : c.b.height, 24)) continue;
    const over = dx ? Math.max(0, Math.max(q.b.top, c.b.top) - Math.min(q.b.bottom, c.b.bottom)) : Math.max(0, Math.max(q.b.left, c.b.left) - Math.min(q.b.right, c.b.right)), sc = Math.max(0, along) + over * 2.6 + Math.abs(dx ? y - cy : x - cx) * .25; if (sc < bs) { bs = sc; best = q; } }
  if (best) { kfSet(best.e); sfx("hover"); } }
function kfOk() {
  const root = kfRoot(), L = kfList(root), c = kfCur(root, L); let e = c && c.e; if (!e) e = kfMain(root); if (!e && root.id !== "app" && root.id !== "modal") e = root.querySelector("button") || root;
  if (!e) { const av = root.querySelectorAll(".node.av"); if (av.length === 1) e = av[0]; } if (!e) return kfMove(0, 1); e.click(); setTimeout(() => { const r = kfRoot(); if (!KF.el || !KF.el.isConnected || !r.contains(KF.el)) { const k = kfCur(r, kfList(r)); if (!k) { const ch = r.querySelector(".choice:not([disabled])"); kfSet(ch || null); } } }, 90); }
function kfBack() {
  const root = kfRoot(); if (root.id === "modal") { const b = root.querySelector(".box > button.btn[style*=absolute],.box > button[data-a=closeModal]"); if (b) b.click(); return; } if (root.id !== "app") { const b = root.querySelector("button"); (b || root).click(); return; }
  const pl = document.querySelector(".calmret"); if (pl) return pl.remove(); // une plaque d'accueil : elle se retire
  const h = document.querySelector("#view .hback,#view [data-a=back]"); if (h) return h.click(); if (UI.screen !== "bastion" && UI.screen !== "map" && UI.screen !== "combat") { const n = document.querySelector('#nav [data-go="bastion"]'); if (n && n.offsetWidth) n.click(); } }
{ const g0 = go; go = function (scr) { if (scr !== UI.screen) { if (KF.el) KF.el.classList.remove("kf"); KF.el = KF.id = KF.scr = null; } return g0.apply(this, arguments); }; }
const kfSkills = () => [...document.querySelectorAll('#cbar [data-a="cbSk"]')].filter(b => b.offsetWidth);
// en combat : rien ne part dans les 350 premiers millièmes d'un tour (un appui de parade un peu tardif ne doit pas frapper à la place du joueur)
{ const ss = selectSkill; selectSkill = function () { if (CB.actor !== KF.ac || !KF.tr || KF.tr !== CB.resolve) { KF.ac = CB.actor; KF.tr = CB.resolve; KF.at = performance.now(); } return ss.apply(this, arguments); }; }
function kfFight(k) {
  const fresh = performance.now() - KF.at < 350, act = a => { const b = document.querySelector(`#view [data-a="${a}"],#cbar [data-a="${a}"]`); if (b) { b.click(); return 1; } if (ACT[a] && CB.resolve) { ACT[a](); return 1; } return 0; };
  if (/^[1-6]$/.test(k)) { const b = kfSkills()[+k - 1]; if (b && !fresh) b.click(); return 1; }
  if (k === "a") return act("cbAuto"); if (k === "p") return act("cbPotion"); if (k === "r") return act("cbDelay"); if (k === "t") return act("cbPass"); if (k === "c") return act("cbPet"); if (k === "escape") return act("cbHub");
  if (!CB.resolve || !CB.sel) return /^(arrow|enter$| $)/.test(k) ? 1 : 0;
  if (k === "enter" || k === " ") { if (fresh) return 1; const s = CB.sel; if (s.potion) { if (s.best) choose({ potion: 1, tgt: s.best }); } else if (s.sk) ACT.cbSk(s.sk.isUlt ? "ult" : s.sk.id); return 1; }
  if (k === "arrowup" || k === "arrowdown" || k === "pageup" || k === "pagedown") { const L = kfSkills().filter(b => !b.classList.contains("no") && !b.disabled), i = L.findIndex(b => b.classList.contains("on")), n = L[(i + (k === "arrowup" || k === "pageup" ? -1 : 1) + L.length) % L.length]; if (n && !n.classList.contains("on")) n.click(); return 1; }
  if (k === "arrowleft" || k === "arrowright") { const s = CB.sel, X = u => (CB.vis[u.uid] || {}).x || 0, L = s.tg.slice().sort((a, b) => X(a) - X(b)); if (!s.best || L.length < 2) return 1; s.best = L[(L.indexOf(s.best) + (k === "arrowleft" ? -1 : 1) + L.length) % L.length]; sfx("hover"); return 1; }
  return 0; }
function kfKey(k, rep) {
  if (!S && UI.screen !== "title" && UI.screen !== "newgame") return 0; const app = kfRoot().id === "app";
  if (UI.screen === "combat" && app) return kfFight(k);
  if (/^[1-9]$/.test(k)) { const r = kfRoot(), L = r.id === "modal" ? [...r.querySelectorAll(".choice")] : r.id === "app" ? [...document.querySelectorAll("#nav [data-go]")].filter(e => e.offsetWidth) : []; const b = L[+k - 1]; if (b && !b.disabled) { b.click(); return 1; } return 0; }
  if (k === "arrowleft") return kfMove(-1, 0), 1; if (k === "arrowright") return kfMove(1, 0), 1; if (k === "arrowup") return kfMove(0, -1), 1; if (k === "arrowdown") return kfMove(0, 1), 1;
  if ((k === "enter" || k === " ") && !rep) return kfOk(), 1; if (k === "escape") return kfBack(), 1;
  if (k === "a" && UI.screen === "map" && app && ACT.mapAuto) return ACT.mapAuto(), 1;
  if (k === "pageup" || k === "pagedown") { const d = k === "pageup" ? -1 : 1, h = document.querySelector(`#view [data-a="heroTurn"][data-v="${d}"]`); if (app && h) return h.click(), 1; const T = [...document.querySelectorAll("#nav [data-go]")].filter(e => e.offsetWidth), i = T.findIndex(e => e.classList.contains("on") || e.getAttribute("aria-current")); if (app && T.length && i >= 0) { const n = T[(i + d + T.length) % T.length]; n.click(); return 1; } }
  return 0; }
if (HASWIN) {
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.target && /^(input|textarea|select)$/i.test(e.target.tagName) && !/^(checkbox|radio)$/i.test(e.target.type || "") || document.getElementById("retro") || typeof DJ !== "undefined" && DJ.on) return;
    const k = e.key.toLowerCase(); if (k === "tab") { KF.el && KF.el.classList.remove("kf"); return; } if (!/^(arrow(up|down|left|right)|enter| |escape|pageup|pagedown|[1-9]|[aprtc])$/.test(k)) return;
    try { audioInit(); } catch (x) { } if (kfKey(k, e.repeat)) { e.preventDefault(); if (document.activeElement && document.activeElement !== document.body && !e._pad) document.activeElement.blur(); if (!KF.used) { KF.used = 1; document.body.classList.add("kb"); } } });
  addEventListener("pointerdown", () => { document.body.classList.remove("gp"); if (KF.el) { KF.el.classList.remove("kf"); KF.el = null; KF.id = null; } if (KF.used) { KF.used = 0; document.body.classList.remove("kb"); } }, true);
  // manette : chaque bouton envoie une touche ; le stick gauche vaut la croix
  const GP = { raf: 0, p: {}, n: 0 }, GPK = { 0: " ", 1: "Escape", 2: "a", 3: "p", 4: "PageUp", 5: "PageDown", 8: "t", 9: "c", 12: "ArrowUp", 13: "ArrowDown", 14: "ArrowLeft", 15: "ArrowRight" };
  const pad = () => { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected); } catch (e) { return null; } };
  const send = (key, repeat) => { const e = new KeyboardEvent("keydown", { key, repeat, bubbles: true, cancelable: true }); e._pad = 1; document.body.classList.add("gp"); (document.activeElement || document.body).dispatchEvent(e); };
  const loop = () => { const g = pad(); if (!g) { GP.raf = 0; return; } GP.raf = requestAnimationFrame(loop); if (document.hidden) return; const t = performance.now(), on = {}; g.buttons.forEach((b, i) => { if (b.pressed && GPK[i]) on[GPK[i]] = 1; }); const [x = 0, y = 0] = g.axes; if (Math.abs(x) > .55 || Math.abs(y) > .55) on[Math.abs(x) > Math.abs(y) ? x > 0 ? "ArrowRight" : "ArrowLeft" : y > 0 ? "ArrowDown" : "ArrowUp"] = 1;
    for (const k in on) { if (!GP.p[k]) { GP.p[k] = t + 380; send(k, false); } else if (/^Arrow/.test(k) && t > GP.p[k]) { GP.p[k] = t + 130; send(k, true); } } for (const k in GP.p) if (!on[k]) delete GP.p[k]; };
  const start = () => { if (!GP.raf) GP.raf = requestAnimationFrame(loop); }; addEventListener("gamepadconnected", () => { start(); if (S && !S.padSeen) { S.padSeen = 1; toast("Manette reconnue : croix pour choisir, A pour valider, B pour revenir.", "good"); } });
  const b0 = buzz; buzz = function (p) { if (GP.raf && S && S.opts.haptic !== 0 && !S.opts.calm) try { const g = pad(), v = g && g.vibrationActuator; if (v) v.playEffect("dual-rumble", { duration: Math.min(300, [].concat(p).reduce((a, b) => a + b, 0)), strongMagnitude: .5, weakMagnitude: .6 }); } catch (e) { } return b0.apply(this, arguments); };
}
// Options : la liste des touches (écrans à souris, ou manette branchée)
const KEY_ROWS = [["Partout", [["← ↑ → ↓", "Croix", "Choisir un bouton"], ["Entrée, Espace", "A", "Valider ; sans choix, le bouton rouge"], ["Échap", "B", "Revenir, fermer ; pause en combat"], ["1 à 9", "", "Réponse d'un événement, onglet du bas"], ["Page ↑ ↓", "LB RB", "Héros ou onglet suivant"]]],
  ["En combat", [["1 à 6", "Croix ↑ ↓", "Compétence"], ["← →", "Croix ← →", "Cible"], ["Entrée, Espace", "A", "Frapper ; parer au bon moment"], ["A", "X", "Automatique"], ["P", "Y", "Potion"], ["C", "Start", "Ordre au compagnon"], ["T", "Select", "Passer le tour"], ["R", "", "Retarder"]]]];
ACT.keysHelp = () => modal(`<h2>Clavier et manette</h2>${KEY_ROWS.map(([t, L]) => `<h3>${t}</h3><table class="keyt"><tr><th>Clavier</th><th>Manette</th><th></th></tr>${L.map(([k, g, d]) => `<tr><td>${k.split(", ").map(x => `<kbd>${x}</kbd>`).join(" ")}</td><td>${g ? `<kbd>${g}</kbd>` : ""}</td><td>${d}</td></tr>`).join("")}</table>`).join("")}`);
{ const oh = SCREENS.options.html; SCREENS.options.html = function () { const s = oh.apply(this, arguments); if (!(typeof matchMedia !== "undefined" && matchMedia("(any-pointer:fine)").matches) && !document.body.classList.contains("gp")) return s; const i = s.indexOf('<div class="sep"></div>'); return i < 0 ? s : s.slice(0, i) + `<div class="row sp"><span>${ico("info")} Clavier et manette</span><button class="btn sm ghost" data-a="keysHelp">Voir les touches</button></div>` + s.slice(i); }; }
