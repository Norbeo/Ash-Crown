/* ═══════════ Fins d'expédition : chaque mode dit ce qui s'est passé ═══════════
   Avant : un raid, une Épreuve ou l'Arène gagnés s'affichaient « Retraite ». `res.head` = [titre, phrase, réussi]. */
function rwLine(ic, col, t, d) { return `<div class="reward rwd">${ico(ic, col, 22)}<div><b>${t}</b>${d ? `<small>${d}</small>` : ""}</div></div>`; }
function rwFold(L, n) { return L.length <= n + 1 ? L.join("") : L.slice(0, n).join("") + `<details class="lmore"><summary>${L.length - n} autres récompenses</summary>${L.slice(n).join("")}</details>`; }
const WIPE_END = ", sans leur butin.";
function wipeHead(run) { // la déroute dit où la compagnie est tombée
  if (S.opts.hardcore) return ["Déroute", run.region === "abime" ? `Personne n'est revenu de la profondeur ${run.floor}. Le Bastion allume une bougie pour chacun.` : "Personne n'est revenu. Le Bastion allume une bougie pour chacun."];
  if (run.region === "abime") return ["Déroute", `Tombés à la profondeur ${run.floor}. Des inconnus remontent vos héros${WIPE_END}`];
  if (run.arena) return ["Déroute", "Vos anciens compagnons ont eu le dernier mot. Ils vous laissent repartir" + WIPE_END];
  if (run.trial) return ["Épreuve manquée", "Personne n'est resté debout. L'Épreuve reste ouverte."];
  if (run.rush) { const n = run.map ? run.map.flat().filter(x => x.done).length : 0; return ["Déroute", n ? `${n} gardien${n > 1 ? "s" : ""} abattu${n > 1 ? "s" : ""} avant de tomber. Des inconnus ramènent vos héros${WIPE_END}` : "Le premier gardien a suffi. Des inconnus ramènent vos héros" + WIPE_END]; }
  return null; }
function runHead(run, outcome) { const done = run.map && run.map.flat().every(n => n.done); if (outcome === "wipe" && !run.raid && !run.duel) return wipeHead(run);
  if (run.raid) { const H = run.raidHit; return run.raidWin || run.raidDown ? ["Colosse abattu", "Il s'effondre enfin. On parlera de ce jour longtemps.", 1] : H ? ["Assaut terminé", `${H.pct} % des PV arrachés. Il en reste ${H.left} % pour le prochain assaut.`, 1] : null; }
  if (run.arena) return done && outcome !== "wipe" ? ["Échos vaincus", "Les ombres de vos anciens compagnons s'inclinent et s'effacent.", 1] : null;
  if (run.trial) { if (outcome === "wipe") return null; const N = CLASSES[run.trial].n; return done && !run.fallen.length ? ["Épreuve réussie", `${N} : trait « Éprouvé » et tenue de l'Épreuve gagnés.`, 1] : done ? ["Épreuve manquée", "Un héros est tombé : l'Épreuve se gagne sans perte. Elle reste ouverte."] : null; }
  if (run.rush && outcome === "victory") return ["Gardiens vaincus", "Tous, l'un après l'autre. Vos héros tiennent encore debout.", 1];
  if (run.region === "abime" && outcome === "retreat") return ["Retour de l'Abîme", `Vous remontez de la profondeur ${run.floor}, chargés de ce qu'elle gardait.`, run.floor > 1 ? 1 : 0];
  return null; }
{ const er = endRun; endRun = function (outcome) { const run = S && S.run; let H = null, g = 0; try { if (run) { H = runHead(run, outcome); g = run.raidHit ? run.raidHit.g : 0; } } catch (e) { }
    const res = er.apply(this, arguments); if (res) { if (H) res.head = H; if (run && run.raid && !run.raidWin && !run.raidDown && S.raid) res.again = "raid"; if (g) res.gold = (res.gold || 0) + g; } return res; }; }
// raid : le bouton principal relance l'assaut tant que le colosse tient debout
{ const rh = SCREENS.results.html; SCREENS.results.html = function (res) { const s = rh.apply(this, arguments); return res && res.again === "raid" ? s.replace(/data-a="quickStart"([^>]*>)([\s\S]*?)Repartir/, 'data-a="raidAgain"$1$2Nouvel assaut') : s; }; }
ACT.raidAgain = () => { if (S.run || !S.raid) return go("expe"); go("expe"); const E = UI.expe; if (!E || !E.party.length) return; E.special = "raid"; ACT.launch(); };
