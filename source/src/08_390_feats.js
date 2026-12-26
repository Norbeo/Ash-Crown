/* Exploits de combat (26 déc.) : la manière de gagner compte. Un seul exploit par combat, le plus fort ; rien à activer, rien à perdre.
   L'exploit est reconnu à la fin du combat (featOf), payé avec la récompense (R.feat) et compté dans S.feats (Archives › Carrière). */
const FEATS = {
  intact: { n: "Intouchables", d: "Aucun héros n'a perdu un seul point de vie.", ic: "guard", c: "#9ad0ff", gold: .3 },
  fil: { n: "Sur le fil", d: "Victoire avec un seul héros debout, ou une compagnie à bout de forces.", ic: "heart", c: "#ff8a7a", xp: .4 },
  retour: { n: "Renversement", d: "Victoire malgré deux héros tombés à l'agonie.", ic: "rage", c: "#ffb050", xp: .3 },
  eclair: { n: "Foudroyant", d: "Quatre ennemis balayés en 2 tours (3 contre une élite, 7 contre un gardien).", ic: "hourglass", c: "#ffe07a", gold: .2 },
  coup: { n: "D'un seul coup", d: "Une seule frappe a dépassé toute la vie de l'ennemi le plus solide.", ic: "flare", c: "#ff9a4a", gold: .15 },
};
const FEAT_ROUNDS = { combat: 2, elite: 3, boss: 7 };
function featOf(B, kind) {
  const H = B.heroes || [], all = [...H, ...(B.fallen || [])], T = B.tally || {}, up = H.filter(u => u.hp > 0), taken = Object.values(T.taken || {}).reduce((a, b) => a + b, 0), ag = all.filter(u => u.agonyN || u.agony || u.fallen).length;
  if (!taken && !ag) return "intact";
  if (all.length > 1 && (up.length === 1 || up.length && up.reduce((a, u) => a + u.hp / u.hpMax, 0) / up.length < .42)) return "fil";
  if (ag >= 2) return "retour";
  if ((kind !== "combat" || (B._n0 || 0) >= 4) && (B.round || 1) <= (FEAT_ROUNDS[kind] || 2)) return "eclair";
  if (T.best && B._topHp && T.best.v >= B._topHp * 1.5) return "coup";
  return null;
}
{ const nb = newBattle; newBattle = function () { const B = nb.apply(this, arguments); try { B._topHp = Math.max(...B.enemies.map(e => e.hpMax)); B._n0 = B.enemies.length; } catch (e) { } return B; }; }
let FEAT_B = null; // dernier combat gagné (jamais dans la sauvegarde)
{ const ab = afterBattle; afterBattle = function (run, B) { const r = ab.apply(this, arguments); FEAT_B = run && B && (B.enemies.length === 0 || B.enemies.every(e => e.hp <= 0)) ? B : null; return r; }; }
{ const rw = rewardFor; rewardFor = function (run, node) { const R = rw.apply(this, arguments);
    try { const B = FEAT_B; FEAT_B = null; const k = R && B && node && ["combat", "elite", "boss"].includes(node.type) && featOf(B, node.type), D = k && FEATS[k];
      if (D) { if (D.gold) R.gold = Math.round(R.gold * (1 + D.gold)); if (D.xp) R.xp = Math.round(R.xp * (1 + D.xp)); R.feat = k; if (S) { S.feats = S.feats || {}; S.feats[k] = (S.feats[k] || 0) + 1; S.stats.feats = (S.stats.feats || 0) + 1; S.stats.featKinds = Object.keys(S.feats).length; } } } catch (e) { }
    return R; }; }
ACHIEVEMENTS.push(
  { id: "feat10", n: "L'art et la manière", d: "Accomplir 10 exploits de combat.", k: "feats", v: 10, gold: 400 },
  { id: "feat5k", n: "Toute la palette", d: "Accomplir au moins une fois les cinq exploits de combat.", k: "featKinds", v: 5, gold: 600, shards: 5 },
  { id: "feat100", n: "Virtuoses de la lame", d: "Accomplir 100 exploits de combat.", k: "feats", v: 100, gold: 2500, shards: 3 },
  { id: "feat500", n: "On en fera des chansons", d: "Accomplir 500 exploits de combat.", k: "feats", v: 500, gold: 8000, shards: 10 },
);
