/* L'épreuve de la résolution : à 100 de stress, un héros craque ou se révèle (stressAfterBattle, 08_060).
   C'était calculé en silence ; c'est maintenant une scène, entre le combat et le butin. Un seul bouton, présent dès le début.
   Ensuite le héros le montre en combat (afflBark), sur la route et sur sa fiche (affName, affTag). */
const RESOLVE_SAY = {
  paranoia: ["Vous chuchotez. Je vous entends chuchoter.", "Ne marchez pas derrière moi. Personne.", "Lequel d'entre vous les a prévenus ?"],
  desespoir: ["On ne rentrera pas. On le sait tous.", "À quoi bon lever le bras, encore une fois ?", "Partez devant. Ça ira plus vite."],
  rage: ["ENCORE ! Qu'ils reviennent !", "Écartez-vous, ou je frappe dans le tas !", "Je ne sens plus rien. C'est parfait."],
  terreur: ["Là. Derrière toi. Tu ne le vois pas ?", "Je veux rentrer. Je veux rentrer.", "Éteignez ça ! Il nous voit !"],
  inebranlable: ["J'ai touché le fond. Il est solide.", "Qu'ils essaient encore.", "Je n'ai plus peur. C'est étrange, non ?"],
  vigilant: ["Tout est devenu si clair.", "Je les vois venir, maintenant. Tous.", "Chut. Troisième arche, à gauche."],
};
const RESOLVE_CRY = {
  paranoia: ["C'est un piège !", "Qui a dit ça ?", "Ne me touche pas."], desespoir: ["À quoi bon…", "C'est fini.", "Ils sont trop."], rage: ["ENCORE !", "Pousse-toi !", "À MOI !"], terreur: ["Non, non, non…", "Il me regarde.", "On rentre ? On rentre."],
  inebranlable: ["Je tiens.", "Essaie encore.", "Pas aujourd'hui."], vigilant: ["Je t'ai vu.", "À gauche. Maintenant.", "Trop lent."],
};
function resolveScene(z, then) {
  const h = heroById(z.id), A = AFFLICTIONS[z.a]; if (!h || !A) return false; const bad = !!A.bad, nm = affName(z.a, h), d = A.d.replace(/^Vertu : /, "");
  if ((S.opts.speed || 1) >= 4) { toast(`<b>${esc(h.name.split(" ")[0])}</b> : ${nm}. ${d}`, bad ? "bad" : "epic"); return false; }
  const reg = S.run && S.run.region, bg = artHas("bg_" + reg) ? "bg_" + reg : "bg_bourg", k = S.opts.calm ? .5 : 1; UI.resvT = Date.now();
  modal(`<div class="hstage sheet hire resv ${bad ? "ko" : "ok"}" style="--k:${k};--rc:${bad ? "#d8402a" : "#ffd27a"};--bg:url(${artUrl(bg)})"><i class="rvd"></i><div class="hart">${canvasSlotHD("sheet", 288, 360, 2.5)}</div><div class="hid"><p class="rvt">La résolution ${deNom(esc(h.name.split(" ")[0]))} est mise à l'épreuve…</p><h2 class="rvn">${nm}</h2></div></div>
    <p class="hirel rve">« ${pick(RESOLVE_SAY[z.a])} »</p><p class="hiren rve ${bad ? "bad" : "good"}">${d}</p><p class="small dim rve" style="text-align:center;margin:4px 0 0">${bad ? "Une nuit à la Taverne y mettra fin." : "Cette force ne quittera plus ce héros."}</p>
    <div class="row stickgo"><button class="btn main" data-a="closeModal">Continuer</button></div>`, { close: false, onClose: () => setTimeout(then, 0), mount: m => fillCanvases(m, c => paintHero(c, h, true)) });
  if (typeof MNAV !== "undefined") { MNAV.stack = []; MNAV.held = null; }
  const box = document.querySelector("#modal .resv"), at = (t, f) => setTimeout(() => { if (box && box.isConnected && !$("#modal").hidden) f(); }, t * k); sfx("bell");
  try { drumTick(); } catch (e) { } at(620, () => buzz(18)); at(1120, () => buzz(26));
  at(1650, () => { const el = box.querySelector(".hart"); if (bad) { sfx("dark"); sfx("heavy"); buzz([60, 40, 120]); if (!S.opts.calm) box.classList.add("bshk"); fxDomAt(el, "shadow", 230, { z: 9999, al: .9 }); fxDomAt(el, "curse", 150, { z: 9999, al: .8, fy: .3 }); } else { sfx("holy"); sfx("level"); buzz([30, 30, 70]); fxDomAt(el, "holy", 210, { z: 9999 }); } });
  stageHail("#modal .resv", 1650 * k); return true; }
// avant la fenêtre de butin (ou celle d'un étage de l'Abîme) : une scène par héros éprouvé, puis la suite
function resolveFirst(then) { const L = S && S.run && !S.run.duel && S.run.stressLog || []; if (!L.length) return then(); S.run.stressLog = []; save();
  const next = () => { const z = L.shift(); if (!z) return then(); let ok = false; try { ok = resolveScene(z, next); } catch (e) { console.warn("résolution", e.message); } if (!ok) next(); }; return next(); }
{ const rm = rewardModal; rewardModal = function () { const a = arguments, me = this; return resolveFirst(() => rm.apply(me, a)); }; }
{ const am = autoModalStep; autoModalStep = function () { if (S && S.run && S.run.autoMap && document.querySelector("#modal:not([hidden]) .resv") && Date.now() - (UI.resvT || 0) < 4200) return true; return am.apply(this, arguments); }; } // en automatique, la scène se regarde avant de passer
// en combat : un mot, de temps en temps, au début de son tour
function afflBark(u) {
  const h = u && u.side === "h" && heroById(u.hid), L = h && h.affl && RESOLVE_CRY[h.affl]; if (!L || (CB.speed || 1) >= 4 || CB.lastBark && SC.t - CB.lastBark < 2.4 || CB.afR === CB.B.round || !chance(CB.B.round === 1 ? .7 : .3)) return;
  const v = CB.vis[u.uid], q = L.filter(t => !BARK_LAST.includes(t)); if (!v || !q.length) return; const t = pick(q), bad = AFFLICTIONS[h.affl].bad; BARK_LAST.push(t); if (BARK_LAST.length > 7) BARK_LAST.shift(); CB.lastBark = SC.t; CB.afR = CB.B.round;
  CB.txt.push({ id: u.uid + "b", x: v.x, y: v.y - 210 * CB.scale, text: "« " + t + " »", col: bad ? "#ff9a8a" : "#ffe7a0", t: 0, life: 2.2, bark: 1 }); }
// sur la route : un filet violet sous la vie dès 25 de stress, rouge quand le héros a craqué (une vertu protège du stress pour de bon : rien à montrer)
function stressBar(h) { const s = Math.round(h.stress || 0), A = h.affl && AFFLICTIONS[h.affl]; return A && !A.bad || s < 25 && !A ? "" : `<div class="mst${A ? " ko" : ""}" ${tipAttr(A ? affName(h.affl, h) : "Stress " + s + " / 100", A ? A.d : "À 100, un héros craque… ou se révèle. Le feu de camp et la Taverne l'apaisent.")}><i style="width:${A ? 100 : s}%"></i></div>`; }
// le cœur bat tant que rien n'est décidé, puis se tait d'un coup
if (typeof drumWant === "function") { const dw = drumWant; drumWant = function () { const w = dw.apply(this, arguments); if (S && S.opts && S.opts.sound && S.opts.drums !== 0 && Date.now() - (UI.resvT || 0) < (S.opts.calm ? 800 : 1600) && document.querySelector("#modal:not([hidden]) .resv")) w.drum_heart = .8; return w; }; }
