/* ═══════════════════════ Parade au bon moment (30 déc.) : règles ═══════════════════════
   Pendant le tour des ennemis, un anneau se referme sur le héros visé ; toucher l'écran à cet instant réduit le coup. Ne rien faire ne coûte rien.
   B.parry / B.smash = multiplicateur du coup en cours, posé par l'interface (35_030_parry_ui.js) juste avant enemyTurn / act, puis effacé. */
const PARRY = { good: .8, best: .55, ult: 10, smash: 1.12, smashBest: 1.25 }; // part des dégâts qui passe ; jauge d'ultime gagnée ; bonus d'un ultime bien frappé
{ const sm = strikeMul; strikeMul = function (B, u) { const m = sm.apply(this, arguments); return u && B ? m * (u.side === "e" ? B.parry || 1 : B.smash || 1) : m; }; }
// l'attaque annoncée : { sk, L: héros visés } ; null si rien à parer (soutien, invocation, cible perdue)
function foePlan(B, e) {
  const R = B.rit; if (R && R.u === e.uid && R.t <= 0) return { sk: { id: "rit", n: R.name, m: 1, t: "ae", at: [1, 2, 3, 4] }, L: B.heroes.filter(alive) };
  const it = e.intent, sk = it && it.sk; if (!sk || !(sk.m > 0)) return null; const t = sk.t || "e"; if (t !== "e" && t !== "ae") return null;
  const vt = validTargets(B, e, sk); if (t === "ae") return vt.length ? { sk, L: vt } : null; const x = it.tgt && unitById(B, it.tgt); return vt.length && x && alive(x) ? { sk, L: [x] } : null; }
// q : 0 rien, 1 bien, 2 parfait
function parryCount(B, q, L) { if (!q) { B.parS = 0; return; } B.parS = (B.parS || 0) + 1; if (!S || !S.stats) return; S.stats.parry = (S.stats.parry || 0) + 1; S.stats.parryStreak = Math.max(S.stats.parryStreak || 0, B.parS); if (q > 1) { B.parP = (B.parP || 0) + 1; if (S.run) S.run.parP = (S.run.parP || 0) + 1; S.stats.parryBest = (S.stats.parryBest || 0) + 1; for (const h of L) gainUlt(h, PARRY.ult); } }
FEATS.mur = { n: "Mur d'acier", d: "Quatre parades parfaites dans le même combat.", ic: "shield", c: "#cfe4ff", gold: .25 };
{ const fo = featOf; featOf = function (B) { const k = fo.apply(this, arguments); return k === "intact" || k === "retour" || k === "fil" ? k : (B.parP || 0) >= 4 ? "mur" : k; }; }
ACHIEVEMENTS.push(
  { id: "parry1", n: "Lire la lame", d: "Réussir 10 parades.", k: "parry", v: 10, gold: 300 },
  { id: "parryB50", n: "Le temps suspendu", d: "Réussir 50 parades parfaites.", k: "parryBest", v: 50, gold: 1200, shards: 3 },
  { id: "parryS10", n: "Rien ne passe", d: "Dix parades d'affilée, sans en manquer une.", k: "parryStreak", v: 10, gold: 1500, shards: 5 },
  { id: "parryB500", n: "Maîtres d'armes", d: "Réussir 500 parades parfaites.", k: "parryBest", v: 500, gold: 9000, shards: 10 },
);
{ const er = endRun; endRun = function () { const n = (S && S.run && S.run.parP) || 0, r = er.apply(this, arguments); if (r && n) r.parP = n; return r; }; } // bilan : parades parfaites de l'expédition
