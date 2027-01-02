/* Chasse à la panoplie : on choisit une panoplie, et un gardien sur deux en laisse une pièce, choisie parmi celles qui manquent à l'un des héros partis.
   Les ennemis ont +15 % de PV. Le choix reste d'une expédition à l'autre (S.setHunt = { k, n }), rien ne se perd à l'arrêter.
   L'idée datait de novembre (run.setRun) mais son bouton avait disparu avec l'ancien écran d'expédition. */
const SETH_N = 2, SETH_HP = .15, SETH_CH = 5, SETH_W = ["", "chaque", "deux", "trois", "quatre"][SETH_N];
const setHuntOpen = () => typeof S !== "undefined" && !!S && regionsCleared() >= SETH_CH;
const setHunt = () => setHuntOpen() && S.setHunt && SETS[S.setHunt.k] ? S.setHunt : null;
function setHuntPick(k) { S.setHunt = { k: SETS[k] ? k : "", n: (S.setHunt && S.setHunt.n) || 0 }; return S.setHunt; }
const setRunOn = run => !!(run && run.setRun && SETS[run.setRun] && !run.duel && !run.special && !run.rush && !run.daily && run.region !== "abime");
{ const sr = startRun; startRun = function () { const run = sr.apply(this, arguments), H = run && setHunt(); if (H) { run.setRun = H.k; if (!setRunOn(run)) run.setRun = null; } return run; }; }
// la pièce la plus utile : le héros le plus avancé dans la panoplie, et un emplacement qui lui manque
function setPieceBest(run, key) {
  const H = run.party.map(heroById).filter(Boolean).map(h => ({ h, n: setCount(h)[key] || 0, miss: ["wpn", "arm", "tr1", "tr2"].filter(s => !(h.gear[s] && h.gear[s].set === key)) })).filter(x => x.miss.length).sort((a, b) => b.n - a.n);
  if (!H.length) return setPieceFor(run, key); const top = H.filter(x => x.n === H[0].n), x = pick(top), h = x.h, kind = pick(x.miss).slice(0, 3).replace(/^tr./, "tr");
  let tier = 1; for (let t = 1; t <= TIER_MAX; t++) if (h.lvl >= TIER_LVL[t]) tier = t; if (!h.evo) tier = Math.min(tier, 5);
  const rar = Math.max(4, rollRarity(.3, 4)), it = kind === "tr" ? makeGear("tr", null, 1, rar) : makeGear(kind, h.cls, tier, rar, null, kind === "arm" && tier >= 6 ? h.evo : null); it.set = key; return it;
}
