// ═══════════ Archives utiles (25 déc. 2026) : les synergies que VOS héros peuvent former, et les défis de classe par ordre d'avancement ═══════════
// quatre héros de la compagnie qui activent cette synergie (les plus puissants), ou null
function synParty(k) {
  const Y = SYNERGIES[k], H = S.heroes.filter(h => !isInjured(h)).sort((a, b) => heroPower(b) - heroPower(a)), P = [], role = h => CLASSES[h.cls].role, add = f => { const h = H.find(x => !P.includes(x) && f(x)); if (h) P.push(h); return !!h; };
  if (Y.need) for (const g of Y.need) { if (P.some(h => g.includes(h.cls))) continue; if (!add(h => g.includes(h.cls))) return null; }
  if (Y.tanks) while (P.filter(h => role(h) === "tank").length < Y.tanks) if (!add(h => role(h) === "tank")) return null;
  if (Y.roles) for (const r of Y.roles) if (!P.some(h => role(h) === r) && !add(h => role(h) === r)) return null;
  if (Y.count) for (const [r, n] of Object.entries(Y.count)) while (P.filter(h => role(h) === r).length < n) if (!add(h => role(h) === r)) return null;
  const ok = h => !(Y.none || []).includes(role(h));
  for (const r of ["tank", "soin"]) if (P.length < 4 && !P.some(h => role(h) === r)) add(h => role(h) === r && ok(h));
  while (P.length < 4 && add(ok)) { }
  return P.length && P.length <= 4 && activeSynergies(P.map(h => h.cls)).includes(k) ? P : null;
}
const synMissing = Y => (Y.need || []).filter(g => !S.heroes.some(h => g.includes(h.cls))).map(g => g.map(c => CLASSES[c] ? CLASSES[c].n : c).join(" ou "));
function synergiesHTML() {
  const big = Object.keys(SYNERGIES).filter(k => !/^(cs|rg)_/.test(k)), small = Object.keys(SYNERGIES).filter(k => /^(cs|rg)_/.test(k)), ids = ((UI.expe && UI.expe.party) || autoParty() || []).map(heroById).filter(Boolean), on = new Set(ids.length ? activeSynergies(ids.map(h => h.cls)) : []);
  const card = (k, b) => { const Y = SYNERGIES[k]; return `<div class="card synu" style="cursor:default"><div><b>${Y.n}</b><div class="tiny gold">${synergyNeedText(Y)}</div><div class="small">${gl(Y.d)}</div></div>${b}</div>`; };
  const act = big.filter(k => on.has(k)), can = big.filter(k => !on.has(k) && synParty(k)), no = big.filter(k => !on.has(k) && !can.includes(k)), miss = {}; for (const k of no) for (const c of synMissing(SYNERGIES[k])) miss[c] = (miss[c] || 0) + 1;
  const top = Object.entries(miss).filter(x => !/ ou /.test(x[0])).sort((a, b) => b[1] - a[1])[0];
  return `<p class="small dim">Certaines classes se complètent : parties ensemble, elles renforcent tout le groupe.</p>
    ${act.length ? `<h3>Actives dans votre équipe (${act.length})</h3><div class="grid" style="--min:280px">${act.map(k => card(k, `<span class="tag good">Active</span>`)).join("")}</div>` : ""}
    ${can.length ? `<h3 style="margin-top:12px">Possibles avec vos héros (${can.length})</h3><div class="grid" style="--min:280px">${can.map(k => card(k, `<button class="btn sm" data-a="synGo" data-v="${k}">Former</button>`)).join("")}</div>` : ""}
    ${no.length ? `<h3 style="margin-top:12px">À débloquer (${no.length})</h3>${top ? `<p class="small dim">Recruter la classe <b>${top[0]}</b> en ouvrirait jusqu'à ${top[1]}.</p>` : ""}<div class="grid" style="--min:280px">${no.map(k => { const m = synMissing(SYNERGIES[k]); return card(k, m.length ? `<span class="tiny dim synm">Il manque :<br>${m.join(", ")}</span>` : ""); }).join("")}</div>` : ""}
    <h3 style="margin-top:12px">Serments de classe (${small.length})</h3><p class="small dim">Petits bonus qui s'ajoutent d'eux-mêmes : toute équipe de quatre en réunit une dizaine.</p><div class="grid" style="--min:280px">${small.map(k => card(k, on.has(k) ? `<span class="tag good">Active</span>` : "")).join("")}</div>`;
}
ACT.synGo = k => { const P = synParty(k); if (!P) return; if (S.run) return toast("Au retour de l'expédition.", "bad"); UI.expe = UI.expe || {}; go("expe"); UI.expe.party = P.map(h => h.id); ACT.expePane("team"); toast(`Équipe formée : ${SYNERGIES[k].n}.`, "good"); };
// défis de classe : le plus proche d'un palier d'abord, récompense annoncée ; les classes terminées en portraits
classChCodexHTML = function () {
  const W = S.classWins || {}, RW = [[300, 1], [900, 3], [2500, 6]], L = CLASS_IDS.map(c => { const n = W[c] || 0, g = CLASS_GOALS.findIndex(x => x > n); return { c, n, g, own: S.heroes.some(h => h.cls === c), p: g < 0 ? 2 : n / CLASS_GOALS[g] }; });
  const go = L.filter(x => x.g >= 0).sort((a, b) => b.own - a.own || b.p - a.p), done = L.filter(x => x.g < 0);
  return `<p class="small dim">Battez des gardiens avec une classe dans le groupe : trois paliers, trois récompenses.</p><div class="grid" style="--min:280px">${go.map(x => `<div class="card synu" style="cursor:default${x.own ? "" : ";opacity:.62"}"><div><b>${CLASSES[x.c].n}</b><div class="bar xp" style="margin:5px 0"><i style="width:${100 * x.p}%"></i></div><div class="tiny dim">${x.n} / ${CLASS_GOALS[x.g]} gardiens${x.own ? "" : " · classe absente de la compagnie"}</div></div><span class="synr">+${fmt(RW[x.g][0])}${ico("coin", "#e8c060", 14)} +${RW[x.g][1]}${ico("shard", "#c090ff", 14)}</span></div>`).join("")}</div>
    ${done.length ? `<h3 style="margin-top:12px">Terminés (${done.length})</h3><div class="row" style="gap:6px;flex-wrap:wrap">${done.map(x => `<span class="tag good">${CLASSES[x.c].n} · ${x.n}</span>`).join("")}</div>` : ""}`;
};
