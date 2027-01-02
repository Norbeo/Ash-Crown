/* Ce que la route a laissé sur la compagnie : malédiction, bénédiction, résolution du prochain combat, état du gardien.
   Annoncé une seule fois par l'événement, puis oublié ; maintenant une pastille par effet en cours, sur la carte. */
function roadFxHTML(run) {
  const L = [], add = (ic, col, n, d, bad) => L.push(`<span class="tag${bad ? " bad" : " good"}" ${tipAttr(n, d)}>${ico(ic, col, 13)}${n}</span>`), pc = v => Math.round(Math.abs(v) * 100) + " %", sg = v => (v > 0 ? "+" : "−") + Math.abs(Math.round(v));
  const c = run.curse || 0, g = (run.bossRage || 0) - (run.bossWeak || 0), m = run.morale || 0;
  if (c) add("curse", "#d88aff", c > 1 ? `${c} malédictions` : "Malédiction", `Les ennemis frappent ${c * 10} % plus fort jusqu'au retour. Un lieu sacré peut la lever.`, 1);
  if (run.buff) add("sword", "#ffb04a", "+20 % de dégâts", "Pour toute la compagnie, au prochain combat.");
  if (m) add("banner", m > 0 ? "#ffd98a" : "#e07060", `${sg(m)} résolution`, "Au prochain combat.", m < 0);
  if (g && run.region !== "abime") add("crown", g > 0 ? "#ff7a5a" : "#9ad0ff", g > 0 ? "Gardien enragé" : "Gardien affaibli", g > 0 ? `+${pc(g)} de PV, mais un trésor plus riche.` : `−${pc(g)} de PV.`, g > 0);
  if (run.invaded) add("skull", "#ff8a6a", "Chapitre envahi", "Ennemis +25 % de PV et de dégâts ; or ×2, expérience ×1,5.", 1);
  if (setRunOn(run)) { const T = SETS[run.setRun], n = (S.setHunt || {}).n || 0; L.push(`<span class="tag" style="border-color:${T.c}88;color:${T.c}" ${tipAttr("Chasse à la panoplie", `${T.n}. ${n + 1 >= SETH_N ? "Le gardien de cette expédition en laissera une pièce." : `Une pièce tous les ${SETH_W} gardiens.`} Ennemis +${Math.round(SETH_HP * 100)} % de PV.`)}>❖ ${T.n.replace(/^Panoplie (de la |du |de l'|des |de )?/, "")}</span>`); }
  return L.join("");
}
{ const mx = mapExtrasHTML; mapExtrasHTML = function (run) { let h = mx.apply(this, arguments); try { const f = run ? roadFxHTML(run) : ""; if (f) h = `<div class="row roadfx" style="gap:4px;margin-top:6px">${f}</div>` + h; } catch (e) { } return h; }; }
