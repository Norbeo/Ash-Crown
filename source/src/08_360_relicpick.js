/* Reliques au choix (24 déc.) : chaque élite en laisse une à coup sûr (hors Abîme, où elles restent plafonnées),
   et le joueur choisit parmi trois au lieu de subir un tirage. Les simulations et le mode automatique gardent le tirage simple. */
{ const rw = rewardFor; rewardFor = function (run, node) { const R = rw.apply(this, arguments);
    try { if (R && node && node.type === "elite" && !R.relic && run.region !== "abime") R.relic = randRelic(run, RNG, 1); } catch (e) { }
    return R; }; }
// deux autres propositions que `first`, jamais déjà possédées, de préférence d'effets différents
function relicOffer(run, first, n = 3) {
  const out = first ? [first] : [], pool = Object.keys(RELICS).filter(k => !run.relics.includes(k) && k !== first); let g = 0;
  while (out.length < n && pool.length && g++ < 200) { const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; if (RELICS[k].cursed && out.some(x => RELICS[x].cursed)) continue; if (RELICS[k].r === 2 && Math.random() < .5) continue; out.push(k); }
  return out;
}
