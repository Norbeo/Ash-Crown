/* Tour complet du 24 déc. : expédition plus claire et plus prenante.
   1. relique au choix après une élite ; 2. fiche du gardien (l'essentiel d'abord) ; 3. veillée en un geste ;
   4. colporteur en lignes courtes ; 5. chargement discret. */

// ── 1 · relique au choix ──
// l'offre est gardée dans l'expédition (run.relicPend) : fermer le jeu avant de choisir ne la perd pas
function relicManual(run) { return run && !run.autoMap && !S.repeat && run.region !== "abime"; }
{ const gr = grantReward; grantReward = function (run, R) {
    if (UI.relicAsk && R && R.relic && relicManual(run)) { const L = relicOffer(run, R.relic); if (L.length > 1) { run.relicPend = L; R.relicPick = L; R.relic = null; } }
    return gr.apply(this, arguments); }; }
{ const ce = combatEnd; combatEnd = async function (over) { const n = CB.node; UI.relicAsk = !!(over === "win" && n && n.type === "elite" && !n.ambush); // seulement après une élite : le coffre et le gardien gardent leur tirage
    try { return await ce.apply(this, arguments); } finally { UI.relicAsk = false; } }; }
function relicCardHTML(k) { const R = RELICS[k], own = S.run.relics.includes(k);
  return `<button class="relc r${R.r}${R.cursed ? " bad" : ""}" data-a="relicTake" data-v="${k}"><span class="icbig">${icoOr("rel_" + k, R.cursed ? "skull" : "gem", R.cursed ? "#e05050" : ["#c8beaa", "#6ab0ff", "#c87aff"][R.r], 34)}</span><b>${R.n}</b><small>${gl(R.d)}${own ? " <i>Renforce la vôtre : +50 %.</i>" : ""}${R.cursed ? " <i>Maudite.</i>" : ""}</small></button>`; }
function relicPickHTML(L) { return `<h3 class="relh">Choisissez une relique</h3><div class="relcs">${L.map(relicCardHTML).join("")}</div>`; }
{ const rm = rewardModal; rewardModal = function (title, text, R, ups, onClose) {
    rm.apply(this, arguments); const run = S.run; if (!R || !R.relicPick || !run || !run.relicPend) return;
    const box = $("#modal .box"), foot = box && box.querySelector(".stickgo"); if (!foot) return;
    const at = box.querySelector(".xprs") || foot, d = document.createElement("div"); d.className = "relpick"; d.innerHTML = relicPickHTML(run.relicPend); at.parentNode.insertBefore(d, at);
    foot.hidden = true; }; }
// revenu sur la carte sans avoir choisi (jeu fermé entre-temps)
function relicResume() { const run = S.run; if (!run || !run.relicPend) return; if (!relicManual(run)) { const k = run.relicPend[0]; run.relicPend = null; addRelic(run, k); save(); return; }
  if (!$("#modal").hidden) return; modal(`<h2>${ico("gem", "#c87aff")} Butin de l'élite</h2><div class="relpick">${relicPickHTML(run.relicPend)}</div>`, { close: false }); }
{ const mm = SCREENS.map.mount; SCREENS.map.mount = function () { const r = mm && mm.apply(this, arguments); setTimeout(() => { if (UI.screen === "map") relicResume(); }, 500); return r; }; }
ACT.relicTake = (k, e) => {
  const run = S.run; if (!run || !run.relicPend || !run.relicPend.includes(k)) return;
  run.relicPend = null; addRelic(run, k); try { S.seen.relics && !S.seen.relics.includes(k) && S.seen.relics.push(k); } catch (x) { } save();
  sfx("holy"); buzz([15, 30, 40]);
  const P = $("#modal .relpick"); if (!P) { closeModal(); return refresh(); }
  const foot = $("#modal .stickgo");
  for (const b of P.querySelectorAll(".relc")) b.classList.add(b.dataset.v === k ? "won" : "lost"), b.removeAttribute("data-a");
  const h = P.querySelector(".relh"); if (h) h.textContent = "Relique gagnée";
  if (foot) foot.hidden = false; else setTimeout(() => { closeModal(); refresh(); }, 750);
};

// ── 2 · fiche du gardien : `bossBriefing` (37_000_ui_extras.js), l'essentiel d'abord, ses coups derrière un repli ──

// ── 3 · veillée : un bouton fait au mieux, chaque héros reste réglable ──
function vigilPlan() { // choix sensés : soigner si un héros est bas, apaiser si l'un est éprouvé, sinon préparer le combat
  const V = UI.vigil; if (!V) return []; const rh = relicHooks(S.run), al = campAlive(), low = al.some(h => h.hp != null && h.hp < heroStats(h, rh).hp * .7), str = Math.max(0, ...al.map(h => h.stress || 0));
  const pri = { panser: low ? 10 : 1, priere: str > 25 ? 6 : 1, recits: str > 25 ? 8 : 1, garde: 7, affuter: 6, reperer: 5, chant: 4, bouclier: 3 }, L = [];
  for (const h of al) for (const s of CAMP_SK[CLASSES[h.cls].role] || []) L.push({ h, s, w: pri[s.k] / Math.sqrt(s.c) });
  L.sort((a, b) => b.w - a.w); const out = [], used = { ...V.used }; let p = V.pts; for (const o of L) if (!used[o.h.id] && o.s.c <= p) { used[o.h.id] = 1; p -= o.s.c; out.push(o); }
  return out;
}
vigilHTML = function () {
  const V = UI.vigil, plan = vigilPlan();
  const rows = campAlive().map(h => { const C = CLASSES[h.cls], L = CAMP_SK[C.role] || [], u = V.used[h.id];
    return `<div class="vig${u ? " done" : ""}">${canvasSlotHD("h:" + h.id, 52, 58)}<div class="vigm"><b class="small">${esc(h.name.split(" ")[0])}</b> <span class="tiny dim">${C.n}</span><div class="vigs">${L.map(s => { const on = V.used[h.id + ":" + s.k], can = !u && V.pts >= s.c; return `<button class="vigb${on ? " on" : can ? "" : " off"}" ${can ? `data-a="vigil" data-v="${h.id}|${s.k}"` : ""}><b>${s.n} <i>${"●".repeat(s.c)}</i></b><small>${s.d}</small></button>`; }).join("")}</div></div></div>`; }).join("");
  return `<h2>${ico("camp", "#ff9a3a")} Veillée</h2>${V.talk && !V.log.length ? V.talk : ""}${V.log.length ? `<p class="small good" style="text-align:center;margin:4px 0">${V.log.map(esc).join(" ")}</p>` : ""}
    <p class="small" style="text-align:center;margin:6px 0">Points : <b class="gold">${"●".repeat(V.pts)}${"○".repeat(Math.max(0, CAMP_PTS - V.pts))}</b> <span class="dim">· un geste par héros</span></p>
    <div class="vigl">${rows}</div><div class="row stickgo" style="justify-content:center">${plan.length ? `<button class="btn ghost" data-a="vigilEnd">Passer</button><button class="btn main" data-a="vigilAuto">${ico("camp")}Faire au mieux</button>` : `<button class="btn main" data-a="vigilEnd">${ico("camp")}Reprendre la route</button>`}</div>`;
};
ACT.vigilAuto = () => { const V = UI.vigil; if (!V || !S.run) return; for (const { h, s } of vigilPlan()) { V.pts -= s.c; V.used[h.id] = 1; V.used[h.id + ":" + s.k] = 1; const m = campDo(h, s); if (m) V.log.push(m); } try { sfx("buff"); } catch (e) { } save(); vigilShow(); };

// ── 4 · colporteur : une ligne par article, ce qui est vendu disparaît ──
{ const ss = showShop; showShop = function (n) { ss.apply(this, arguments); const box = $("#modal .box"); if (!box) return; box.classList.add("shopb");
    const im = box.querySelector('img[src*="por_colporteur"]'); if (im) { im.removeAttribute("style"); im.className = "shopim"; }
    for (const b of box.querySelectorAll('[data-a="buy"]')) { const o = n.stock[+b.dataset.v], c = b.closest(".card"); if (!o || !c) continue; if (o.sold && !(o.it && S.run.loot.includes(o.it))) c.remove(); else { c.classList.add("shoprow"); if (o.sold) b.remove(); } }
    if (!box.querySelector(".card")) { const l = box.querySelector("p.lore"); if (l) l.textContent = "« Vous m'avez tout pris. Revenez quand vous voulez. »"; } }; }
