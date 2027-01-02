/* ═══════════════════════ Actions du Bastion ═══════════════════════ */
function canPay(c) { return S.gold >= (c.gold || 0) && S.mats.fer >= (c.fer || 0) && S.mats.essence >= (c.essence || 0) && S.mats.cendre >= (c.cendre || 0) && S.shards >= (c.shards || 0); }
function pay(c) { if (!canPay(c)) return false; S.gold -= c.gold || 0; S.mats.fer -= c.fer || 0; S.mats.essence -= c.essence || 0; S.mats.cendre -= c.cendre || 0; S.shards -= c.shards || 0; return true; }
function addHero(h) { if (h.hi == null) { const q = hireSay(h); h.hi = q[1] ? q[0] : ""; } S.heroes.push(h); // h.hi : ses premiers mots (08_550)
  S.seen.classes[h.cls] = 1; checkAchievements(); }
function recruit(i) {
  const h = S.recruits[i]; if (!h) return { err: "Recrue introuvable." };
  if (S.heroes.length >= rosterMax()) return { err: "La caserne est pleine : agrandissez la Taverne ou renvoyez un héros." };
  const c = recruitPrice(i); if (S.gold < c) return { err: "Pas assez d'or." };
  S.gold -= c; S.recruits.splice(i, 1); addHero(h);
  if (!S.recruits.length && S.heroes.length < 4) refreshRecruits(); // mode Hardi, tout le monde tombé : la taverne en trouve d'autres, jusqu'à quatre
  return { ok: h };
}
// si la troupe compte moins de 4 héros, la recrue la moins chère est gratuite : on ne peut jamais être bloqué
function recruitPrice(i) { const c = recruitCost(S.recruits[i]); if (S.heroes.length < 4) { const min = Math.min(...S.recruits.map(recruitCost)); if (c === min) return 0; } return c; }
function rerollRecruits() { const c = 40 + S.bld.taverne * 20; if (S.gold < c) return false; S.gold -= c; refreshRecruits(); return true; }
function dismiss(id) { const h = heroById(id); if (!h || S.heroes.length <= 1) return false; for (const s of ["wpn", "arm", "tr1", "tr2"]) { const it = h.gear[s]; if (it && (s.startsWith("tr") || it.tier > 1 || it.rar > 0 || it.up > 0)) S.inv.push(it); } S.heroes = S.heroes.filter(x => x !== h); return true; }
function healCost(h) { return 30 + h.lvl * 15; }
function healInjured(id) { const h = heroById(id); if (!h || !isInjured(h)) return false; const c = Math.round(healCost(h) * (1 - Math.min(.6, (S.bld.chapelle - 1) * .1)) * (1 - Math.min(.4, .01 * advA()))); if (S.gold < c) return false; S.gold -= c; h.injured = 0; return true; }
// équipement
function canEquip(h, it) { if (!it) return false; if (it.kind === "tr") return true; return it.cls === h.cls && Math.max(h.lvl, h.lvlPeak || 0) >= TIER_LVL[it.tier] && (it.tier < 6 || (!!h.evo && (!it.evo || it.evo === h.evo))); } // palier VI : héros évolués, armure propre à leur voie
function equip(h, it, slot) {
  if (!canEquip(h, it)) return false;
  if (it.kind === "arm" && it.tier >= 6 && !it.evo) it.evo = h.evo; // ancienne armure VI : prend la voie de son porteur
  slot = slot || (it.kind === "wpn" ? "wpn" : it.kind === "arm" ? "arm" : (!h.gear.tr1 ? "tr1" : !h.gear.tr2 ? "tr2" : "tr1"));
  if (it.kind === "tr" && [h.gear.tr1, h.gear.tr2].some(x => x && x.key === it.key && x !== h.gear[slot])) return false;
  const i = S.inv.indexOf(it); if (i >= 0) S.inv.splice(i, 1);
  const old = h.gear[slot]; h.gear[slot] = it; if (old) S.inv.push(old);
  if (it.tier >= 5) S.stats.tier5 = Math.max(S.stats.tier5, 1);
  return true;
}
function unequip(h, slot) { const it = h.gear[slot]; if (!it || slot === "wpn" || slot === "arm") return false; h.gear[slot] = null; S.inv.push(it); return true; }
// amélioration à l'or : +2 par niveau de Forge, puis sans limite une fois la Forge au niveau 10
const upCap = () => S.bld.forge >= 10 ? Infinity : S.bld.forge * 2;
function upgradeItem(it) { if (!it || it.kind === "tr") return false; if (it.up >= upCap()) return { err: `Forge niveau ${Math.ceil((it.up + 1) / 2)} requise pour passer à +${it.up + 1}.` }; const c = upCost(it); if (!pay(c)) return { err: "Ressources insuffisantes." }; it.up++; return { ok: 1 }; }
function salvageItem(it) { const i = S.inv.indexOf(it); if (i < 0) return false; const r = salvage(it); S.inv.splice(i, 1); S.gold += r.gold; S.mats.fer += r.fer; S.mats.essence += r.essence; S.mats.cendre += r.cendre; return r; }
function craft(cls, kind, tier, evo) {
  if (tier > S.bld.forge) return { err: "Améliorez la Forge pour ce palier." };
  const c = craftCost(tier); if (!pay(c)) return { err: "Ressources insuffisantes." };
  if (kind === "arm" && tier >= 6 && !(evo && CLASSES[cls].evos[evo])) return { err: "Choisissez la voie de l'armure." };
  if (kind === "arm" && tier >= 6 && !S.heroes.some(h => h.cls === cls && h.evo === evo)) return { err: "Faites d'abord évoluer un héros dans cette voie." };
  const it = makeGear(kind, cls, tier, rollRarity(.04 + S.bld.forge * .015 + .002 * advA()), null, evo); S.inv.push(it); S.stats.crafts++;
  if (tier >= 5) S.stats.tier5 = 1; if (it.rar >= 4) S.stats.legend++;
  checkAchievements(); return { ok: it };
}
// évolution et compétences
const EVO_COST = { gold: 250, essence: 2 };
function evolve(h, evo) { if (h.evo || h.lvl < EVO_LVL || !CLASSES[h.cls].evos[evo]) return { err: "Impossible." }; if (!pay(EVO_COST)) return { err: "Il faut 250 or et 2 essences." }; h.evo = evo; for (const k of Object.keys(CLASSES[h.cls].evos[evo].skills)) h.skr[k] = 1; const ns = Object.keys(CLASSES[h.cls].evos[evo].skills).filter(k => skillOpen(h, k)); h.skills = h.skills.slice(0, 4 - Math.min(2, ns.length)).concat(ns.slice(0, 2)).slice(0, 4); S.stats.evos++; if (h.lvl >= APEX_LVL) S.stats.apex++; checkAchievements(); return { ok: 1 }; }
const skillUpCost = r => ({ gold: Math.round(90 * Math.pow(r, 1.7)), essence: r >= 3 ? r - 2 : 0 });
function skillUp(h, id) { const r = h.skr[id] || 1; if (r >= skillRankMax(h)) return { err: `Rang maximal pour l'instant (${skillRankMax(h)}) : améliorez la Salle des maîtres ou gagnez des niveaux.` }; if (!pay(skillUpCost(r))) return { err: "Ressources insuffisantes." }; h.skr[id] = r + 1; return { ok: 1 }; }
// bâtiments
function bldCost(k) { const B = BUILDINGS[k], l = S.bld[k]; if (l >= B.max) return null; return { gold: B.cost[l], shards: B.shards[l] }; }
function upgradeBld(k) { const c = bldCost(k); if (!c) return { err: "Niveau maximal." }; if (!bldAdvOk(k)) return { err: `Niveau d'aventure ${bldAdvReq(k)} requis.` }; if (!pay(c)) return { err: "Ressources insuffisantes." }; if (k === "fonderie") bankTick(); S.bld[k]++; return { ok: 1 }; }
// compagnons : 6 / 12 / 20 / 32 puis illimité au niveau maximal de la Ménagerie
const PET_CAP = [0, 6, 12, 20, 32, Infinity];
const petCap = () => PET_CAP[Math.min(5, S.bld.menagerie)] ?? Infinity;
function releasePet(id) { if (!S.pets.owned.includes(id)) return { err: "Pas dans la Ménagerie." }; if (S.pet === id) return { err: "C'est le compagnon actif : emmenez-en un autre d'abord." }; if (S.pets.owned.length <= 1) return { err: "Gardez au moins un compagnon." }; S.pets.owned = S.pets.owned.filter(x => x !== id); const back = Math.round((PETS[id].cost || 0) * .25); S.gold += back; return { ok: 1, gold: back }; }
function adoptPet(id) { const P = PETS[id]; if (S.pets.owned.includes(id)) return { err: "Déjà adopté." }; if (!petUnlocked(id)) return { err: "Pas encore disponible." }; const c = P.cost || 0; if (S.pets.owned.length >= petCap()) return { err: "Agrandissez la Ménagerie (ou renvoyez un compagnon)." }; if (S.gold < c) return { err: "Pas assez d'or." }; S.gold -= c; S.pets.owned.push(id); S.pets.lvl[id] = Math.max(1, Math.round(petLvl(S.pet || id) * .6)); S.pets.xp[id] = 0; checkAchievements(); return { ok: 1 }; }
const PET_EVO_COST = { gold: 600, essence: 4, shards: 1 };
function evolvePet(id) { if (petEvolved(id) || petLvl(id) < PET_EVO_LVL) return { err: "Niveau 10 requis." }; if (!pay(PET_EVO_COST)) return { err: "Il faut 600 or, 4 essences et 1 éclat." }; S.pets.evo[id] = 1; S.stats.petEvo++; checkAchievements(); return { ok: 1 }; }
// nouvelle partie : 4 héros tirés au sort (un tank, un soigneur, deux autres) et un compagnon parmi trois proposés
const START_SLOTS = [["tank"], ["soin"], ["dps"], ["dps", "soutien"]];
function rollStartClass(slot, taken = []) {
  const pool = CLASS_IDS.filter(c => START_SLOTS[slot].includes(CLASSES[c].role) && !taken.includes(c));
  return pick(pool.length ? pool : CLASS_IDS.filter(c => !taken.includes(c)));
}
function rollStartParty() { const out = []; for (let i = 0; i < START_SLOTS.length; i++) out.push(rollStartClass(i, out)); return out; }
function rollStarterPets(n = 3) { const pool = PET_IDS.filter(p => PETS[p].starter); RNG.shuffle(pool); return pool.slice(0, n); }
function newGame(petId, opt = {}) {
  S = newState(opt);
  const cls = opt.classes || rollStartParty();
  const list = cls.map((c, i) => opt.heroes && opt.heroes[i] && opt.heroes[i].cls === c ? opt.heroes[i] : makeHero(c));
  list.sort((a, b) => CLASSES[a.cls].rk[0] - CLASSES[b.cls].rk[0]);
  for (const h of list) addHero(h);
  S.pets.owned = [petId]; S.pets.lvl[petId] = 1; S.pets.xp[petId] = 0; S.pet = petId;
  S.potions = 0; refreshRecruits(); dailyCheck(); weekCheck(); seasonCheck();
  return S;
}

// ── niveau d'aventure global : combats gagnés, gardiens vaincus, profondeur de l'Abîme ; il débloque les améliorations de bâtiments ──
function advXp() { const st = S.stats || {}; return (st.wins || 0) + (st.runs || 0) * 2 + REGIONS.reduce((a, r) => a + ((S.prog[r.id] && S.prog[r.id].clears) || 0) * 12, 0) + (S.abyss ? S.abyss.best * 4 : 0); }
function advLevel() { return 1 + Math.floor(Math.sqrt(advXp() / 3)); }
function advNext() { const l = advLevel(); return { l, cur: advXp() - 3 * (l - 1) * (l - 1), need: 3 * l * l - 3 * (l - 1) * (l - 1) }; }
const bldAdvReq = k => Math.max(1, S.bld[k] * 3);
// la Forge ne bloque jamais l'équipement : si un héros a déjà le niveau du palier suivant, elle peut monter quel que soit le niveau d'aventure
const forgeHeroOk = () => S.bld.forge < 10 && S.heroes.some(h => h.lvl >= TIER_LVL[S.bld.forge + 1]);
const bldAdvOk = k => advLevel() >= bldAdvReq(k) || (k === "forge" && forgeHeroOk());
