/* ═══════════════════════ Les décors de la cour ═══════════════════════
   Neuf décors peints (assets/dec_<id>.webp) gagnés par ce qu'on accomplit, posés de part et d'autre du feu : comp().dec = [gauche, droite] ("" = place vide).
   Tant que le joueur n'a rien choisi, les deux derniers gagnés se posent d'eux-mêmes. L'interface est dans 37_940_decor_ui.js. */
const DECORS = { // nom, ce qu'il faut accomplir, condition(S), une phrase
  puits: ["Le vieux puits", "Terminer 3 expéditions", s => (s.stats.runs || 0) >= 3, "L'eau y est noire, mais elle est à vous."],
  brasero: ["Le brasero de guerre", "Vaincre le gardien de la Forêt", s => blzOpenReg("foret"), "On le voit depuis la lisière. C'est le but."],
  mannequin: ["Le terrain d'entraînement", "Salle des maîtres au niveau 3", s => (s.bld.academie || 1) >= 3, "Le mannequin n'a jamais gagné. Il insiste."],
  autel: ["L'autel des disparus", "Chapelle au niveau 4, ou un premier nom au Mémorial", s => (s.bld.chapelle || 1) >= 4 || (s.graves || []).length > 0, "Une bougie par nom. Personne ne les compte à voix haute."],
  chariot: ["Le chariot du marchand", "Réunir 20 000 pièces d'or", s => Math.max(s.stats.goldMax || 0, s.gold || 0) >= 20000, "Il a fini par dételer. Les affaires sont bonnes, ici."],
  tente: ["La tente de campagne", "Terminer 40 expéditions", s => (s.stats.runs || 0) >= 40, "Sur la carte, plus une région sans votre écriture."],
  trophees: ["Les trophées de chasse", "Abattre 8 élites différentes", s => Object.keys(s.beatenElites || {}).length >= 8, "Les corbeaux n'osent plus s'y poser."],
  arbre: ["L'arbre aux lanternes", "Gagner l'amitié d'un personnage rencontré en chemin", s => Object.values(s.npc || {}).some(n => n && n.fate === "ally"), "Chaque ami de passage y accroche une lumière."],
  fontaine: ["La fontaine de la gargouille", "Vaincre le gardien du chapitre VI", s => blzOpenReg("terres"), "Elle vous regarde boire."],
};
const blzOpenReg = id => !!(S && S.prog && S.prog[id] && S.prog[id].clears);
const decPainted = id => typeof artHas !== "function" || artHas("dec_" + id);
function decOpen(id) { try { return !!(S && DECORS[id] && DECORS[id][2](S)); } catch (e) { return false; } }
const decOwned = () => Object.keys(DECORS).filter(id => decPainted(id) && decOpen(id));
// ce qui est posé : [gauche, droite] ; o = compagnie en cours d'essai dans l'éditeur
function decPlaced(o) { const C = o || comp(), ok = id => id && decPainted(id) && decOpen(id) ? id : null; if (C && C.dec) return [ok(C.dec[0]), ok(C.dec[1])];
  const seen = (S && S.decSeen || []).filter(id => ok(id)), L = decOwned().sort((a, b) => seen.indexOf(b) - seen.indexOf(a)); return [L[0] || null, L[1] || null]; }
// toucher un décor de la liste : posé → retiré ; libre → prend la place vide, sinon celle du plus ancien
function decToggle(C, id) { const d = decPlaced(C).map(x => x || ""), i = d.indexOf(id); if (i >= 0) d[i] = ""; else if (!d[0]) d[0] = id; else if (!d[1]) d[1] = id; else { const k = C.decN === 0 ? 1 : 0; d[k] = id; C.decN = k; } C.dec = d; return d; }
