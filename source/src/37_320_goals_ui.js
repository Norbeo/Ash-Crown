/* Objectifs : la liste des prochaines étapes utiles (histoire, menace, évolution, bâtiments, passe, compagnons), bouton « Objectifs » du Bastion. */
ACT.goals = () => {
  const G = goalsList();
  modal(`<h2>${ico("star", "#e8c878")} Objectifs</h2><p class="tiny dim">Les prochaines étapes utiles, de la plus importante à la moins pressée.</p>
    <div class="col">${G.map(g => `<div class="row card" style="gap:10px;cursor:pointer" data-a="${g.a}" data-v="${g.v}">${ico(g.ic, g.col, 22)}<div style="flex:1;min-width:0"><b class="small">${g.t}</b><div class="tiny dim">${g.d}</div></div><span class="gold">›</span></div>`).join("") || `<div class="empty">Rien d'urgent. L'Abîme vous attend.</div>`}</div>`);
};
ACT.goalBld = k => { closeModal(); if (UI.screen !== "bastion") go("bastion"); openBuilding(k, k === "taverne" ? "rec" : undefined); };
ACT.goalGo = v => { closeModal(); const [r, t] = String(v).split(":"); UI.expe = UI.expe || {}; try { UI.expePane = "dest"; go("expe"); if (typeof ACT.pickReg === "function") ACT.pickReg(r); if (t != null && typeof ACT.threat === "function") ACT.threat(+t); } catch (e) { go("expe"); } };
{ const hr = hubRailHTML; hubRailHTML = function () { const n = goalsList().filter(g => g.p >= 80).length; return hr.apply(this, arguments).replace(/<\/div>\s*$/, `<button class="hrail" data-a="goals" title="Objectifs">${ico("star", "#e8c878", 22)}<span>Objectifs</span>${n ? `<i>${n}</i>` : ""}</button></div>`); }; }
