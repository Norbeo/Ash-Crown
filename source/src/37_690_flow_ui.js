/* Rythme de l'expédition (24 déc.) : moins de fenêtres entre deux combats, un élan visible, et des consignes qui ne cachent plus personne. */

// ── 1 · victoire simple : un bandeau, pas une fenêtre ──
// Rien à choisir ni à équiper et personne ne monte de niveau : les gains s'affichent deux secondes sur la carte et l'on peut déjà avancer.
function vband(R, run) {
  const old = $("#vband"); if (old) old.remove(); const el = document.createElement("div"); el.id = "vband";
  const it = (ic, c, v) => `<span>${ico(ic, c, 18)}<b>+${fmt(v)}</b></span>`, M = R.mats || {}, n = elanOf(run);
  el.innerHTML = `<i>Victoire</i>${R.gold ? it("coin", "#e8c060", R.gold) : ""}${R.xp ? it("star", "#e8c878", R.xp) : ""}${M.fer ? it("iron", "#a8a8a8", M.fer) : ""}${M.essence ? it("essence", "#8ab8ff", M.essence) : ""}${R.elan ? `<em>Élan +${Math.round(R.elan * ELAN_STEP * 100)} %</em>` : (run.elan || 0) === 1 ? `<em>L'élan commence</em>` : run.elanLost ? `<em class="lost">Élan perdu</em>` : ""}`;
  if (R.feat) el.insertAdjacentHTML("beforeend", featHTML(R.feat)), el.classList.add("hasfeat");
  document.body.appendChild(el); setTimeout(() => el.classList.add("out"), R.feat ? 3000 : 2300); setTimeout(() => el.remove(), R.feat ? 3500 : 2800);
}
function featHTML(k) { const F = FEATS[k]; return F ? `<span class="feat" style="--fc:${F.c}" ${tipAttr(F.n, F.d)}>${ico(F.ic, F.c, 18)}<b>${F.n}</b><small>+${Math.round((F.gold || F.xp) * 100)} % ${F.gold ? "d'or" : "d'expérience"}</small></span>` : ""; }
{ const rm = rewardModal; rewardModal = function (title, text, R, ups = [], onClose) {
    const run = S.run, lone = title === "Victoire" && !text && run && UI.screen === "map" && S.tuto && S.tuto.vic && !ups.length && !(R.loot || []).length && !(R.shards || R.tome || R.relic || R.relicPick || R.gem || R.chal || R.champ || R.legend || R.uniq || (R.news || []).length || (R.mats && R.mats.cendre));
    if (lone) { vband(R, run); if (onClose) onClose(); else refresh(); return; }
    if (S.tuto) S.tuto.vic = 1;
    rm.apply(this, arguments);
    if (R && run && !$("#modal").hidden) { const c = $("#modal .rchips"), e = R.elan ? `Élan : +${Math.round(R.elan * ELAN_STEP * 100)} % d'or et d'expérience` : run.elanLost ? "Élan perdu : un héros a agonisé" : ""; if (c && e) c.insertAdjacentHTML("afterend", `<p class="elanl ${R.elan ? "" : "lost"}">${e}</p>`); if (c && R.feat) c.insertAdjacentHTML("afterend", `<div class="featl">${featHTML(R.feat)}</div>`); } }; }
{ const g3 = go; go = function (scr) { if (scr !== "map") { const e = $("#vband"); if (e) e.remove(); } return g3.apply(this, arguments); }; }

// ── 2 · l'élan sur la carte ──
// (sur la même ligne que les reliques, visible même en mode Immersion)
function elanTagHTML(run) { const n = run ? Math.min(ELAN_MAX, run.elan || 0) : 0; if (!n) return "";
  return `<span class="tag elan" ${tipAttr("Élan", "Chaque victoire sans qu'un héros agonise ajoute 5 % d'or et d'expérience au combat suivant, jusqu'à 30 %. Une agonie remet l'élan à zéro.")}>${ico("rage", "#ffb050", 14)}<b>+${Math.round(n * ELAN_STEP * 100)} %</b>${'<i class="on"></i>'.repeat(n)}${"<i></i>".repeat(ELAN_MAX - n)}</span>`; }

// ── 3 · première expédition : l'essentiel seulement (la veillée et l'ordre du gardien arrivent ensuite) ──
const firstRunOnly = () => (S.stats.runs || 0) <= 1 && !S.opts.showAll && !(typeof cycleN === "function" && cycleN());
{ const vo = vigilOpen; vigilOpen = function () { if (firstRunOnly()) return; return vo.apply(this, arguments); }; }

// ── 4 · héros blessés : le bouton de l'objectif les soigne d'un toucher, avant de proposer de repartir ──
function healNeed() { const L = restorePlan(), c = L.reduce((a, x) => a + x.c, 0), I = L.filter(x => x.t === "heal"), ci = I.reduce((a, x) => a + x.c, 0); if (!I.length) return null; return S.gold >= c ? { L, c, n: I.length } : S.gold >= ci ? { L: I, c: ci, n: I.length } : null; }
// les héros de tête qui ont craqué, quand l'or suffit pour tous
function calmNeed() { const T = S.heroes.filter(h => !h.dead).sort((a, b) => b.lvl - a.lvl).slice(0, 8), H = T.filter(cracked), c = H.reduce((a, h) => a + calmCost(h), 0); return H.length && S.gold >= c ? { H, c } : null; }
ACT.calmGo = () => { const C = calmNeed(); if (!C) return; for (const h of C.H) calmHero(h); sfx("holy"); save(); refresh(); toast(C.H.length > 1 ? `${C.H.length} héros ont retrouvé leurs esprits.` : `${esc(C.H[0].name.split(" ")[0])} a retrouvé ses esprits.`, "good"); };
{ const nh = nextGoalHTML; nextGoalHTML = function () { const h = nh.apply(this, arguments); try { const g = h && !S.run && nextGoal(), C = g && g.calm && calmNeed(); if (C) return h.replace(/<span class="ngq"[\s\S]*?<\/span>(?=<span class="nga">|<\/button>)/, `<span class="ngq heal" data-a="calmGo">${ico("heal", "#bff0a0", 18)}<b>Apaiser</b><i class="ngr">${fmt(C.c)} or</i></span>`); const N = h && !S.run && healNeed(); if (!N) return h;
      return h.replace(/<span class="ngq"[\s\S]*?<\/span>(?=<span class="nga">|<\/button>)/, `<span class="ngq heal" data-a="healGo">${ico("heal", "#bff0a0", 18)}<b>Soigner</b><i class="ngr">${fmt(N.c)} or</i></span>`); } catch (e) { return h; } }; }
ACT.healGo = () => { const N = healNeed(); if (!N) return; restoreApply(N.L); sfx("holy"); save(); refresh(); toast(`${N.n > 1 ? N.n + " héros soignés" : "Héros soigné"}. La compagnie peut repartir.`, "good"); };

// ── 5 · chapitre encore trop dur : on propose l'expédition la plus riche à la portée du groupe au lieu d'envoyer vers une défaite ──
function trainSpot() { const T = S.heroes.map(x => x.lvl).sort((a, b) => b - a).slice(0, 4), av = Math.round(T.reduce((a, b) => a + b, 0) / Math.max(1, T.length)); let best = null;
  for (const r of REGIONS) { if (r.id === "abime" || !regionUnlocked(r.id)) continue; for (let t = 0; t <= threatMax(r.id); t++) { const l = recLevel(r.id, t); if (l <= av + 1 && (!best || l > best.l)) best = { r, t, l }; } } return best && Object.assign(best, { av }); }
{ const nh = nextGoalHTML; nextGoalHTML = function () { const h = nh.apply(this, arguments); try { if (!h || S.run || /healGo|calmGo/.test(h)) return h; const g = nextGoal(); if (!g || g.a !== "goalGo") return h; const [id, th] = String(g.v).split(":"), rl = recLevel(id, +th || 0), B = trainSpot(); if (!B || rl - B.av < 3 || (B.r.id === id && B.t === (+th || 0))) return h;
      return h.replace(/(?:Vos héros : n|N)iv\.\s*(\d+)\s*·\s*conseillé\s*(\d+)/, "Niv.\u00a0$1\u00a0sur\u00a0$2").replace(/<span class="ngq"[\s\S]*?<\/span>(?=<span class="nga">|<\/button>)/, `<span class="ngq" data-a="goalGo" data-v="${B.r.id}:${B.t}">${ico("swords", "#ffd27a", 18)}<b>S'entraîner</b><i class="ngr">${esc(regShort(B.r))}${B.t ? " " + roman(B.t + 1) : ""}</i></span>`); } catch (e) { return h; } }; }
// nom court d'un chapitre pour un petit bouton : « Catacombes de Saint-Morne » → « Catacombes »
const regShort = r => { const n = r.n.replace(/^(Le|La|Les) |^L'/, ""); return n.length > 16 ? n.replace(/ (de|du|des|d') ?.*$/, "") : n; };
