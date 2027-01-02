/* Bonus de compte (collections, codex des bibelots, compagnons évolués, cartes) : relus par heroStats pour chaque héros et chaque objet comparé, alors qu'ils ne changent pas
   pendant qu'un écran se construit. tickMemo garde le résultat le temps de l'action en cours et l'oublie dès que le navigateur reprend la main.
   Sous node (robots, essais) : aucun cache. Ne pas l'utiliser pour ce qui change au cours d'une même action (or, équipement, objectifs). */
function tickMemo(f) { if (typeof HASWIN === "undefined" || !HASWIN) return f; const m = new Map(); let on = 0; return function (k) { if (!on) { on = 1; Promise.resolve().then(() => { m.clear(); on = 0; }); } if (!m.has(k)) m.set(k, f.apply(this, arguments)); return m.get(k); }; }
colCounts = tickMemo(colCounts); trCodexBonus = tickMemo(trCodexBonus); petColl = tickMemo(petColl); cardRoleDone = tickMemo(cardRoleDone);
