/* Niveau d'aventure : ce que l'expédition vient de rapporter au niveau commun de la compagnie (1er janv. 2027).
   startRun retient l'expérience d'aventure du départ ; endRun écrit res.adv = { l0, l1, p0, p1, bld, next } : niveaux avant et après, avancée dans le niveau, bâtiments que ce niveau libère, prochain palier qui en libère. */
function advAt(x) { const l = 1 + Math.floor(Math.sqrt(x / 3)), a = 3 * (l - 1) * (l - 1); return { l, p: (x - a) / (3 * l * l - a) }; }
function advStep(x0, x1) {
  const A = advAt(x0), Z = advAt(x1), K = Object.keys(S.bld).filter(k => bldCost(k)), req = k => bldAdvReq(k), nx = Math.min(...K.map(req).filter(r => r > Z.l), Infinity);
  return { l0: A.l, l1: Z.l, p0: A.p, p1: Z.p, bld: K.filter(k => req(k) > A.l && req(k) <= Z.l && !(k === "forge" && forgeHeroOk())), next: nx === Infinity ? null : { l: nx, n: K.filter(k => req(k) === nx).length } };
}
{ const sr = startRun; startRun = function () { const x = S ? advXp() : 0, run = sr.apply(this, arguments); if (run) run.advX = x; return run; }; }
{ const er = endRun; endRun = function () { const run = S && S.run, x = run && !run.duel ? run.advX : null, res = er.apply(this, arguments); try { if (res && x != null) { const x1 = advXp(); if (x1 > x) res.adv = advStep(x, x1); } } catch (e) { } return res; }; }
/* Le compagnon aussi : res.petUp = { id, l0, l1, p0, p1, evo } ; avant, il gagnait ses niveaux sans que rien ne le dise. */
{ const sr = startRun; startRun = function () { const run = sr.apply(this, arguments); if (run && run.pet && !run.duel) run.px0 = [petLvl(run.pet), S.pets.xp[run.pet] || 0]; return run; }; }
{ const er = endRun; endRun = function () { const run = S && S.run, q = run && !run.duel && run.pet && run.px0, res = er.apply(this, arguments); try { if (res && q) { const id = run.pet, l = petLvl(id), x = S.pets.xp[id] || 0; if (l > q[0] || x > q[1]) res.petUp = { id, l0: q[0], l1: l, p0: l > q[0] ? 0 : q[1] / petXpNeed(l), p1: x / petXpNeed(l), evo: petCanEvolve(id) ? 1 : 0 }; } } catch (e) { } return res; }; }
