/* Élan (24 déc.) : chaque victoire sans aucune agonie fait monter l'élan de l'expédition (+5 % d'or et d'xp par cran, 30 % au plus).
   Une agonie le ramène à zéro. Rien à faire ni à gérer : bien jouer rapporte plus, et chaque combat compte. */
const ELAN_STEP = .05, ELAN_MAX = 6;
function elanOf(run) { return Math.min(ELAN_MAX, Math.max(0, ((run && run.elan) || 0) - 1)); } // la première victoire lance l'élan, la deuxième rapporte
{ const ab = afterBattle; afterBattle = function (run, B) { const r = ab.apply(this, arguments);
    try { if (run && B) { const over = B.enemies.length === 0 || B.enemies.every(e => e.hp <= 0), hurt = [...B.heroes, ...(B.fallen || [])].some(u => u.agonyN || u.agony || u.fallen);
      if (!over) run.elan = 0; else if (hurt) { run.elanLost = run.elan > 1 ? run.elan - 1 : 0; run.elan = 0; } else { run.elan = (run.elan || 0) + 1; run.elanLost = 0; } } } catch (e) { }
    return r; }; }
{ const rw = rewardFor; rewardFor = function (run, node) { const R = rw.apply(this, arguments);
    try { const n = elanOf(run); if (R && n && node && ["combat", "elite", "boss"].includes(node.type)) { const k = 1 + n * ELAN_STEP; R.gold = Math.round(R.gold * k); R.xp = Math.round(R.xp * k); R.elan = n; } } catch (e) { }
    return R; }; }
