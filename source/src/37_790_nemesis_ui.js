/* ═══════════ Ennemi juré : visible partout où il compte ═══════════
   L'ennemi qui achève un héros garde un surnom et attend dans le même chapitre (08_340). Il a droit à une entrée,
   à une ligne « À gagner » à la Porte et à une carte « Et maintenant ? » : on repart pour se venger. */
const nemReg = () => { const N = S && S.nemesis; return N && MONSTERS[N.key] ? regionById(N.region) : null; };
function nemIntro(u) { const N = S.nemesis || {}, auto = (S.repeat && S.repeat.n) || (S.run && S.run.autoMap);
  return auto ? showBanner("Ennemi juré", u.name, "#ff8a4a", 1100) : bossIntro(Object.assign({}, u, { boss: 0 }), { sub: "Ennemi juré", title: N.victim ? `Il a terrassé ${N.victim}` : "", q: N.gold ? `Prime : ${fmt(N.gold)} or et un objet Épique` : "" }); }
ACT.nemGo = () => { const R = nemReg(); if (!R) return; closeModal(); if (S.run) return go("map"); go("expe"); if (UI.expe) { UI.expe.region = R.id; UI.expe.threat = Math.min(UI.expe.threat || 0, threatMax(R.id)); refresh(); } };
{ const xp = xpPrizes; xpPrizes = function (E) { const L = xp.apply(this, arguments), R = nemReg(); if (R && E && E.region === R.id) { L.unshift(["skull", `<em class="nemn">Vengeance : <b>${esc(S.nemesis.n)}</b>, ${fmt(S.nemesis.gold)} or et un objet Épique</em>`]); L.length = Math.min(L.length, 3); } return L; }; }
{ const ng = nearGoals; nearGoals = function (max = 3) { const L = ng.apply(this, arguments), R = nemReg(); if (!R || S.run) return L; return [{ ic: "skull", t: `Venger ${esc(S.nemesis.victim)}`, d: `${esc(S.nemesis.n)} rôde : ${esc(R.n)}`, p: 1, a: "nemGo", v: "", g: "nem", lab: "Traquer" }].concat(L).slice(0, max); }; }
