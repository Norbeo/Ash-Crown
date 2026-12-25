/* Butin assuré (24 déc.) : après SURE_N gardiens d'affilée sans objet Légendaire ou mieux, le suivant en donne un à coup sûr.
   Le compteur se voit au bilan et sur la feuille « Butin » : le joueur sait toujours où il en est. */
const SURE_N = 4;
const sureLeft = () => Math.max(1, SURE_N - ((S && S.sure) || 0));
{ const rw = rewardFor; rewardFor = function (run, node) { const R = rw.apply(this, arguments);
    try { if (S && R && node && node.type === "boss") {
        if (R.loot.some(it => it.rar >= 4)) S.sure = 0;
        else if ((S.sure || 0) + 1 >= SURE_N) { R.loot.push(lootGear(runLevel(run, node) + 3, .1, null, 4)); R.sure = 1; S.sure = 0; }
        else S.sure = (S.sure || 0) + 1; } } catch (e) { }
    return R; }; }

// Connexion : chaque jour joué avance d'une case ; un jour d'absence ne fait rien perdre
loginTick = function () { const A = AD().login, d = adDay(); if (A.last === d) return; A.streak = (A.last ? A.streak : 0) % 7 + 1; A.last = d; };
// Changement de saison : les récompenses déjà gagnées mais pas encore prises sont encaissées, jamais effacées
{ const pa = passAdd; passAdd = function () { try { const P = AD().pass; if (P.s && P.s !== passSeason()) for (let l = 1; l <= Math.min(PASS_LV, passLvl()); l++) if (!P.got.includes(l)) passClaim(l); } catch (e) { } return pa.apply(this, arguments); }; }
