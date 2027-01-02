/* ═══════════════════════ Extensions : quêtes, marques, saisons, boss rush, reliques vues ═══════════════════════ */

// ── Reliques découvertes (codex) ──
function seeRelics(run) { S.seen.relics = S.seen.relics || {}; for (const k of run.relics || []) S.seen.relics[k] = 1; }

// ── Quêtes personnelles : un héros aguerri reçoit parfois une quête ; l'accomplir lui donne un trait unique ──
const QUESTS = {
  kills: { n: "Venger les siens", d: "Tuer {v} ennemis.", v: [22, 36], trait: "vengeur" },
  impie: { n: "Croisade", d: "Abattre {v} impies (morts-vivants, démons…).", v: [10, 18], trait: "croise" },
  boss: { n: "Tueur de rois", d: "Vaincre {v} gardien(s) de chapitre.", v: [1, 2], trait: "tueur_rois" },
  survive: { n: "Increvable", d: "Revenir de {v} expéditions sans tomber.", v: [3, 4], trait: "increvable" },
  heal: { n: "Mains de lumière", d: "Rendre {v} PV à ses alliés.", v: [300, 520], trait: "lumiere", role: "soin" },
  dmg: { n: "Fléau", d: "Infliger {v} dégâts.", v: [700, 1300], trait: "fleau" },
  relic: { n: "L'héritage", d: "Rapporter {v} relique(s) d'expédition.", v: [2, 3], trait: "heritier" },
};
// traits uniques (non tirés au recrutement : unique = 1)
Object.assign(TRAITS, {
  vengeur: { n: "Vengeur", good: 1, unique: 1, d: "+8 % de dégâts et +5 % de critique.", pas: [{ k: "stat", s: "dmg", v: .08 }, { k: "stat", s: "crit", v: 5 }] },
  croise: { n: "Croisé", good: 1, unique: 1, d: "+20 % de dégâts contre les impies.", pas: [{ k: "vsTag", tag: "impie", v: .2 }] },
  tueur_rois: { n: "Tueur de rois", good: 1, unique: 1, d: "+12 % de dégâts et +10 % de PV.", pas: [{ k: "stat", s: "dmg", v: .12 }, { k: "stat", s: "hp", v: .1 }] },
  increvable: { n: "Increvable", good: 1, unique: 1, d: "+15 % de PV et +15 de résistance.", pas: [{ k: "stat", s: "hp", v: .15 }, { k: "stat", s: "res", v: 15 }] },
  lumiere: { n: "Mains de lumière", good: 1, unique: 1, d: "+25 % de soins prodigués.", pas: [{ k: "stat", s: "healPow", v: .25 }] },
  fleau: { n: "Fléau", good: 1, unique: 1, d: "+10 % de dégâts et +2 de vitesse.", pas: [{ k: "stat", s: "dmg", v: .1 }, { k: "stat", s: "spd", v: 2 }] },
  heritier: { n: "Héritier", good: 1, unique: 1, d: "+15 % d'or et +10 % d'expérience.", pas: [{ k: "gold", v: .15 }, { k: "xp", v: .1 }] },
});
function questFor(h) {
  const C = CLASSES[h.cls], ks = Object.keys(QUESTS).filter(k => (!QUESTS[k].role || QUESTS[k].role === C.role) && !h.traits.includes(QUESTS[k].trait));
  if (!ks.length) return null; const k = pick(ks), Q = QUESTS[k]; return { k, goal: rint(Q.v[0], Q.v[1]), p: 0 };
}
function questText(q) { const Q = QUESTS[q.k]; return Q.d.replace("{v}", q.goal).replace(/\(s\)/g, q.goal > 1 ? "s" : ""); }
function questProgress(h, k, v) {
  const q = h.quest; if (!q || q.k !== k || q.done) return null;
  q.p = Math.min(q.goal, q.p + v);
  if (q.p >= q.goal) { q.done = 1; const T = QUESTS[q.k].trait; if (!h.traits.includes(T)) h.traits.push(T); S.stats.quests = (S.stats.quests || 0) + 1; return { h, trait: T }; }
  return null;
}
// après un combat : dégâts, soins, ennemis tués, impies
function questsAfterBattle(run, B) {
  const T = B.tally || { dmg: {}, heal: {} }, done = [];
  const impies = (B.dead || []).filter(e => e.tags && e.tags.includes("impie")).length;
  for (const u of [...B.heroes, ...B.fallen]) {
    const h = heroById(u.hid); if (!h || !h.quest) continue;
    for (const r of [questProgress(h, "kills", u.kills || 0), questProgress(h, "dmg", T.dmg[u.hid] || 0), questProgress(h, "heal", T.heal[u.hid] || 0), questProgress(h, "impie", impies)]) if (r) done.push(r);
  }
  run.questsDone = (run.questsDone || []).concat(done);
}

// ── Marques des gardiens : vaincre un gardien de chapitre laisse une marque (bonus + malus), purifiable à la Chapelle ──
const GUARD_MARKS = {
  bourg: { n: "Marque de la peste", d: "+15 de résistance, mais −8 % de PV.", pas: [{ k: "stat", s: "res", v: 15 }, { k: "stat", s: "hp", v: -.08 }] },
  foret: { n: "Sève noire", d: "+10 % de dégâts, mais −6 d'esquive.", pas: [{ k: "stat", s: "dmg", v: .1 }, { k: "stat", s: "dodge", v: -6 }] },
  catacombes: { n: "Os maudits", d: "+8 % de protection, mais −2 de vitesse.", pas: [{ k: "stat", s: "prot", v: .08 }, { k: "stat", s: "spd", v: -2 }] },
  marais: { n: "Fièvre des noyés", d: "+20 % de soins reçus, mais −5 de précision.", pas: [{ k: "healTaken", v: .2 }, { k: "stat", s: "acc", v: -5 }] },
  terres: { n: "Sceau écarlate", d: "+10 % de dégâts contre les humains, mais −5 de résistance.", pas: [{ k: "vsTag", tag: "humain", v: .1 }, { k: "stat", s: "res", v: -5 }] },
  citadelle: { n: "Cendres du roi", d: "+8 % de critique, mais −10 % de soins prodigués.", pas: [{ k: "stat", s: "crit", v: 8 }, { k: "stat", s: "healPow", v: -.1 }] },
};
const markCost = h => 120 + h.lvl * 25;
function purifyMark(h) { if (!h.mark) return { err: "Aucune marque." }; const c = markCost(h); if (S.gold < c) return { err: "Pas assez d'or." }; S.gold -= c; h.mark = null; return { ok: 1 }; }

// ── Saisons de 4 semaines : gardien de l'Abîme, récompense à la profondeur 10, registre des records ──
const SEASON_NAMES = ["des Cendres", "du Givre", "du Sang", "des Ombres", "de la Peste", "des Corbeaux", "du Gibet", "des Noyés"];
function seasonKey(d = new Date()) { const wk = weekKey(d), y = Math.floor(wk / 100), w = wk % 100; return y * 100 + Math.floor((w - 1) / 4) + 1; }
function seasonCheck() {
  const k = seasonKey(); if (S.season && S.season.key === k) return false;
  if (S.season && S.season.best) (S.seasons = S.seasons || []).push({ key: S.season.key, n: S.season.n, best: S.season.best });
  const rng = mkRng(k * 29 + 3);
  S.season = { key: k, n: "Saison " + rng.pick(SEASON_NAMES), boss: rng.pick(ALL_BOSSES), relic: rng.pick(Object.keys(TRINKETS).filter(t => TRINKETS[t].r >= 3)), best: 0, claimed: 0 };
  return true;
}
function seasonDaysLeft(d = new Date()) { const k = seasonKey(d); let n = 0; const t = new Date(d); while (seasonKey(t) === k && n < 40) { t.setDate(t.getDate() + 1); n++; } return n; }

// ── Boss rush : tous les gardiens à la suite, un camp toutes les deux victoires ──
function rushAvailable() { return regionsCleared() >= 2; }
function startRush(partyIds, petId) {
  const reg = [...REGIONS].reverse().find(r => S.prog[r.id] && S.prog[r.id].clears) || REGIONS[0];
  startRun(reg.id, partyIds, petId, {});
  const types = ["elite", "boss", "camp", "elite", "boss", "camp", "boss", "boss"];
  S.run.map = types.map((type, c) => [{ c, i: 0, type, links: c < types.length - 1 ? [0] : [], done: false, x: .5 }]);
  S.run.rush = 1; S.run.light = 100;
  return S.run;
}

// ── fin d'expédition : quêtes, marques, saison, rush ──
function extrasEndRun(run, outcome, res) {
  seeRelics(run);
  if (typeof hiddenEndRun === "function") hiddenEndRun(run, outcome, res);
  if (outcome === "victory" && !run.rush) res.classCh = classChallengeTick(run);
  for (const h of run.party.map(heroById).filter(Boolean)) if (outcome !== "wipe") h.stress = Math.max(0, (h.stress || 0) - 10);
  const party = run.party.map(heroById).filter(Boolean), done = run.questsDone || [];
  for (const h of party) {
    if (!run.fallen.includes(h.id) && outcome !== "wipe") { const r = questProgress(h, "survive", 1); if (r) done.push(r); }
    if (outcome === "victory" && !run.rush && run.region !== "abime") { const r = questProgress(h, "boss", 1); if (r) done.push(r); }
    if (outcome !== "wipe" && run.relics.length) { const r = questProgress(h, "relic", run.relics.length); if (r) done.push(r); }
  }
  // nouvelles quêtes : un héros de niveau 3+ sans quête en reçoit une une fois sur trois
  const fresh = [];
  for (const h of party) if (h.lvl >= 3 && (!h.quest || h.quest.done) && chance(.34)) { const q = questFor(h); if (q) { h.quest = q; fresh.push(h); } }
  res.quests = done.map(d => ({ name: d.h.name, trait: d.trait })); res.newQuests = fresh.map(h => ({ name: h.name, q: questText(h.quest), n: QUESTS[h.quest.k].n }));
  // marque du gardien vaincu
  { const mk = typeof bossMarkKey === "function" ? bossMarkKey(run) : run.region; if (outcome === "victory" && !run.rush && GUARD_MARKS[mk]) { res.marks = []; for (const h of party) if (!run.fallen.includes(h.id) && !h.mark) { h.mark = mk; res.marks.push(h.name); } if (res.marks.length) res.mark = GUARD_MARKS[mk]; } }
  // saison de l'Abîme
  if (run.region === "abime" && S.season) { S.season.best = Math.max(S.season.best, run.floor - (outcome === "victory" ? 0 : 1)); if (S.season.best >= 10 && !S.season.claimed) { S.season.claimed = 1; const it = makeGear("tr", null, 1, TRINKETS[S.season.relic].r, S.season.relic); S.inv.push(it); S.shards += 3; res.season = { it }; } }
  // boss rush
  if (run.rush) { const n = run.map.flat().filter(x => x.done && (x.type === "boss" || x.type === "elite")).length, mins = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000)), alive = party.filter(h => !run.fallen.includes(h.id)).length;
    const B0 = S.rush || { best: 0, time: 0, alive: 0, runs: 0 }; B0.runs++; res.rush = { n, mins, alive, record: n > B0.best || (n === B0.best && mins < B0.time) };
    if (res.rush.record) { B0.best = n; B0.time = mins; B0.alive = alive; } S.rush = B0; }
}

// ── Stress : chaque combat éprouvant use les nerfs ; à 100, le héros craque (affliction) ou se révèle (vertu) ──
const AFFLICTIONS = {
  paranoia: { n: "Paranoïaque", bad: 1, d: "−8 de précision, −6 d'esquive.", pas: [{ k: "stat", s: "acc", v: -8 }, { k: "stat", s: "dodge", v: -6 }] },
  desespoir: { n: "Désespéré", bad: 1, d: "−12 % de dégâts.", pas: [{ k: "stat", s: "dmg", v: -.12 }] },
  rage: { n: "Rage aveugle", bad: 1, d: "+8 % de dégâts, mais −8 % de protection et −10 de résistance.", pas: [{ k: "stat", s: "dmg", v: .08 }, { k: "stat", s: "prot", v: -.08 }, { k: "stat", s: "res", v: -10 }] },
  terreur: { n: "Terrorisé", bad: 1, d: "−2 de vitesse, −10 % de PV.", pas: [{ k: "stat", s: "spd", v: -2 }, { k: "stat", s: "hp", v: -.1 }] },
  inebranlable: { n: "Inébranlable", d: "Vertu : +10 % de dégâts, +15 de résistance.", pas: [{ k: "stat", s: "dmg", v: .1 }, { k: "stat", s: "res", v: 15 }] },
  vigilant: { n: "Vigilant", d: "Vertu : +2 de vitesse, +8 d'esquive.", pas: [{ k: "stat", s: "spd", v: 2 }, { k: "stat", s: "dodge", v: 8 }] },
};
function stressAfterBattle(run, B) {
  run.agonies = (run.agonies || 0) + [...B.heroes, ...B.fallen].reduce((a, u) => a + (u.agonyN || 0), 0);
  const fallen = B.fallen.length, long = B.round > 10 ? 10 : 0; run.stressLog = [];
  for (const u of [...B.heroes, ...B.fallen]) { const h = heroById(u.hid); if (!h) continue;
    const add = (u.agonyN || 0) * 22 + fallen * 12 + long + (u.hp > 0 && u.hp / u.hpMax < .25 ? 8 : 0) + ([...B.enemies, ...(B.dead || [])].some(e => e.boss) ? 6 : 2);
    h.stress = clamp((h.stress || 0) + add, 0, 100);
    if (h.stress >= 100 && !h.affl) { const virt = chance(.25), pool = Object.keys(AFFLICTIONS).filter(k => !!AFFLICTIONS[k].bad !== virt); h.affl = pick(pool); h.stress = virt ? 40 : 70; run.stressLog.push({ id: h.id, name: h.name, a: h.affl }); }
  }
}
const affName = (k, h) => { const A = AFFLICTIONS[k]; return !A ? "" : femOf(h) && { desespoir: 1, terreur: 1, vigilant: 1 }[k] ? A.n + "e" : A.n; };
const cracked = h => !!(h && h.affl && AFFLICTIONS[h.affl] && AFFLICTIONS[h.affl].bad), needCalm = h => cracked(h) || !h.affl && (h.stress || 0) >= 20; // une vertu met à l'abri du stress : rien à soigner
const calmCost = h => 80 + h.lvl * 15;
function calmHero(h) { const c = calmCost(h); if (S.gold < c) return { err: "Pas assez d'or." }; S.gold -= c; h.stress = 0; if (h.affl && AFFLICTIONS[h.affl].bad) h.affl = null; return { ok: 1 }; }

// ── Arbre de talents : un point par niveau au-delà du 14e, trois voies sans limite ──
const TALENTS = {
  off: { n: "Lame", d: "+3 % de dégâts et +0,5 % de critique par point.", ic: "sword" },
  def: { n: "Bouclier", d: "+3 % de PV par point, protection croissante sans plafond (rendements décroissants).", ic: "shield" },
  mas: { n: "Maîtrise", d: "+3 % de soins prodigués, +4 de résistance et +1 de vitesse tous les 4 points.", ic: "book" },
  omb: { n: "Ombre", d: "+1 d'esquive et +1 de précision par point, +1 de vitesse tous les 5 points.", ic: "cloak" },
  fle: { n: "Fléau", d: "+4 % de dégâts des altérations et +2 % de chance de les infliger par point.", ic: "blood" },
  vol: { n: "Volonté", d: "+3 % de jauge d'ultime et +2 % de résolution gagnée par point ; +1 % de critique sur ultime tous les 2 points.", ic: "crown" },
};
// un point par niveau au-delà du 14e, plus un point bonus tous les 5 niveaux, plus 3 par ascension : sans limite
const talentPoints = h => Math.max(0, h.lvl - 14) + Math.floor(Math.max(0, h.lvl - 14) / 5) + 3 * (h.asc || 0) + (h.talentBank || 0);
const talentSpent = h => h.talents ? Object.keys(TALENTS).reduce((a, k) => a + (h.talents[k] || 0), 0) : 0;
function talentPas(h) { const T = h.talents || {}, o = T.off || 0, d = T.def || 0, m = T.mas || 0, w = T.omb || 0, f = T.fle || 0, v = T.vol || 0;
  return [{ k: "stat", s: "dmg", v: .03 * o }, { k: "stat", s: "crit", v: .5 * o }, { k: "stat", s: "hp", v: .03 * d }, { k: "stat", s: "prot", v: .35 * (1 - Math.pow(.97, d)) }, { k: "stat", s: "healPow", v: .03 * m }, { k: "stat", s: "res", v: 4 * m }, { k: "stat", s: "spd", v: Math.floor(m / 4) + Math.floor(w / 5) },
    { k: "stat", s: "dodge", v: w }, { k: "stat", s: "acc", v: w }, { k: "dotPow", v: .04 * f }, { k: "debuffPow", v: .02 * f }, { k: "ultGain", v: .03 * v }, { k: "moralePow", v: .02 * v }, { k: "ultCrit", v: Math.floor(v / 2) }].filter(p => p.v); }
function talentAdd(h, k, n = 1) { if (!TALENTS[k]) return false; n = Math.max(1, Math.min(n, talentPoints(h) - talentSpent(h))); if (talentSpent(h) >= talentPoints(h)) return false; h.talents = h.talents || {}; h.talents[k] = (h.talents[k] || 0) + n; return true; }
function talentReset(h) { h.talents = {}; }

// ── Défis de classe : gagner des gardiens avec chaque classe ──
const CLASS_GOALS = [3, 10, 25];
function classChallengeTick(run) { const won = S.classWins = S.classWins || {}, out = [];
  for (const h of run.party.map(heroById).filter(Boolean)) { const c = h.cls; won[c] = (won[c] || 0) + 1; const g = CLASS_GOALS.indexOf(won[c]); if (g >= 0) { const gold = [300, 900, 2500][g], sh = [1, 3, 6][g]; S.gold += gold; S.shards += sh; out.push({ cls: c, g, gold, sh }); } }
  return out; }
