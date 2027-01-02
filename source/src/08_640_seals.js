/* ═══════════ Les trois sceaux d'un gardien (1er janv. 2027) ═══════════
   Chaque chapitre a trois sceaux à prendre à son gardien, en une ou plusieurs victoires, à n'importe quelle menace : tenir debout, aller vite, et un troisième qui change avec le lieu.
   Un sceau pris l'est pour toujours (S.seals[région] = 1 | 2 | 4). Les trois : un peu plus d'or dans ce chapitre, à jamais. Rien à activer, rien à perdre. Le tout premier gardien n'en parle pas et n'en donne pas.
   SEAL_R = tours accordés (mesurés avec les bots : environ une victoire sur trois) ; SEAL_3 = le troisième, par chapitre. */
const SEAL_R = { bourg: 7, foret: 8, catacombes: 11, marais: 12, citadelle: 13, terres: 13, cimes: 10, cite: 10, mines: 10, trone: 10, racines: 12, sel: 11, pendus: 11 }, SEAL_R0 = 12;
const SEAL_SH = 1, SEAL_ALL = 3, SEAL_GOLD = .1, SEAL_LIGHT = 50;
const SEALS = {
  debout: { n: "Debout", d: () => "sans un héros à l'agonie", ok: B => [...B.heroes, ...(B.fallen || [])].every(u => !u.agonyN && !u.agony) && !(B.fallen || []).length },
  vif: { n: "Vif", d: r => `en ${SEAL_R[r] || SEAL_R0} tours ou moins`, ok: (B, run) => (B.round || 1) <= (SEAL_R[run.region] || SEAL_R0) },
  sobre: { n: "Sobre", d: () => "sans boire une potion", ok: B => !B.potUsed },
  clair: { n: "Clair", d: () => `avec au moins ${SEAL_LIGHT} de lueur`, ok: (B, run) => run.light >= SEAL_LIGHT },
  retenu: { n: "Retenu", d: () => "sans lancer d'ultime", ok: B => !B.ults && !B.ultUsed },
};
const SEAL_3 = ["sobre", "clair", "sobre", "clair", "retenu", "clair", "sobre", "clair", "sobre", "retenu"];
const sealsOf = reg => { const i = REGIONS.findIndex(r => r.id === reg); return i < 0 || reg === "abime" ? [] : ["debout", "vif", SEAL_3[i % SEAL_3.length]]; };
const sealHas = (reg, j) => !!(((S && S.seals) || {})[reg] & 1 << j);
const sealsFull = reg => ((S && S.seals) || {})[reg] === 7;
const sealCount = () => Object.values((S && S.seals) || {}).reduce((a, v) => a + (v & 1) + (v >> 1 & 1) + (v >> 2 & 1), 0);
const sealRun = (run, node) => !!(run && ((S.stats.runs || 0) > 1 || S.opts.showAll || (typeof cycleN === "function" && cycleN() >= 1)) && node && node.type === "boss" && !run.raid && !run.duel && !run.arena && !run.rush && !run.trial && !run.flash && sealsOf(run.region).length);
let SEAL_B = null; // dernier combat gagné (jamais dans la sauvegarde)
{ const ab = afterBattle; afterBattle = function (run, B) { const r = ab.apply(this, arguments); SEAL_B = run && B && (B.enemies.length === 0 || B.enemies.every(e => e.hp <= 0)) ? B : null; return r; }; }
{ const rw = rewardFor; rewardFor = function (run, node) { const R = rw.apply(this, arguments), B = SEAL_B; SEAL_B = null;
    try { if (!R || !run || !S) return R; if (R.gold && sealsFull(run.region)) R.gold = Math.round(R.gold * (1 + SEAL_GOLD)); if (!B || !sealRun(run, node)) return R;
      const L = sealsOf(run.region), got = L.map((k, j) => j).filter(j => !sealHas(run.region, j) && SEALS[L[j]].ok(B, run)); if (!got.length) return R;
      S.seals = S.seals || {}; for (const j of got) S.seals[run.region] = (S.seals[run.region] || 0) | 1 << j; R.seals = got.map(j => L[j]); R.sealFull = sealsFull(run.region) ? 1 : 0;
      R.shards = (R.shards || 0) + got.length * SEAL_SH + (R.sealFull ? SEAL_ALL : 0); S.stats.seals = sealCount(); } catch (e) { } return R; }; }
ACHIEVEMENTS.push({ id: "seal3", n: "Scellé de cire noire", d: "Prendre trois sceaux à des gardiens.", k: "seals", v: 3, shards: 1 }, { id: "seal15", n: "Collectionneur de cire", d: "Prendre quinze sceaux à des gardiens.", k: "seals", v: 15, shards: 5 }, { id: "seal30", n: "La moitié du royaume", d: "Prendre trente sceaux à des gardiens.", k: "seals", v: 30, shards: 8 }, { id: "seal60", n: "Tout est scellé", d: "Prendre les soixante sceaux des gardiens.", k: "seals", v: 60, shards: 20 });
