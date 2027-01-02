/* Les deux autres triptyques (31_010) : l'Envers, une fois, avant la première scène du chapitre XI ; l'épilogue, entre la dernière scène et la fenêtre du nouveau cycle (showFinale, 37_000). À revoir dans Archives › Chroniques. */
{ const sc = showScene; showScene = function (reg, done, custom) { if (reg === "racines" && !custom && S && !(S.tri || {}).acte2 && triHas("acte2")) { const a = arguments, me = this; return triShow("acte2", () => sc.apply(me, a)); } return sc.apply(this, arguments); }; }
/* Proposer un nouveau cycle : une seule fenêtre pour la fin de l'histoire, les Chroniques et les séries. Ce qu'on garde, ce qu'on gagne, ce qui change ; tous les chiffres viennent des données (cycleLoot, recLevel, CYCLE_EVENTS…). */
function cycleGains() {
  const c = cycleN(), n = c + 1, ev = CYCLE_EVENTS.filter(e => e.cyc === n).length, at = f => { const k = S.cycle; S.cycle = n; try { return f(); } finally { S.cycle = k; } }, pc = v => Math.round(v * 100), o = [];
  const [lv, go, xp, dm] = at(() => [recLevel(REGIONS[0].id, 0), pc(cycleLoot() * prestigeGold() - 1), pc(cycleLoot() - 1), prestigeDmg()]);
  o.push(["sword", "#e8c878", `+${pc(dm - prestigeDmg())} % de dégâts et de PV`, "Tous vos héros, pour toujours"]);
  o.push(["coin", "#e8c060", `+${go} % d'or, +${xp} % d'expérience`, c ? `Au lieu de +${pc(cycleLoot() * prestigeGold() - 1)} % et +${pc(cycleLoot() - 1)} %` : "Dans tous les chapitres"]);
  o.push(c ? ["gem", "#c090ff", `+${pc(at(cycleLuck))} % de chance de belles qualités`, "Butin et récompenses"] : ["gem", "#c090ff", "Toutes les qualités dès le chapitre I", "Le Céleste n'attend plus le chapitre XIII"]);
  o.push(["star", "#e8c878", "3 points de constellation", "À placer dans le Butin"]);
  if (!c) o.push(["paw", "#d8b080", "Les compagnons légendaires", `${Object.keys(LEGEND_PET_DEF).length} bêtes, à gagner par des exploits`]);
  else if (ev) o.push(["eye", "#9ac0e8", `${ev > 1 ? ev + " nouvelles rencontres" : "Une nouvelle rencontre"}`, "Sur la route"]);
  return { n, lv, o };
}
function cycleModal(title, lore, yes, no, opt) {
  const G = cycleGains(), im = ["ev_fin2", "bg_" + lastChapter(), "bg_port"].find(artHas);
  modal(`<h2 class="ban" style="--ban:url(${artUrl(im)});--banp:50% 42%">${title}</h2><p class="lore" style="text-align:center">${lore}</p><p class="cyk">L'histoire reprend au chapitre I, face à des ennemis de niveau ${G.lv}. <b>Vous gardez tout</b> : héros, objets, bâtiments, compagnons.</p>
    <div class="cyg">${G.o.map(([i, c, t, d]) => `<div>${ico(i, c, 30)}<span><b>${t}</b><small>${d}</small></span></div>`).join("")}</div>${opt || !retroOk() ? "" : `<div class="row" style="justify-content:center"><button class="btn ghost sm" data-a="retro">${ico("scroll")}Votre histoire en images</button></div>`}
    <div class="row stickgo cyb"><button class="btn ghost" data-a="${no[0]}">${no[1]}</button><button class="btn main" data-a="${yes}">Cycle ${roman(G.n + 1)}</button></div>`, opt);
}
