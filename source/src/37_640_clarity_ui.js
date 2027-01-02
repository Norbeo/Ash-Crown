// ===== Clarté et envie de continuer (23 déc. 2026) =====
// 1 butin lisible en un écran · 2 bilan qui dit quoi faire ensuite · 3 premiers pas guidés par le geste
// 4 objectif toujours visible · 5 commandes de combat nommées · 6 typographie (« ? » jamais seul à la ligne)

// ── 6 · espaces insécables devant ? ! : ; % » (dans le texte seulement, jamais dans les balises) ──
// « 3 objet(s) » → « 3 objets » : accord avec le dernier nombre rencontré
function frPlur(h) { if (h.indexOf("(s)") < 0) return h; let n = 2; return h.replace(/(\d[\d\u00a0\u202f]*)|\(s\)/g, (m, d) => { if (d) { n = +d.replace(/\D/g, ""); return m; } return n > 1 ? "s" : ""; }); }
{ const t0 = toast; toast = function (h, ...a) { return t0.call(this, typeof h === "string" ? frPlur(h) : h, ...a); }; }
function frTypo(h) { return typeof h !== "string" ? h : frPlur(h).replace(/>[^<]+/g, t => t.replace(/ ([?!:;%»›])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(×\s?\d+)\.(\d)/g, "$1,$2").replace(/(\d)\.(\d+)(?=[ \u00a0]?%)/g, "$1,$2").replace(/([>\s(][+−-]?)(\d{4,9})(?=[\s)·]|$)/g, (m, a, n) => /^20[23]\d$/.test(n) ? m : a + n.replace(/\B(?=(\d{3})+$)/g, "\u00a0"))); } // milliers séparés partout (sauf les années)
{ const m0 = modal; modal = function (html, o) { return m0.call(this, frTypo(html), o); }; }
for (const k in SCREENS) if (SCREENS[k] && SCREENS[k].html) { const h0 = SCREENS[k].html; SCREENS[k].html = function () { return frTypo(h0.apply(this, arguments)); }; }

// ── barres d'expérience : avant → après, avec le reste à gagner quand le niveau est tout proche ──
function xpRowHTML(h, gained, up) {
  const need = xpNeed(h.lvl), to = clamp(h.xp / need, 0, 1), from = up ? 0 : clamp((h.xp - (gained || 0)) / need, 0, 1), left = Math.ceil(need - h.xp);
  return `<div class="xpr ${up ? "up" : ""}">${canvasSlot("xp:" + h.id, 40, 40)}<div class="xpb"><div class="row sp" style="gap:0 6px"><b>${esc(h.name.split(" ")[0])}</b><span class="tiny ${up ? "gold" : to >= .75 ? "good" : "dim"}">${up ? `Niv. ${h.lvl} !` : to >= .75 ? `→ niv. ${h.lvl + 1}` : `niv. ${h.lvl}`}</span></div><div class="xpt"><i style="--a:${(from * 100).toFixed(1)}%;--b:${(to * 100).toFixed(1)}%"></i></div></div></div>`;
}
const xpPaint = root => fillCanvases(root, (c, id) => { const p = id.split(":"); const h = heroById(p[1]); if (h) paintHero(c, h); });

// ── 1 · récompenses : ressources en jetons, expérience en barres, un seul conseil d'équipement par objet ──
function lootAdviceHTML(it) {
  const run = S.run; if (!run || !run.loot.includes(it)) return "";
  const hs = runEquipTargets(it); if (!hs.length) { // pas encore portable : dire pour qui et à partir de quel niveau
    const w = S.heroes.filter(h => h.cls === it.cls && h.lvl < TIER_LVL[it.tier] && (!it.evo || !h.evo || h.evo === it.evo)).sort((x, y) => y.lvl - x.lvl)[0], g = S.heroes.find(h => canEquip(h, it) && !(S.run && S.run.party.includes(h.id)));
    return `<div class="tiny ${w || g ? "gold" : "dim"}">${g ? `Pour ${esc(g.name.split(" ")[0])}, resté au Bastion.` : w ? `Pour ${esc(w.name.split(" ")[0])}, dès le niveau ${TIER_LVL[it.tier]} (encore ${TIER_LVL[it.tier] - w.lvl}).` : "Personne ne peut le porter pour l'instant : il rentrera au Bastion."}</div>`; }
  const rh = relicHooks(run), L = hs.map(h => ({ h, D: gearDelta(h, it, rh) })).sort((a, b) => b.D.score - a.D.score), B = L[0], best = B.D.score > 0;
  const pc = (n, v) => v >= .01 ? `<span class="chip up">${n} +${Math.round(v * 100)} %</span>` : "";
  const why = pc("Dégâts", B.D.dps || 0) + pc("Survie", B.D.surv || 0) || (B.D.old ? "" : `<span class="chip up">Emplacement libre</span>`);
  return `<div class="runeq ladv">${best ? `<div class="eqrow lbest"><button class="btn gold sm" data-a="runEquip" data-v="${it.id}:${B.h.id}">${ico("up", "#8ad06a", 12)}Équiper ${esc(B.h.name.split(" ")[0])}</button><span class="lwhy">${why}</span><div class="eqcmp"></div></div>` : `<div class="tiny dim">Rien de mieux que l'équipement actuel : à garder ou à recycler.</div>`}
    <details class="lmore"><summary>${best ? "Comparer ou choisir un autre héros" : "Comparer quand même"}</summary>${L.map(x => equipRow(x.h, it, "runEquip", it.id + ":" + x.h.id, rh)).join("")}</details></div>`;
}
// objet en une ligne : caractéristiques de même nom réunies, les trois plus fortes, puis les effets par leur nom ; le détail est dans la fiche (toucher l'objet)
function itemShort(it) {
  if (it.kind === "tr") return trinketText(it) ? gl(trinketText(it)) : itemLine(it);
  const M = {}, add = (n, v, pct) => { const k = n + (pct ? "%" : ""), o = M[k] = M[k] || { n, v: 0, pct, w: 0 }; o.v += v; o.w += pct ? v : v / 100; };
  for (const [n, v] of itBase(it, it.up)) add(n, v, true); if (it.kind === "arm") add("protection", ARM_PROT[it.tier] || 0, true);
  for (const f of it.aff || []) { const A = AFFIXES[f.k]; add(A.n, f.v, A.fmt === "pct"); }
  const L = Object.values(M).filter(o => Math.round(o.pct ? o.v * 100 : o.v)).sort((a, b) => b.w - a.w), n = 3;
  return L.slice(0, n).map(o => `<b>+${o.pct ? Math.round(o.v * 100) + " %" : Math.round(o.v)}</b> ${o.n}`).join(" · ") + (L.length > n ? ` <span class="dim">+ ${L.length - n} autre${L.length - n > 1 ? "s" : ""}</span>` : "")
    + (it.mod && ITEM_MODS[it.mod] ? `<br><b style="color:#ffb848">✦ ${ITEM_MODS[it.mod].n}</b>` : "") + (it.set && SETS[it.set] ? `${it.mod ? " · " : "<br>"}<b style="color:${SETS[it.set].c}">❖ ${SETS[it.set].n}</b>` : "");
}
// Légendaire et mieux : la carte arrive scellée (nom de la qualité), puis s'ouvre dans un éclat ; coupé en animations rapides ou mode apaisé
function grandMin() { const L = S.heroes.slice().sort((a, b) => b.lvl - a.lvl).slice(0, 4).flatMap(h => Object.values(h.gear || {})).filter(Boolean), m = L.length ? L.reduce((a, g) => a + g.rar, 0) / L.length : 0; return Math.min(9, Math.max(4, m >= 3.5 ? Math.round(m) + 1 : 4)); } // en fin de partie, seulement ce qui dépasse l'équipement porté : l'éclat reste rare
const grandVif = () => (S.opts.speed || 1) >= 2 || !!S.opts.quick, grandOn = i => i.rar >= 4 && (S.opts.speed || 1) < 4 && !S.opts.calm && i.rar >= grandMin(), grandCls = i => grandOn(i) ? grandVif() ? " lgrand vif" : " lgrand" : "", /* ×2 : ouverture deux fois plus courte ; ×4 : pas de sceau */ grandAttr = i => grandOn(i) ? ` data-q="${RARITY[i.rar].n}"` : "";
function grandReveal(root) { for (const c of (root || document).querySelectorAll(".lgrand")) { const d = parseInt(c.style.getPropertyValue("--d")) || 0; setTimeout(() => { if (c.isConnected) sfx("dark"); }, d + 60); setTimeout(() => { if (!c.isConnected) return; sfx(c.matches(".r4") ? "bell" : "holy"); buzz([25, 30, 70]); }, d + (c.matches(".vif") ? 480 : 820)); } }
const itemHead = i => `<div data-a="itemInfo" data-v="${i.id}"><b class="rar${i.rar}">${gearName(i)}</b><div class="tiny dim">${RARITY[i.rar].n}${i.cls ? " · " + CLASSES[i.cls].n : ""}</div><div class="tiny lshort">${itemShort(i)}</div></div>`;
// créatures vaincues pour la première fois : leur image, leur nom, et où en est le Bestiaire (toucher ouvre la fiche)
function newMonHTML(run) { const L = (run && run.newMon || []).filter(k => MONSTERS[k] && artHas("mon_" + (MONSTERS[k].art || k))); if (run) run.newMon = null; if (!L.length) return ""; const [n, all] = colCounts().bestiaire;
  return `<div class="nmr"><small>${L.length > 1 ? "Nouvelles créatures" : "Nouvelle créature"} · Bestiaire <b>${n}</b> sur ${all}</small><div>${L.slice(0, 4).map((k, i) => `<button data-a="monSheet" data-v="${k}" style="--d:${500 + i * 160}ms"><i style="background-image:url(${artUrl("mon_" + (MONSTERS[k].art || k))})"></i><b>${esc(MONSTERS[k].n)}</b></button>`).join("")}</div></div>`; }
rewardModal = function (title, text, R, ups = [], onClose) {
  const run = S.run, chips = [], chip = (ic, c, v, n, cls = "") => chips.push(`<span class="rchip ${cls}" style="--d:${chips.length * 70}ms">${ico(ic, c, 20)}<b data-count="${v}">+${fmt(v)}</b><small>${n}</small></span>`);
  if (R.gold) chip("coin", "#e8c060", R.gold, "or"); if (R.xp) chip("star", "#e8c878", R.xp, "xp par héros");
  if (R.shards) chip("shard", "#c090ff", R.shards, R.shards > 1 ? "éclats" : "éclat"); if (R.tome) chip("book", "#9ad0ff", R.tome, R.tome > 1 ? "tomes" : "tome");
  const M = R.mats || {}; if (M.fer) chip("iron", "#a8a8a8", M.fer, "ferraille"); if (M.essence) chip("essence", "#8ab8ff", M.essence, "essence"); if (M.cendre) chip("ember", "#ff8a4a", M.cendre, "cendre royale");
  const N = [];
  if (R.chal) N.push([ico("trophy", "#e8c878", 20), `Défi réussi : ${CHALLENGES[R.chal].n}`, "Or doublé et un objet en plus."]);
  if (R.npcFoe) N.push([ico("skull", "#ff9a7a", 20), `${esc(NPC_FOES[R.npcFoe.k][1])}, c'est fini`, `Prime de ${fmt(R.npcFoe.gold)} or et un objet Épique ou mieux.`]);
  if (R.nem) N.push([ico("skull", "#ff9a7a", 20), `${esc(R.nem.victim)} est vengé${R.nem.vf ? "e" : ""}`, `Prime de ${fmt(R.nem.gold)} or et un objet Épique ou mieux.`]);
  for (const x of R.news || []) N.push(x);
  if (R.setNew) N.push([`<b style="color:${SETS[R.setNew.set].c};font-size:22px">❖</b>`, `Chasse à la panoplie : ${SETS[R.setNew.set].n.replace(/^Panoplie /, "")}`, "La pièce promise est dans le butin."]);
  else if (R.setStep) N.push([`<b style="color:${SETS[run.setRun].c};font-size:22px">❖</b>`, "Chasse à la panoplie", `Encore ${SETH_N - R.setStep} gardien${SETH_N - R.setStep > 1 ? "s" : ""} avant la prochaine pièce.`]);
  if (R.fav) N.push([ico("trophy", "#ffd27a", 20), `Trophée d'élite : ${gearName(R.fav)}`, "Cette élite ne le lâche qu'une fois sur dix."]);
  if (R.sure) N.push([ico("gem", "#ffb040", 20), `${RARITY[4].n} promis, ${RARITY[4].n} tenu`, `${SURE_N - 1} gardiens sans grande trouvaille : celui-ci la devait.`]);
  if (R.absolu) N.push([ico("crown", "#ffd27a", 20), "Gardien Absolu vaincu", `Un point de constellation, 2 éclats et une pièce de palier ${TIER_ROM[TIER_MAX]}.`]);
  if (R.seals && R.seals.length) { const L = R.seals, k = L[0]; N.push(L.length > 1 ? [ico("seal", "#e05a4a", 26), "Sceaux : " + L.map(x => SEALS[x].n).join(" · "), `${L.length === 3 ? "Les trois" : "Deux"} d'un coup : +${L.length * SEAL_SH} éclats.`, "rwseal"] : [ico("seal", "#e05a4a", 26), `Sceau « ${SEALS[k].n} »`, `Gardien vaincu ${SEALS[k].d(run.region)} : +${SEAL_SH} éclat.`, "rwseal"]); }
  if (R.seals && R.sealFull) N.push([ico("crown", "#ffd27a", 24), "Chapitre scellé", `Ses trois sceaux sont à vous : +${SEAL_ALL} éclats, et +${Math.round(SEAL_GOLD * 100)} % d'or ici, à jamais.`]);
  if (R.champ) N.push([ico("crown", "#ff9a6a", 20), "Champion vaincu", "Butin Épique."]);
  if (R.legend) N.push([ico("star", "#ffd27a", 20), "Légende de la semaine accomplie", "+5 éclats et un objet Mythique."]);
  if (R.gem && typeof gemName === "function") { const [k, l] = R.gem.split(":"); N.push([gemIco(R.gem, 20), `Gemme : ${gemName(R.gem)}`, `${GEMS[k].d(gemVal(k, +l))}, à sertir à la Forge sur un objet ${RARITY[5].n}.`]); }
  if (R.relic) N.push([`<span class="icbig">${icoOr("rel_" + R.relic, "gem", "#c87aff", 22)}</span>`, `Relique : ${RELICS[R.relic].n}`, gl(RELICS[R.relic].d) + (run && (run.relicUp || {})[R.relic] ? " (renforcée : +50 %)" : "")]);
  const party = R.xp && run ? runParty().filter(h => !run.fallen.includes(h.id)) : [], loot = (R.loot || []).slice().sort((a, b) => b.rar - a.rar);
  const gm = grandMin(), card = (i, k) => `<div class="lootc r${i.rar}${grandCls(i)}"${grandAttr(i)} style="--rc:${RARITY[i.rar].c};--d:${250 + k * (i.rar >= gm ? grandVif() ? 340 : 620 : 160)}ms">${slotHTML(i, "itemInfo", i.id)}<div style="flex:1;min-width:0">${itemHead(i)}${lootAdviceHTML(i)}</div></div>`;
  // d'abord ce qui sert : grande trouvaille ou objet à équiper tout de suite ; le reste après l'expérience
  const rh = run ? relicHooks(run) : [], sert = i => i.rar >= gm || (run && run.loot.includes(i) && runEquipTargets(i).some(h => gearDelta(h, i, rh).score > 0)), L1 = loot.filter(sert), L2 = loot.filter(i => !L1.includes(i));
  modal(`<h2>${ico("chest", "#e8c878")} ${title}</h2>${text ? `<p class="lore">${text}</p>` : ""}
    ${chips.length ? `<div class="rchips">${chips.join("")}</div>` : ""}
    ${L1.map(card).join("")}
    ${party.length ? `<div class="xprs">${party.map(h => xpRowHTML(h, R.xp, ups.includes(h))).join("")}</div>` : ""}
    ${ups.filter(h => h.lvl === EVO_LVL).map(h => `<div class="reward gold">${ico("up", "#e8c878", 20)}<b>${esc(h.name)} peut choisir sa voie !</b></div>`).join("")}
    ${N.map(([i, t, d, c]) => `<div class="reward ${c || ""}"><span class="rwi">${i}</span><div style="min-width:0"><b class="gold">${t}</b><div class="tiny">${d}</div></div></div>`).join("")}
    ${L2.map((i, k) => card(i, k + L1.length)).join("")}
    ${title === "Coffre" ? "" : newMonHTML(run)}
    <div class="row stickgo"><button class="btn main" data-a="closeModal">Continuer</button></div>`, { close: false, mount: xpPaint, onClose: onClose || (() => refresh()) });
  countUp($("#modal"));
  sealStamp($("#modal"));
  grandReveal($("#modal"));
  if (ups.length) sfx("level"); if (loot.some(i => i.rar === 3) || loot.some(i => i.rar > 3 && !grandOn(i))) { setTimeout(() => sfx("win"), 350); buzz([20, 40, 60]); }
};
// les montants défilent jusqu'à leur valeur (coupé en animations rapides ou mode apaisé)
// un sceau pris : le cachet tombe quand la ligne arrive sous les yeux
function sealStamp(root) { if (S.opts.calm || typeof IntersectionObserver === "undefined") return; const io = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { const r = e.target; io.unobserve(r); setTimeout(() => { r.classList.remove("wait"); if (!r.isConnected) return; r.classList.add("go"); setTimeout(() => { sfx("block"); buzz && buzz(25); }, 230); }, 420); } }, { threshold: .6 }); for (const r of root.querySelectorAll(".rwseal")) { r.classList.add("wait"); io.observe(r); } }
function countUp(root) {
  if (!root || S.opts.quick || S.opts.calm) return;
  for (const el of root.querySelectorAll("[data-count]")) { const v = +el.dataset.count; if (!(v > 4)) continue; const t0 = performance.now(), dur = 650;
    const f = now => { if (!el.isConnected) return; const p = clamp((now - t0) / dur, 0, 1); el.textContent = "+" + fmt(Math.round(v * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
}

// ── 2 · « C'est tout proche » : les trois progrès les plus près d'aboutir ──
function nearGoals(max = 3) {
  const L = [], add = o => L.push(o);
  try { for (const k of Object.keys(BUILDINGS)) { if (k === "porte" || !bldAdvOk(k)) continue; const c = bldCost(k); if (!c) continue; const p = Math.min(1, S.gold / Math.max(1, c.gold), c.shards ? (S.shards || 0) / c.shards : 1);
    add({ ic: BUILDINGS[k].ic || "castle", t: `Améliorer : ${bldName(k)}`, d: p >= 1 ? "Vous avez de quoi payer." : S.gold < c.gold ? `encore ${fmt(c.gold - S.gold)} or` : `encore ${c.shards - (S.shards || 0)} éclats`, p, a: "goalBld", v: k, g: "bld" }); } } catch (e) { }
  try { for (const h of S.heroes) { const p = h.xp / xpNeed(h.lvl); add({ ic: "up", t: `${h.name.split(" ")[0]} : niveau ${h.lvl + 1}${h.lvl + 1 === EVO_LVL ? " et sa voie" : ""}`, d: `encore ${fmt(Math.ceil(xpNeed(h.lvl) - h.xp))} xp`, p: Math.min(.99, p), a: "goalHero", v: h.id, g: "xp" }); } } catch (e) { }
  try { const id = S.pet; if (id && petCanEvolve(id)) { const c = PET_EVO_COST, p = Math.min(1, S.gold / c.gold, S.mats.essence / c.essence, (S.shards || 0) / c.shards); add({ ic: "paw", t: `${petName(id)} peut évoluer`, d: p >= 1 ? "Vous avez de quoi payer." : "Il manque de quoi payer.", p, a: "petInfo", v: id, g: "pet" }); } } catch (e) { }
  try { for (const g of goalsAll()) { if (g.st === "ready") { if (/Améliorer/.test(g.t)) continue; add({ ic: g.ic, t: g.t, d: g.d, p: 1, a: g.a, v: g.v, g: g.cat }); } else if (g.n && g.st === "todo" && g.n[1] > 1) add({ ic: g.ic, t: g.t, d: g.d, p: g.n[0] / g.n[1], a: g.a, v: g.v, g: "n" }); } } catch (e) { }
  L.sort((a, b) => b.p - a.p); const out = [], cnt = {};
  for (const o of L) { if (o.p < .4 || out.length >= max) break; const cap = o.g === "bld" || o.g === "xp" ? 1 : 2; if ((cnt[o.g] = (cnt[o.g] || 0) + 1) > cap) continue; out.push(o); }
  return out;
}
function nearHTML() {
  const L = nearGoals(); if (!L.length) return "";
  return `<h3 class="nearh">Et maintenant ?</h3><div class="near">${L.map((o, i) => `<button class="nearc ${o.p >= 1 ? "ok" : ""}" style="--d:${300 + i * 120}ms" data-a="${o.a || "goals"}" data-v="${esc(String(o.v == null ? "" : o.v))}">${o.face ? npcFace(o.face, 44) : ico(o.ic || "star", "#ffd27a", 20)}<span class="nct"><b>${o.t}</b><small>${o.d || ""}</small>${o.p < 1 ? `<span class="xpt"><i style="--a:0%;--b:${Math.round(o.p * 100)}%"></i></span>` : ""}</span><span class="ncp">${o.p >= 1 ? o.lab || "Prêt" : Math.floor(o.p * 100) + " %"}</span></button>`).join("")}</div>`;
}
// bilan : expérience, puis la suite ; les chiffres du combat sont repliés
{ const rs0 = runSummaryHTML; runSummaryHTML = function (res) {
    const hs = (res.sum && res.sum.heroes || []).map(m => ({ m, h: heroById(m.id) })).filter(x => x.h);
    return `${hs.length ? `<div class="xprs" style="margin-top:8px">${hs.map(x => xpRowHTML(x.h, x.m.xp || 0, (x.m.xp || 0) > x.h.xp)).join("")}</div>` : ""}${nearHTML()}<details class="lmore bilan"><summary>Détails de l'expédition</summary>${rs0.apply(this, arguments)}</details>`; }; }
{ const rh = SCREENS.results.html; SCREENS.results.html = function () { // le geste suivant reste sous le pouce
    return rh.apply(this, arguments).replace('<div class="row" style="justify-content:center;margin-top:12px">', '<div class="row stickgo" style="justify-content:center">'); }; }

// ── 4 · objectif visible aussi en mode Immersion, dit par Frère Anselme ──
{ const nh = nextGoalHTML; nextGoalHTML = function () {
    let h = nh.apply(this, arguments); if (!h) return h;
    if (S.stats && !S.stats.runs) return `<button id="nextgoal" class="nextgoal first" data-a="bld" data-v="porte"><span class="ngk">${artHas("por_anselme") ? `<img src="assets/por_anselme.webp" alt="">` : ico("map", "#ffd27a", 20)}</span><span class="ngt"><i>Premier pas</i><b>Franchissez la Porte</b><small>Quatre combats, un gardien, du butin.</small></span><span class="nga">›</span></button>`;
    if (immersOn() && artHas("por_anselme")) h = h.replace(/<span class="ngk">[\s\S]*?<\/span>(?=<span class="ngt">)/, `<span class="ngk"><img src="assets/por_anselme.webp" alt=""></span>`);
    return h.replace(/<b>Histoire\s*:\s*([a-zé])/, (m, c) => "<b>" + c.toUpperCase()).replace(/<b>Histoire\u00a0:\s*([a-zé])/, (m, c) => "<b>" + c.toUpperCase()); }; }
{ const as = anselmeSays; anselmeSays = function () { if ($("#nextgoal")) return; return as.apply(this, arguments); }; }
{ const bm = SCREENS.bastion.mount; SCREENS.bastion.mount = function () { const r = bm && bm.apply(this, arguments);
    try { if (S && !S.run && S.stats && !S.stats.runs) { const p = document.querySelector('#view .hot[data-v="porte"]'); if (p) p.classList.add("guidehot"); } } catch (e) { } return r; }; }

// ── 3 · premier combat : on apprend en jouant (3 étapes), le reste s'explique quand cela arrive ──
COACH.length = 0;
COACH.push(
  { t: "À vous de frapper", d: "Votre attaque est déjà choisie. <b>Touchez un ennemi cerclé de rouge.</b>", el: "#cb-skills", at: "hero", act: 1 },
  { t: "Lisez leurs intentions", d: "L'icône au-dessus d'un ennemi annonce son prochain coup : <b>épées</b>, il frappe un héros ; <b>flammes</b>, il frappe tout le groupe. Abattez d'abord le plus dangereux.", gl: "intention", at: "hero" },
  { t: "Chacun à sa place", d: "Le héros <b>le plus proche de l'ennemi</b> encaisse les coups : gardez-y un tank. Les losanges <b>bleus</b> disent d'où une compétence se lance, les <b>rouges</b> qui elle touche.", gl: "rang", at: "tl" });
const COACH_TIPS = {
  ult: ["Ultime prête", "C'est le bouton qui brille : le coup le plus puissant de ce héros.", "ultime"],
  agony: ["Un héros agonise", "<b>Soignez-le ou donnez-lui une potion</b> avant le prochain coup : il n'est pas encore mort.", "agonie"],
  low: ["Le groupe vacille", "Moral trop bas (jauge en haut à gauche), coups plus faibles. Critiques et ennemis tués le font remonter.", "resolution"],
  twice: ["Encore plus vite", "<b>Retouchez la compétence choisie</b> : elle part sur la cible à l'anneau d'or."] };
{ const cs = coachShow; coachShow = function () { const r = cs.apply(this, arguments), C = COACH[UI.coach], el = $("#coach");
    if (el && C) el.innerHTML = frTypo(el.innerHTML);
    // première étape : une attaque est toujours sélectionnée, même si c'est un soigneur qui commence
    if (C && C.act && CB.actor && CB.B && !(CB.sel && CB.sel.sk && ["e", "ae"].includes(CB.sel.sk.t || "e"))) { const sk = CB.actor.skills.find(k => (k.t || "e") === "e" && canUse(CB.B, CB.actor, k)); if (sk) selectSkill(sk); else if (el) { const q = el.querySelector("p"); if (q) q.innerHTML = "Votre compétence est déjà choisie. <b>Touchez un personnage cerclé.</b>"; } }
    if (el && C && C.act) { const b = el.querySelector('[data-a="coachNext"]'); if (b) b.remove(); el.classList.add("act");
      const sk = el.querySelector('[data-a="coachSkip"]'), hd = el.querySelector(".row.sp"); if (sk && hd) { const old = sk.closest(".row"); sk.className = "coachskip"; hd.appendChild(sk); if (old && old !== hd && !old.querySelector("button,.gl")) old.remove(); } } // une phrase, et « Passer » en petit
    document.body.classList.toggle("coach1", !!(C && C.act)); return r; }; }
function coachTip(k) {
  if (!S || !S.tuto || UI.coach != null || $("#coach,#cevt") || (S.tuto.tips = S.tuto.tips || {})[k]) return false; const T = COACH_TIPS[k]; S.tuto.tips[k] = 1; save();
  const el = document.createElement("div"); el.id = "coach"; el.className = "panel frame at-bottom"; el.dataset.k = k;
el.classList.add("tip"); el.innerHTML = frTypo(`<p class="small"><b class="gold">${T[0]}.</b> ${T[1]}${T[2] ? ` <span class="gl" data-tip="${T[2]}">En savoir plus</span>` : ""}</p><button class="btn sm" data-a="coachTipOk">Compris</button>`);
  document.body.appendChild(el); return true;
}
{ const au = ACT.cbAuto; if (au) ACT.cbAuto = function () { const e = $("#coach.tip"); if (e) e.remove(); return au.apply(this, arguments); }; }
ACT.coachTipOk = () => { const e = $("#coach"); if (e) e.remove(); };
{ const ch = choose; choose = function (a) { const e = $("#coach"); if (UI.coach === 0 && CB.resolve && !CB.busy) { UI.coachWait = 1; document.body.classList.remove("coach1"); if (e) e.remove(); } else if (UI.coach == null && e) e.remove(); return ch.apply(this, arguments); }; }
{ const g2 = go; go = function (scr) { if (scr !== "combat") { const e = $("#coach"); if (e) e.remove(); document.body.classList.remove("coach1"); if (UI.coach != null) { UI.coach = null; UI.coachWait = 0; if (S && S.tuto) S.tuto.coach = 1; } } return g2.apply(this, arguments); }; }

// ── 5 · barre de combat : quatre grandes compétences, puis les actions simples ; commandes du haut nommées ──
{ const cb2 = cbBar; cbBar = function (u) { const r = cb2.apply(this, arguments);
    try { const box = $("#cb-skills"); if (box && u) { box.classList.toggle("hasult", !!box.querySelector(".ult.ready")); const bar = $("#cbar"); if (bar) { CB.barH = bar.offsetHeight + 6; cbLayout(); } }
      if (u && u.side === "h") { if (UI.coachWait) { UI.coachWait = 0; UI.coach++; setTimeout(coachShow, 250); }
        else if (S.tuto && S.tuto.coach && !CB.auto && CB.B) { if (CB.B.heroes.some(h => h.agony)) coachTip("agony"); else if (u.ultV >= 100) coachTip("ult"); else if (CB.B.morale <= 20) coachTip("low"); else if ((S.stats.wins || 0) >= 1 && CB.B.enemies.filter(alive).length > 1) coachTip("twice"); } }
    } catch (e) { } return r; }; }
{ const cm = SCREENS.combat.mount; SCREENS.combat.mount = function () { const r = cm && cm.apply(this, arguments);
    try { const N = { cbSpeed: "Vitesse", cbAuto: "Mode", cbLogShow: "Journal", cbFlee: "Fuir", cbHub: "Pause" };
      for (const b of document.querySelectorAll("#cb-tr button[data-a]")) if (N[b.dataset.a] && !b.querySelector("small")) b.insertAdjacentHTML("beforeend", `<small>${N[b.dataset.a]}</small>`); } catch (e) { } return r; }; }
{ const ss = selectSkill; selectSkill = function () { const r = ss.apply(this, arguments), d = $("#cb-desc"); if (d) d.innerHTML = frTypo(d.innerHTML); return r; }; }
