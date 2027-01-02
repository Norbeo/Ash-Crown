/* ═══════════════════════ Moteur de combat (logique pure, sans affichage) ═══════════════════════ */
const NEG = new Set(["bleed", "poison", "burn", "stun", "weak", "vuln", "accDn", "spdDn", "protDn", "dodgeDn", "mark", "hunted"]);
const ST_VULN = .25, ST_WEAK = .25; // Vulnérable et Affaibli : valeur unique, quelle que soit la compétence (les textes la lisent ici)
const AGONY_MAX = 3; // à la troisième agonie d'un même combat, le héros tombe (montré par les crânes sous sa barre)
const DOTS = ["bleed", "poison", "burn"];
const ST_INFO = {
  bleed: { n: "Saignement", c: "#d02a2a" }, poison: { n: "Poison", c: "#7ac03a" }, burn: { n: "Brûlure", c: "#ff8a2a" }, stun: { n: "Étourdi", c: "#ffd84a" },
  weak: { n: "Affaibli", c: "#a08a7a" }, vuln: { n: "Vulnérable", c: "#ff5a8a" }, mark: { n: "Marqué", c: "#ff3a3a" }, hunted: { n: "Proie", c: "#e0b060" }, accDn: { n: "Aveuglé", c: "#8a8aa0" },
  spdDn: { n: "Ralenti", c: "#6a8ac0" }, protDn: { n: "Armure brisée", c: "#c0805a" }, dodgeDn: { n: "Exposé", c: "#c0a05a" },
  protUp: { n: "Protection", c: "#8ab0d8" }, dmgUp: { n: "Force", c: "#ff7a4a" }, spdUp: { n: "Hâte", c: "#7ad0ff" }, dodgeUp: { n: "Esquive", c: "#b0e0ff" },
  accUp: { n: "Précision", c: "#e0e0a0" }, critUp: { n: "Acuité", c: "#ffc04a" }, regen: { n: "Régénération", c: "#7ad07a" }, shield: { n: "Bouclier", c: "#a0c8ff" },
  prov: { n: "Provocation", c: "#ff9a5a" }, riposte: { n: "Riposte", c: "#e0c080" }, stealth: { n: "Furtif", c: "#9a8ab0" }, guarded: { n: "Protégé", c: "#c0d0e0" }, thorns: { n: "Épines", c: "#e07a3a" },
};

// ── création des combattants ──
function heroUnit(h, relicH) {
  const s = heroStats(h, relicH), C = CLASSES[h.cls];
  const sk = h.skills.filter(id => skillDef(h, id)).map(id => Object.assign({ id, rank: h.skr[id] || 1 }, skillDef(h, id)));
  const u = { uid: "H" + h.id, side: "h", hid: h.id, name: h.name, cls: h.cls, tags: ["humain"], sz: 1, hpMax: s.hp, hp: h.hp == null || !Number.isFinite(h.hp) ? s.hp : clamp(h.hp, 0, s.hp),
    dmgLo: s.dmgLo, dmgHi: s.dmgHi, prot: s.prot, spd: s.spd, crit: s.crit, dodge: s.dodge, acc: s.acc, res: s.res, healPow: s.healPow, leech: s.leech, hooks: s.hooks,
    skills: sk, ult: Object.assign({ id: "ult", isUlt: 1 }, heroUlt(h)), ultV: 0, cds: {}, st: [], cheat: s.hooks.cheatDeath || 0, agony: false, role: C.role };
  if (relicH && relicH.ult) u.hooks = Object.assign({}, u.hooks, { ultGain: (u.hooks.ultGain || 0) + relicH.ult }); // relique « Sang de dragon » : promise depuis le début, jamais appliquée avant la v0.363
  if (u.hp <= 0) { u.hp = 0; u.agony = true; }
  return u;
}
function monUnit(key, lvl, mods = {}) {
  // les chapitres couvrent 5 niveaux chacun (I : 1–5, II : 5–10…) : la force des monstres suit un niveau effectif un peu tassé
  const M = MONSTERS[key], L = (lvl - 1) * .78, eL = 1 + L;
  // difficulté : les combats ordinaires mordent dès le chapitre II, les derniers gardiens sont de vrais murs
  const late = eL >= 11 ? 1 : 0, early = eL <= 3 ? 1 : 0;
  const hpM = 1.2 * (1 + (M.boss ? .12 : .2) * L) * (mods.hp || 1) * (M.boss ? (1 + (mods.bossHp || 0)) * (late ? 1.75 : 1) : early ? 1 : 1.2),
    dM = 1.4 * (1 + .11 * L) * (mods.dmg || 1) * (M.boss ? (late ? 1.38 : 1.1) * (1 + (mods.bossDmg || 0)) : early ? 1.08 : 1.45);
  const u = { uid: uid("E"), side: "e", key, name: M.name || M.n, art: M.art, tags: M.tags, sz: M.sz || 1, boss: !!M.boss, elite: !!M.elite, lvl,
    hpMax: Math.round(M.hp * hpM), dmgLo: Math.max(1, Math.round(M.dmg[0] * dM)), dmgHi: Math.max(2, Math.round(M.dmg[1] * dM)), prot: clamp(M.prot + (mods.prot || 0), 0, .7),
    spd: M.spd + Math.floor(L / 5) + (mods.spd || 0), crit: 4 + L * .3, dodge: M.dodge + L * .4, acc: 90 + L * .7, res: (M.res || 15) + L * 1.4, healPow: 1, leech: 0, hooks: {},
    skills: M.sk.map((s, i) => Object.assign({ id: "m" + i }, s)), cds: {}, st: [], ultV: 0, phase: M.phase, phaseDone: false, phase2: M.boss && mods.phase2 && typeof PHASE2 !== "undefined" ? PHASE2 : null, phaseS: M.boss && mods.season3 && typeof SEASON_PHASES !== "undefined" ? SEASON_PHASES.map(p => Object.assign({}, p)) : null };
  u.hp = u.hpMax;
  return u;
}

// ── rangs ──
function sideArr(B, side) { if (!B) return []; return side === "h" ? B.heroes : B.enemies; }
function rankOf(B, u) { const arr = sideArr(B, u.side); let r = 1; for (const x of arr) { if (x === u) return r; r += x.sz; } return 0; }
function occupies(B, u, ranks) { const r = rankOf(B, u); if (!r) return false; for (let i = 0; i < u.sz; i++) if (ranks.includes(r + i)) return true; return false; }
const foeSide = s => s === "h" ? "e" : "h";
const alive = u => u && !u.dead && !u.fallen;
function stSum(u, k) { let v = 0; for (const s of u.st) if (s.k === k) v += s.v || 1; return v; }
function hasSt(u, k) { return u.st.some(s => s.k === k); }

// ── création d'un combat ──
const ENRAGE_STEP = .08;
function newBattle(heroes, enemyKeys, opt = {}) {
  const relicH = opt.relicH || {};
  const B = { heroes: heroes.map(h => heroUnit(h, relicH)), enemies: [], fallen: [], round: 0, order: [], turn: -1, morale: clamp(50 + (relicH.morale || 0) + (opt.morale || 0), 0, 100),
    light: opt.light == null ? 100 : opt.light, relicH, pet: null, over: null, log: [], kills: 0, crits: 0, opt, revived: 0, firstRound: true, mods: opt.mods || {} };
  if (typeof applyFormations === "function") applyFormations(B); // formations
  for (const k of enemyKeys) { const m = Object.assign({}, opt.mods); if (k.f) { m.hp = (m.hp || 1) * k.f.hp; m.dmg = (m.dmg || 1) * k.f.dmg; m.prot = (m.prot || 0) + k.f.prot * .5; } if (k.corrupt) { m.hp = (m.hp || 1) * 1.3; m.dmg = (m.dmg || 1) * 1.2; } const eu = monUnit(k.key || k, k.lvl || opt.lvl || 1, m); if (k.corrupt) { eu.corrupt = 1; eu.name += " corrompu"; eu.res = (eu.res || 0) + 15; } if (k.named && typeof namedElite === "function") namedElite(eu); if (k.chief) { eu.elite = true; eu.chief = 1; eu.name += (eu.tags || []).includes("bete") ? ", chef de meute" : (eu.tags || []).includes("humain") ? ", chef de bande" : ", chef des damnés"; } B.enemies.push(eu); }
  if (opt.pet && typeof S !== "undefined" && S && S.petHurt && S.petHurt[opt.pet] > 0) opt = Object.assign({}, opt, { pet: null }); // compagnon blessé : au repos
  if (opt.pet) { B.pet = { id: opt.pet, lvl: petLvl(opt.pet), evo: petEvolved(opt.pet), pw: petPower(opt.pet), n: 0 }; if (typeof petMul === "function" && petMul(opt.pet).morale) B.morale = clamp(B.morale + petMul(opt.pet).morale, 0, 100); }
  if (relicH.startWeak) for (const e of B.enemies) addSt(B, null, e, { k: "weak", t: 2 }, []);
  if (typeof applyBonds === "function") applyBonds(B); // amis et rivaux côte à côte
  return B;
}

// ── tour par tour ──
function startRound(B) {
  B.round++;
  for (const u of B.heroes.concat(B.enemies)) { if (!Number.isFinite(u.hpMax)) u.hpMax = 100; if (!Number.isFinite(u.hp)) u.hp = u.hpMax; } // réparation d'urgence d'un état corrompu
  const all = [...B.heroes, ...B.enemies].filter(alive);
  for (const u of all) u._ini = effSpd(u) + rint(0, 3) + (u.side === "h" ? .5 : 0) + (B.firstRound && B.relicH.firstStrike && u.side === "h" ? 50 : 0);
  B.order = all.sort((a, b) => b._ini - a._ini).map(u => u.uid);
  B.turn = -1; B.firstRound = false;
  // rage : un combat qui s'éternise devient de plus en plus mortel (pas d'impasse)
  if (B.round > 14) for (const e of B.enemies.filter(alive)) { const r = e.st.find(z => z.k === "dmgUp" && z.rage); if (r) { r.v += .12; r.t = 99; } else e.st.push({ k: "dmgUp", v: .12, t: 99, rage: 1 }); }
  if (B.round === 15) B.rageMsg = 1;
  // enrage des gardiens : dès le tour 9, chaque tour ajoute +8 % de dégâts (cumulés) — un groupe trop faible ne peut plus gagner à l'usure
  if (B.round >= 9) for (const e of B.enemies.filter(x => alive(x) && x.boss)) { const r = e.st.find(z => z.k === "dmgUp" && z.enrage); if (r) { r.v += ENRAGE_STEP; r.t = 99; } else e.st.push({ k: "dmgUp", v: ENRAGE_STEP, t: 99, enrage: 1 }); }
  if (B.round === 9 && B.enemies.some(x => alive(x) && x.boss)) B.enrageMsg = 1;
  if (B.relicH.roundHeal) for (const h of B.heroes.filter(alive)) healUnit(B, null, h, h.hpMax * B.relicH.roundHeal, []);
  terrainRound(B);
  planIntents(B);
}
function delayTurn(B, u) { // retarder : rejouer en fin de tour, garde haute
  const i = B.order.indexOf(u.uid, Math.max(0, B.turn)); if (i < 0) return [];
  B.order.splice(i, 1); B.order.push(u.uid); B.turn--; u.delayR = B.round; u._redo = 1;
  const ev = [{ k: "act", u: u.uid, sk: "Retarde son tour", anim: "idle" }]; addSt(B, u, u, { k: "protUp", v: .1, t: 1 }, ev); return ev;
}
function reorderBy(B, x, k, u) { // ralenti : recule en fin de tour ; hâte (sur un allié) : joue juste après l'acteur
  if (!B.order || B.turn < 0) return; const i = B.order.indexOf(x.uid, B.turn + 1); if (i < 0) return;
  B.order.splice(i, 1); if (k === "spdDn") B.order.push(x.uid); else B.order.splice(B.turn + 1, 0, x.uid);
}
function unitById(B, id) { if (!B) return null; return B.heroes.find(u => u.uid === id) || B.enemies.find(u => u.uid === id); }
// renvoie l'unité dont c'est le tour (ou null si le tour de table est fini : le compagnon agit puis nouveau tour)
function nextActor(B) {
  while (++B.turn < B.order.length) { const u = unitById(B, B.order[B.turn]); if (alive(u)) return u; }
  return null;
}
// début du tour d'une unité : altérations. Renvoie les événements ; u.skip si étourdi
function beginTurn(B, u) {
  const ev = []; u.skip = false; u.hitSince = u.hitSince || 0;
  for (const k of DOTS) { const tot = u.st.filter(s => s.k === k).reduce((a, s) => a + s.v, 0); if (tot > 0 && alive(u)) { const d = Math.max(1, Math.round(tot)); ev.push({ k: "dot", u: u.uid, st: k, dmg: d }); applyDamage(B, null, u, d, ev, { dot: 1 }); } }
  const rg = stSum(u, "regen"); if (rg > 0 && alive(u)) healUnit(B, null, u, u.hpMax * rg * (1 + (u.hooks.regenPow || 0)), ev, { regen: 1 });
  if (alive(u) && hasSt(u, "stun")) { u.skip = true; u.st = u.st.filter(s => s.k !== "stun"); ev.push({ k: "stunned", u: u.uid }); }
  for (const id in u.cds) if (u.cds[id] > 0) u.cds[id]--;
  return ev;
}
function endTurn(B, u) {
  for (const s of u.st) if (s.k !== "stun") s.t--;
  u.st = u.st.filter(s => s.t > 0 || s.k === "stun");
  u.hitSince = 0;
  checkEnd(B);
}
function checkEnd(B) {
  if (!B.enemies.some(alive)) B.over = "win";
  else if (!B.heroes.some(alive)) B.over = "lose";
}

// ── stats effectives ──
const effSpd = u => u.spd + stSum(u, "spdUp") - stSum(u, "spdDn");
const effProt = u => clamp(u.prot + stSum(u, "protUp") - stSum(u, "protDn"), -.5, .85);
const effDodge = u => clamp(u.dodge + stSum(u, "dodgeUp") - stSum(u, "dodgeDn"), 0, 75);
const avgDmg = u => (u.dmgLo + u.dmgHi) / 2;

// ── compétences utilisables ──
function canUse(B, u, sk) {
  if (!B || !u || !alive(u) || B.over) return false;
  if (sk.isUlt) return u.ultV >= 100;
  if (u.cds[sk.id] > 0) return false;
  if (u.side === "h" && sk.use && !sk.use.includes(rankOf(B, u))) return false;
  return validTargets(B, u, sk).length > 0 || ["s", "aa", "ae"].includes(sk.t || "e");
}
function validTargets(B, u, sk) {
  const t = sk.t || "e";
  if (t === "s") return [u];
  if (t === "a" || t === "aa") return sideArr(B, u.side).filter(x => alive(x) && (!sk.at || t === "aa" || occupies(B, x, sk.at)));
  if (t === "allies" || t === "self") return [u];
  const foes = sideArr(B, foeSide(u.side)).filter(alive);
  let list = foes.filter(x => !sk.at || occupies(B, x, sk.at));
  if (t === "e") { const vis = list.filter(x => !hasSt(x, "stealth")); if (vis.length) list = vis; }
  return list;
}

// ── exécution d'une action ──
function act(B, u, sk, tgt) {
  const ev = [], t = sk.t || "e";
  const rk = rankMul(sk.rank);
  ev.push({ k: "act", u: u.uid, sk: sk.n, ult: !!(sk.isUlt || sk.ultE), anim: skillAnim(u, sk), tgt: tgt && tgt.uid, t, el: (sk.fx || []).concat(sk.sfx || []).map(f => f.k) });
  B.curSk = sk.n;
  if (sk.summon && u.side === "e") { const k = Array.isArray(sk.summon) ? sk.summon[Math.floor(Math.random() * sk.summon.length)] : sk.summon; if (MONSTERS[k]) { const m = monUnit(k, Math.max(1, (u.lvl || 1) - 1), B.opt.mods || {}); B.enemies.push(m); B.summoned = (B.summoned || 0) + 1; ev.push({ k: "summon", u: m.uid, src: u.uid }); } if (sk.cd) u.cds[sk.id] = sk.cd + 1; return ev; }
  if (sk.isUlt) u.ultV = 0; else { gainUlt(u, 18); if (sk.cd) u.cds[sk.id] = sk.cd + 1; }
  if (sk.selfDmg) { const d = Math.min(u.hp - 1, Math.round(u.hpMax * sk.selfDmg)); if (d > 0) { u.hp -= d; ev.push({ k: "hit", u: u.uid, dmg: d, self: 1 }); } }
  // cibles
  let tgts = [];
  if (t === "e" || t === "a") { const vt = validTargets(B, u, sk); tgts = [tgt && vt.includes(tgt) ? tgt : vt[0]].filter(Boolean); }
  else if (t === "ae" || t === "aa") tgts = validTargets(B, u, sk);
  else if (t === "s" || t === "self") tgts = [u];
  else if (t === "allies") { const al = sideArr(B, u.side).filter(alive); tgts = [al.sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0]]; }
  // garde : un allié protégé est remplacé par son gardien pour les attaques ciblées
  B.gh = null; if (t === "e" && tgts[0]) { const g = tgts[0].st.find(s => s.k === "guarded"); if (g) { const gd = unitById(B, g.by); if (alive(gd) && gd !== tgts[0]) { ev.push({ k: "guard", u: gd.uid, from: tgts[0].uid }); tgts = [gd]; B.gh = gd.uid; /* il encaisse à sa place : voir guardProt dans strike */ } } }
  const foe = t === "e" || t === "ae";
  const hits = sk.hits || 1;
  for (const x of tgts) {
    if (!alive(x)) continue;
    if (foe && sk.m > 0) {
      let landed = false;
      for (let i = 0; i < hits && alive(x); i++) landed = strike(B, u, x, sk, sk.m * rk * (t === "ae" ? 1 + (u.hooks.aoeDmg || 0) + (u.side === "h" ? B.relicH.aoe || 0 : 0) : 1), ev) || landed;
      if (landed && alive(x)) applyFx(B, u, x, sk.fx, ev, rk);
      if (landed && sk.det) detonate(B, u, x, sk, ev);
      if (landed && sk.pull) moveUnit(B, x, -sk.pull, ev);
      if (landed && sk.push) moveUnit(B, x, sk.push, ev);
    } else if (foe) {
      // altération pure
      if (!rollHit(B, u, x, sk)) { ev.push({ k: "miss", u: x.uid }); continue; }
      applyFx(B, u, x, sk.fx, ev, rk);
      if (sk.pull) moveUnit(B, x, -sk.pull, ev);
    } else {
      if (sk.heal && !sk.healAllies) healUnit(B, u, x, x.hpMax * sk.heal * rk, ev);
      if (sk.regen && x.side === "e") addSt(B, u, x, { k: "regen", v: sk.regen, t: 2 }, ev); // Litanie de sang, Sève noire, Danse du sabbat : la régénération n'était lue que pour les compagnons
      if (sk.cleanse) cleanse(x, ev);
      if (sk.guard && x !== u) { x.st = x.st.filter(s => s.k !== "guarded"); x.st.push({ k: "guarded", by: u.uid, t: sk.guard }); ev.push({ k: "st", u: x.uid, st: "guarded" }); }
      applyFx(B, u, x, sk.fx, ev, rk);
    }
  }
  if (sk.afx) for (const a of sideArr(B, u.side).filter(alive)) applyFx(B, u, a, sk.afx.map(f => Object.assign({ ch: 1 }, f)), ev, rk);
  if (sk.efx) for (const e of sideArr(B, foeSide(u.side)).filter(alive)) applyFx(B, u, e, sk.efx.map(f => Object.assign({ ch: 1 }, f)), ev, rk);
  if (sk.sfx) applyFx(B, u, u, sk.sfx.map(f => Object.assign({ ch: 1 }, f)), ev, rk);
  if (sk.healAllies && sk.heal) for (const a of sideArr(B, u.side).filter(alive)) healUnit(B, u, a, a.hpMax * sk.heal * rk, ev);
  if (sk.healSelf) healUnit(B, u, u, u.hpMax * sk.healSelf, ev);
  if (sk.revive && u.side === "h") reviveFallen(B, sk.revive, ev);
  if (sk.t === "aa" && sk.cleanse) for (const a of B.heroes.filter(alive)) cleanse(a, ev);
  if (sk.prov) addSt(B, u, u, { k: "prov", t: sk.prov }, ev);
  if (sk.mv) moveUnit(B, u, -sk.mv, ev);
  if (sk.morale && u.side === "h") changeMorale(B, sk.morale * (1 + (u.hooks.moralePow || 0)), ev);
  if (sk.light && B.opt.onLight) B.opt.onLight(sk.light);
  if (sk.petStrike && B.pet) for (let i = 0; i < sk.petStrike; i++) petAct(B, ev, true);
  if (typeof chainFollowUp === "function") chainFollowUp(B, u, sk, ev); // enchaînement
  checkEnd(B);
  return ev;
}
function skillAnim(u, sk) {
  const t = sk.t || "e";
  if (t === "a" || t === "aa" || t === "s" || t === "allies" || t === "self") return sk.heal || sk.healSelf ? "heal" : "buff";
  if (u.side === "h") { const w = CLASSES[u.cls].wpn; if (w === "arbalete") return "shoot"; if (["grimoire", "baton", "luth", "croix"].includes(w) || (w === "encensoir" && !(sk.use || []).includes(1)) || (w === "faux" && !sk.at?.every(r => r <= 2)) || (w === "faucille" && !(sk.use || []).includes(1))) return "cast"; return sk.mv > 0 ? "leap" : "melee"; }
  const M = MONSTERS[u.key]; if (M && M.rk.every(r => r >= 3)) return /Flèche|Volée|Carreau/.test(sk.n) ? "shoot" : "cast";
  return t === "ae" && !(sk.at || []).every(r => r <= 2) ? "cast" : "melee";
}
function gainUlt(u, v) { if (u.side !== "h") return; u.ultV = Math.min(100, u.ultV + v * (1 + (u.hooks.ultGain || 0)) * (1 - (S && S.run && S.run.oaths && S.run.oaths.includes("silence") ? OATHS.silence.v : 0))); }

function rollHit(B, u, x, sk) {
  if (u.side === x.side) return true;
  let acc = u.acc + (sk.acc || 0) + stSum(u, "accUp") - stSum(u, "accDn") - effDodge(x) - (B.mods.fog || 0) - (B.terrain === "brume" && rankOf(B, x) >= 3 ? 12 : 0);
  if (u.side === "h" && B.morale <= 20) acc -= 10;
  return rnd() * 100 < clamp(acc, 8, 97);
}
// ── faiblesses et résistances des ennemis selon leur nature (sacré, feu, ombre, saignement, poison) ──
const AFFINITY = {
  impie: { "sacré": 1.3, feu: 1.15, ombre: .85, bleed: .6, poison: .6 },
  bete: { feu: 1.2, bleed: 1.3, "sacré": .9 },
  humain: { poison: 1.3, ombre: 1.15, feu: .9 },
};
const AFF_N = { "sacré": "Sacré", feu: "Feu", ombre: "Ombre", bleed: "Saignement", poison: "Poison" };
function affinity(x, k) { if (!x || x.side === "h") return 1; if (k === "burn") k = "feu"; let m = 1; for (const t of x.tags || []) { const a = AFFINITY[t]; if (a && a[k]) m *= a[k]; } if (x.corrupt && m < 1) m *= .9; return m; }
function affinityOf(tags) { const W = [], R = []; for (const k in AFF_N) { let m = 1; for (const t of tags || []) { const a = AFFINITY[t]; if (a && a[k]) m *= a[k]; } if (m > 1.01) W.push(AFF_N[k] + " +" + Math.round((m - 1) * 100) + " %"); else if (m < .99) R.push(AFF_N[k] + " −" + Math.round((1 - m) * 100) + " %"); } return { W, R }; }
// ── terrains : certaines salles de combat ont un lieu particulier ──
const TERRAINS = {
  autel: { n: "Autel oublié", ic: "chapel", d: "Au début de chaque tour, les héros récupèrent 4 % de leurs PV." },
  piege: { n: "Sol piégé", ic: "trap", d: "Au début de chaque tour, l'unité au rang 1 de chaque camp subit 6 % de ses PV." },
  brume: { n: "Brume épaisse", ic: "smoke", d: "Les unités aux rangs 3 et 4 sont plus dures à toucher (−12 précision contre elles)." },
  sacre: { n: "Terre consacrée", ic: "sanct", d: "Les compétences sacrées font 25 % de dégâts en plus ; les impies perdent 10 % de protection." },
  tenebres: { n: "Ténèbres", ic: "moon", d: "La lueur baisse de 20 en entrant ; les coups critiques des deux camps sont plus fréquents (+5 %)." },
};
function terrainRound(B) {
  const T = B.terrain; if (!T) return;
  if (T === "autel") for (const h of B.heroes.filter(alive)) healUnit(B, null, h, h.hpMax * .04, [], { regen: 1 });
  if (T === "piege") for (const arr of [B.heroes, B.enemies]) { const x = arr.find(alive); if (x && !x.agony) applyDamage(B, null, x, Math.max(1, Math.round(x.hpMax * .06)), [], { dot: 1 }); }
}
// combos : frapper une cible étourdie (+25 %) ou déjà touchée par un autre héros ce tour-ci (+10 %)
function comboBonus(B, u, x) { let c = 0; if (hasSt(x, "stun")) c += .25; if (x._hr === B.round && x._hu && x._hu !== u.uid) c += .1; return c; }
// une frappe : renvoie true si elle touche
function strikeMul(B, u, x, sk, ev) {
  let mod = 1 + stSum(u, "dmgUp") * (u.side === "h" ? 1 : 1);
  if (hasSt(u, "weak")) mod -= ST_WEAK;
  const hk = u.hooks, hpr = x.hp / x.hpMax;
  if (hk.lowHpDmg && u.hp / u.hpMax < .5) mod += hk.lowHpDmg;
  if (hk.vsTags) for (const t in hk.vsTags) if (x.tags.includes(t)) mod += hk.vsTags[t];
  if (hk.execute && hpr < .4) mod += hk.execute;
  if (u.side === "h" && B.round > 18) mod += (B.round - 18) * .05; // acharnement : les héros finissent par percer toute défense
  if (hasSt(x, "mark")) mod += .15 + (hk.markDmg || 0) + (u.side === "h" ? B.relicH.markDmg || 0 : 0);
  if (hasSt(x, "vuln")) mod += ST_VULN; if (u.side === "h") mod += stSum(x, "hunted");
  if (u.side === "h") { if (B.relicH.vsImpie && x.tags.includes("impie")) mod += B.relicH.vsImpie; if (B.relicH.darkDmg && B.light < 50) mod += B.relicH.darkDmg; if (B.morale >= 80) mod += .15; if (B.morale <= 20) mod -= .15; if (B.light < 30) mod += .05; }
  else { if (B.light < 30) mod += .12; if (B.mods.edmg) mod += B.mods.edmg; }
  let bx = 1; const bn = sk.bonus;
  if (bn) {
    if (bn.tag && x.tags.includes(bn.tag)) bx *= bn.x;
    if (bn.st === "stealth_self" ? hasSt(u, "stealth") : bn.st && hasSt(x, bn.st)) bx *= bn.x;
    if (bn.low && hpr < bn.low) bx *= bn.x;
    if (bn.selfHit && u.hitSince) bx *= bn.x;
    if (bn.fallen) bx *= 1 + bn.x * B.kills;
  }
  if (u.bondDmg) mod += u.bondDmg;
  let d = Math.max(.2, mod) * bx;
  if (B.mods.rain && sk.tags && sk.tags.includes("feu")) d *= .75; // pluie : le feu prend mal
  if (x.side === "e" && sk.tags) for (const g of sk.tags) d *= affinity(x, g); // faiblesses et résistances
  if (B.terrain === "sacre" && sk.tags && sk.tags.includes("sacré")) d *= 1.25;
  const cb = u.side === "h" ? comboBonus(B, u, x) : 0; if (cb) { d *= 1 + cb; if (ev) ev.push({ k: "combo", u: x.uid, v: cb }); }
  return d;
}

// chance de critique d'un coup : la même pour le tirage et pour l'aperçu
function critOf(B, u, sk) { return (B.terrain === "tenebres" ? 5 : 0) + u.crit + (sk.cr || 0) + (sk.isUlt ? u.hooks.ultCrit || 0 : 0) + stSum(u, "critUp") + (u.side === "h" && B.light < 30 ? 5 : 0) + (u.side === "h" && B.morale >= 80 ? 5 : 0); }
function strike(B, u, x, sk, mult, ev) {
  if (!rollHit(B, u, x, sk)) { ev.push({ k: "miss", u: x.uid, src: u.uid }); if (x.hooks.dodgeRiposte && x.side === "h" && rankOf(B, u) <= 2 && chance(x.hooks.dodgeRiposte)) counter(B, x, u, .7, ev); if (x.hooks.dodgeBleed && chance(x.hooks.dodgeBleed)) addSt(B, x, u, { k: "bleed", v: .35, t: 2 }, ev); return false; }
  let d = rnd() * (u.dmgHi - u.dmgLo) + u.dmgLo;
  d *= mult;
  d *= strikeMul(B, u, x, sk, ev);
  const hk = u.hooks;
  const critC = critOf(B, u, sk);
  const crit = rnd() * 100 < critC;
  if (crit) { d *= 1.5 + (hk.critDmg || 0); B.crits++; }
  d *= 1 - (B.gh === x.uid && x.hooks.guardProt ? clamp(effProt(x) + x.hooks.guardProt, -.5, .85) : effProt(x)); // 1er janv. 2027 : « protection quand il protège » (Bastion, Garde du roi) n'avait jamais été appliquée
  d = Math.max(1, Math.round(d));
  if (hasSt(u, "stealth") && u.side === "h") u.st = u.st.filter(s => s.k !== "stealth");
  const dealt = applyDamage(B, u, x, d, ev, { crit });
  if (crit && u.side === "h") { changeMorale(B, 3, ev); gainUlt(u, 6); if (hk.critBleed && alive(x)) addSt(B, u, x, { k: "bleed", v: hk.critBleed, t: 3 }, ev); if (B.relicH.critStun && alive(x) && chance(B.relicH.critStun)) addSt(B, u, x, { k: "stun", t: 1 }, ev); }
  const lch = (sk.leech || 0) + (u.leech || 0);
  if (lch > 0 && dealt > 0) healUnit(B, u, u, dealt * lch, ev, { leech: 1 });
  // riposte et épines (mêlée)
  const melee = rankOf(B, u) <= 2 && (sk.at || [1]).some(r => r <= 2);
  if (alive(x) && alive(u) && melee) {
    const rp = x.st.find(s => s.k === "riposte"); if (rp && (sk.t || "e") === "e") counter(B, x, u, rp.v, ev);
    const th = stSum(x, "thorns") + (x.hooks.thornsP || 0) + (x.side === "h" ? B.relicH.thorns || 0 : 0);
    if (th > 0) { const r = Math.max(1, Math.round(dealt * th)); ev.push({ k: "thorns", u: u.uid }); applyDamage(B, x, u, r, ev, {}); }
  }
  return true;
}
function counter(B, x, u, mult, ev) {
  if (!alive(x) || !alive(u) || u.uid === "PET") return; // on ne riposte pas au compagnon (ce n'est pas une unité du combat)
  ev.push({ k: "riposte", u: x.uid, tgt: u.uid });
  let d = (rnd() * (x.dmgHi - x.dmgLo) + x.dmgLo) * mult * (1 - effProt(u));
  applyDamage(B, x, u, Math.max(1, Math.round(d)), ev, {});
}
const SHIELD_CAP = 2; /* bouclier : jusqu'à 200 % des PV max de l'unité */
function applyDamage(B, src, x, d, ev, o = {}) {
  if (!alive(x) || x.uid === "PET" || !Number.isFinite(d)) return 0; // garde-fou : jamais de PV « NaN » (combat infini)
  // bouclier
  let sh = x.st.filter(s => s.k === "shield");
  for (const s of sh) { const a = Math.min(s.v, d); s.v -= a; d -= a; if (a > 0) ev.push({ k: "absorb", u: x.uid, v: Math.round(a) }); if (s.v <= 0) s.t = 0; }
  x.st = x.st.filter(s => !(s.k === "shield" && s.v <= 0));
  if (d <= 0) return 0;
  d = Math.max(1, Math.round(d)); // dégâts toujours entiers
  const before = x.hp;
  if (!o.dot) ev.push({ k: "hit", u: x.uid, dmg: d, crit: !!o.crit, src: src && src.uid });
  // statistiques du bilan d'expédition
  if (src && src.side === "h" && x.side !== "h") { const T = B.tally || (B.tally = { dmg: {}, heal: {}, taken: {}, best: null }); const dd = Math.round(Math.min(d, x.hp)); T.dmg[src.hid] = (T.dmg[src.hid] || 0) + dd; if (!o.dot && (!T.best || d > T.best.v)) T.best = { v: Math.round(d), hid: src.hid, sk: B.curSk, vs: x.name, crit: !!o.crit }; }
  if (x.side === "h") { const T = B.tally || (B.tally = { dmg: {}, heal: {}, taken: {}, best: null }); T.taken[x.hid] = (T.taken[x.hid] || 0) + Math.round(d); }
  x.hitSince = 1; if (src && src.side === "h" && src.uid !== "PET") { x._hr = B.round; x._hu = src.uid; }
  if (x.side === "h") gainUlt(x, 8);
  if (x.side === "h" && x.agony) {
    // à l'agonie : chaque coup peut être le dernier
    const p = clamp(.55 - x.res / 300, .25, .7);
    if (x.cheat > 0) { x.cheat--; ev.push({ k: "cheat", u: x.uid }); return 0; }
    if (chance(p)) { fallHero(B, x, ev); } else ev.push({ k: "resist_death", u: x.uid });
    return 0;
  }
  x.hp -= d;
  if (x.hp <= 0) {
    if (x.side === "h") { x.hp = 0; x.agonyN = (x.agonyN || 0) + 1;
      if (x.agonyN >= AGONY_MAX) { ev.push({ k: "agony", u: x.uid }); lastBreath(B, x, ev); fallHero(B, x, ev, true); } // 3e agonie du combat : le corps lâche
      else { x.agony = true; ev.push({ k: "agony", u: x.uid }); changeMorale(B, -8, ev); } }
    else { x.hp = 0; x.dead = true; if (src && src.side === "h") x._by = src.hid; B.kills++; ev.push({ k: "die", u: x.uid, boss: x.boss }); B.enemies = B.enemies.filter(e => e !== x); B.dead = (B.dead || []).concat([x]);
      if (src && src.side === "h") { src.kills = (src.kills || 0) + 1; changeMorale(B, 5 + (src.hooks.killMorale || 0), ev); if (src.hooks.killStealth) addSt(B, src, src, { k: "stealth", t: 1 }, ev); if (B.relicH.killHeal && src.uid !== "PET") healUnit(B, src, src, src.hpMax * B.relicH.killHeal, ev); gainUlt(src, 10); }
    }
  } else if (x.phase && !x.phaseDone && x.hp / x.hpMax < x.phase.at) {
    x.phaseDone = true; ev.push({ k: "phase", u: x.uid, text: x.phase.n }); for (const f of x.phase.sfx) x.st.push(Object.assign({}, f));
  } else if (x.phaseS && x.phaseS.some(p => !p.done && x.hp / x.hpMax < p.at)) { // gardien de saison : phases successives, le décor change
    const p = x.phaseS.find(q => !q.done && x.hp / x.hpMax < q.at); p.done = 1; B.bgTint = p.tint; ev.push({ k: "phase", u: x.uid, text: p.n }); for (const f of p.sfx) x.st.push(Object.assign({}, f, f.k === "shield" ? { v: Math.round(x.hpMax * f.v) } : {}));
  } else if (x.phase2 && !x.phase2Done && x.hp / x.hpMax < x.phase2.at) { // menace IV–V : dernier sursaut du gardien
    x.phase2Done = true; ev.push({ k: "phase", u: x.uid, text: x.phase2.n }); for (const f of x.phase2.sfx) x.st.push(Object.assign({}, f, f.k === "shield" ? { v: Math.round(x.hpMax * f.v) } : {}));
  }
  return Math.min(d, before);
}
function lastBreath(B, x, ev) { // dernier souffle : à la 3e agonie, le héros jette ses dernières forces avant de tomber
  if (x._lb) return; x._lb = 1; ev.push({ k: "lastbreath", u: x.uid }); B.lastBreaths = (B.lastBreaths || 0) + 1;
  for (const e of B.enemies.slice()) if (alive(e)) applyDamage(B, x, e, Math.max(1, Math.round(avgDmg(x) * 1.6 * (1 - effProt(e)))), ev);
  for (const h of B.heroes) if (alive(h) && h !== x) healUnit(B, x, h, h.hpMax * .15, ev);
  changeMorale(B, 10, ev);
}
function fallHero(B, x, ev, worn) {
  if (B.relicH.revive && !B.revived && !worn) { B.revived = 1; x.agony = false; x.hp = Math.round(x.hpMax * B.relicH.revive); ev.push({ k: "revive", u: x.uid }); return; }
  x.fallen = true; x.agony = false; x.hp = 0; B.heroes = B.heroes.filter(h => h !== x); B.fallen.push(x);
  ev.push({ k: "fall", u: x.uid });
  changeMorale(B, -15, ev);
  for (const h of B.heroes) if (h.hooks.fearful) changeMorale(B, -6, ev);
}
function reviveFallen(B, frac, ev) {
  for (const x of B.fallen.splice(0)) { x.fallen = false; x.hp = Math.round(x.hpMax * frac); x.st = []; B.heroes.push(x); ev.push({ k: "revive", u: x.uid }); }
}
function healUnit(B, src, x, v, ev, o = {}) {
  if (!alive(x) || x.uid === "PET" || !Number.isFinite(v) || !Number.isFinite(x.hp)) return;
  let h = v * (src && !o.leech ? src.healPow : 1) * (1 + (x.hooks.healTaken || 0));
  if (x.side !== "h" && B.round > 14) h *= .5;
  if (x.side === "h" && B.mods && B.mods.healCut) h *= 1 - B.mods.healCut; // fond de l'Abîme // la rage consume aussi les forces de l'ennemi
  h = Math.max(1, Math.round(h));
  const room = x.hpMax - x.hp, real = Math.min(room, h);
  x.hp += real;
  if (src && src.side === "h" && real > 0) { const T = B.tally || (B.tally = { dmg: {}, heal: {}, taken: {}, best: null }); T.heal[src.hid] = (T.heal[src.hid] || 0) + real; }
  if (x.agony && x.hp > 0) { x.agony = false; ev.push({ k: "saved", u: x.uid }); if (src && src.hid && src !== x) (B.saves = B.saves || []).push([src.hid, x.hid]); }
  if (real > 0 || !o.regen) ev.push({ k: "heal", u: x.uid, v: real, regen: !!o.regen, leech: !!o.leech });
  if (src && src.hooks.overhealShield && h > real) addSt(B, src, x, { k: "shield", v: (h - real) * src.hooks.overhealShield, t: 2, abs: 1 }, ev); // montant absolu (avant : pris pour une fraction des PV max → boucliers de plusieurs millions)
}
function cleanse(x, ev) { const n = x.st.length; x.st = x.st.filter(s => !NEG.has(s.k)); if (x.st.length < n) ev.push({ k: "cleanse", u: x.uid }); }
function applyFx(B, u, x, fx, ev, rk = 1) {
  if (!fx) return;
  for (const f of fx) addSt(B, u, x, f, ev, rk);
}
function addSt(B, u, x, f, ev, rk = 1) {
  if (!alive(x)) return;
  if ((f.k === "spdDn" && u && u.side !== x.side) || (f.k === "spdUp" && u && u !== x && u.side === x.side)) { const n0 = x.st.length; addSt0(B, u, x, f, ev, rk); if (x.st.length > n0) reorderBy(B, x, f.k, u); return; }
  return addSt0(B, u, x, f, ev, rk);
}
function addSt0(B, u, x, f, ev, rk = 1) {
  if (!alive(x)) return;
  const neg = NEG.has(f.k);
  if (neg && u && u.side !== x.side && !f.sure) { // sure : effet garanti (cœur de l'antre)
    const ch = (f.ch == null ? 1 : f.ch) * (1 + (u.hooks.debuffPow || 0)) - x.res / 100 * (f.k === "stun" ? 1.1 : .8);
    if (!chance(clamp(ch, .05, .97))) { ev.push({ k: "resist", u: x.uid, st: f.k }); return; }
  } else if (f.ch != null && f.ch < 1 && !chance(f.ch)) return;
  const s = { k: f.k, t: f.t || 1 };
  if (DOTS.includes(f.k)) {
    const pw = 1 + (u ? (u.hooks.dotPow || 0) + (f.k === "burn" ? u.hooks.burnPow || 0 : 0) : 0) + (u && u.side === "h" ? B.relicH.dot || 0 : 0);
    const wet = f.k === "burn" && B.mods.rain ? .6 : 1;
    s.v = f.abs ? Math.max(1, f.v) : Math.max(1, (f.v || .4) * (u ? avgDmg(u) : 3) * pw * rk * wet * affinity(x, f.k)); // v = part des dégâts moyens du lanceur (abs : montant déjà calculé). Ne jamais passer avgDmg(u) × … : il serait compté deux fois
    if (u && u.side === "h") s.t += (f.k === "bleed" ? B.relicH.bleedT || 0 : f.k === "burn" ? B.relicH.burnT || 0 : B.relicH.poisonT || 0);
    if (f.k === "bleed" && x.hooks.bleedTaken) s.t += x.hooks.bleedTaken;
    if (x.st.filter(z => z.k === f.k).length >= 4) { const old = x.st.find(z => z.k === f.k); x.st.splice(x.st.indexOf(old), 1); }
  } else if (f.k === "shield") { s.v = f.abs ? f.v : x.hpMax * f.v * rk * (1 + (u ? u.hooks.shieldPow || 0 : 0)); { const cur = x.st.reduce((a, z) => a + (z.k === "shield" ? z.v || 0 : 0), 0), room = Math.max(0, x.hpMax * SHIELD_CAP - cur); s.v = Math.round(Math.min(s.v, room)); if (s.v <= 0) { for (const z of x.st) if (z.k === "shield") z.t = Math.max(z.t, s.t); return; } } /* bouclier : jamais plus de SHIELD_CAP × PV max cumulés */ if (u && u.side === "h" && u.hid) { const T = B.tally || (B.tally = { dmg: {}, heal: {}, taken: {}, best: null }); T.shield = T.shield || {}; T.shield[u.hid] = (T.shield[u.hid] || 0) + Math.round(s.v); } }
  else if (f.k === "regen") s.v = f.v * rk;
  else if (f.v != null) s.v = f.v * rk * (neg ? 1 : (1 + (u && u !== x ? u.hooks.buffPow || 0 : 0))); // le rang de la compétence renforce aussi bonus et malus (force, protection, précision…)
  if (f.k === "stun" && hasSt(x, "stun")) return;
  const same = !DOTS.includes(f.k) && f.k !== "shield" && f.k !== "guarded" && x.st.find(z => z.k === f.k);
  if (same) { same.t = Math.max(same.t, s.t); if (s.v != null) same.v = Math.max(same.v || 0, s.v); }
  else x.st.push(s);
  ev.push({ k: "st", u: x.uid, st: f.k });
}
function detonate(B, u, x, sk, ev) {
  const stacks = x.st.filter(s => s.k === sk.det); if (!stacks.length) return;
  const tot = stacks.reduce((a, s) => a + s.v * s.t, 0) * (sk.detX || 1);
  x.st = x.st.filter(s => s.k !== sk.det);
  ev.push({ k: "detonate", u: x.uid, st: sk.det });
  applyDamage(B, u, x, Math.max(1, Math.round(tot)), ev, { crit: true });
}
function moveUnit(B, x, delta, ev) {
  // delta < 0 : vers l'avant (rang 1)
  const arr = sideArr(B, x.side), i = arr.indexOf(x); if (i < 0) return;
  const j = clamp(i + delta, 0, arr.length - 1); if (i === j) return;
  arr.splice(i, 1); arr.splice(j, 0, x);
  ev.push({ k: "move", side: x.side, u: x.uid });
}
function swapHero(B, u, dir) { const ev = [{ k: "act", u: u.uid, sk: dir < 0 ? "Avancer" : "Reculer", anim: "move" }]; moveUnit(B, u, dir, ev); gainUlt(u, 5); return ev; }
function changeMorale(B, v, ev) { const o = B.morale; B.morale = clamp(B.morale + v, 0, 100); if (Math.round(B.morale) !== Math.round(o)) ev.push({ k: "morale", v: B.morale, d: v }); }

// ── compagnon ──
// toutes les valeurs d'une compétence de compagnon (soins, boucliers, altérations, résolution, jauge, lueur) augmentent avec son rang
function petSkScaled(sk, r) {
  if (!r || r <= 1) return sk; const o = Object.assign({}, sk), k = r, chk = c => Math.min(1, c * (1 + (r - 1) * .5));
  for (const f of ["heal", "regen", "shield", "leechLow"]) if (o[f]) o[f] = o[f] * k;
  for (const f of ["morale", "ult", "light"]) if (o[f]) o[f] = Math.round(o[f] * k);
  const fx = L => L && L.map(e => Object.assign({}, e, e.v != null && e.k !== "stun" ? { v: typeof e.v === "number" && e.v >= 1 ? Math.round(e.v * k) : e.v * k } : {}, e.ch != null ? { ch: chk(e.ch) } : {}));
  o.fx = fx(o.fx); o.afx = fx(o.afx); o.lowfx = fx(o.lowfx); if (!o.fx) delete o.fx; if (!o.afx) delete o.afx; if (!o.lowfx) delete o.lowfx;
  return o;
}
function petAct(B, ev, extra) {
  const P = B.pet; if (!P || B.over) return;
  const D = PETS[P.id]; P.n++;
  let sk = D.sk[0];
  const PM = typeof petMul === "function" ? petMul(P.id) : { sup: 1, every: 0 };
  if (!extra && D.sk[1] && P.n % Math.max(2, (D.sk[1].every || 3) + PM.every) === 0) sk = D.sk[1];
  if (P.evo && !extra && P.n % 2 === 0) sk = D.evo.sk;
  if (extra) sk = D.sk.find(s => s.m) || D.evo.sk;
  sk = petSkScaled(sk, (D.rank || 1) * PM.sup); // puissance du compagnon : rang de déblocage, collier et trait
  const fake = { uid: "PET", side: "h", name: petName(P.id), dmgLo: P.pw.dmg * .8, dmgHi: P.pw.dmg * 1.2, crit: 8, acc: 98, hooks: {}, st: [], healPow: P.pw.heal, sz: 1, leech: 0, tags: ["bete"] };
  const boost = 1 + (B.heroes.reduce((a, h) => a + (h.hooks.petDmg || 0), 0)) + (B.relicH.pet || 0);
  fake.dmgLo *= boost; fake.dmgHi *= boost;
  ev.push({ k: "pet", sk: sk.n, t: sk.t });
  const allies = B.heroes.filter(alive);
  const low = allies.slice().sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0];
  // effets communs à toutes les cibles : résolution, jauge d'ultime, altération sur l'allié le plus blessé
  if (sk.morale) changeMorale(B, sk.morale, ev);
  if (sk.ult) for (const a of allies) gainUlt(a, sk.ult);
  if (sk.lowfx && low) applyFx(B, fake, low, sk.lowfx.map(f => Object.assign({ ch: 1 }, f)), ev);
  if (sk.t === "low" && low) {
    if (sk.heal) healUnit(B, fake, low, low.hpMax * sk.heal, ev);
    if (sk.regen) addSt(B, fake, low, { k: "regen", v: sk.regen, t: 2 }, ev);
    if (sk.shield) addSt(B, fake, low, { k: "shield", v: sk.shield, t: 2 }, ev);
    if (sk.cleanse1) cleanse(low, ev);
    if (sk.light && B.opt.onLight) B.opt.onLight(sk.light);
    return;
  }
  if (sk.t === "aa") {
    for (const a of allies) { if (sk.heal) healUnit(B, fake, a, a.hpMax * sk.heal, ev); if (sk.shield) addSt(B, fake, a, { k: "shield", v: sk.shield, t: 2 }, ev); if (sk.regen) addSt(B, fake, a, { k: "regen", v: sk.regen, t: 2 }, ev); }
    if (sk.afx) for (const a of allies) applyFx(B, fake, a, sk.afx.map(f => Object.assign({ ch: 1 }, f)), ev);
    if (sk.cleanse1 && low) cleanse(low, ev);
    if (sk.light && B.opt.onLight) B.opt.onLight(sk.light);
    return;
  }
  if (sk.afx) for (const a of allies) applyFx(B, fake, a, sk.afx.map(f => Object.assign({ ch: 1 }, f)), ev); // soutien qui frappe et galvanise
  const foes = B.enemies.filter(e => alive(e) && occupies(B, e, sk.at || [1, 2, 3, 4]));
  if (!foes.length) return;
  const tg = sk.t === "ae" ? foes : [sk.tgt === "high" ? foes.sort((a, b) => b.hp - a.hp)[0] : foes.sort((a, b) => a.hp - b.hp)[0]];
  for (const x of tg) for (let hn = 0; hn < (sk.hits || 1) && alive(x); hn++) {
    const mm = sk.m * (sk.exec && x.hp / x.hpMax < .35 ? 2 : 1);
    if (sk.m) { const ok = strike(B, fake, x, { m: mm, cr: sk.cr, t: sk.t }, mm, ev); if (ok && sk.leechLow && low) { healUnit(B, null, low, avgDmg(fake) * sk.m * sk.leechLow, ev); } if (ok) applyFx(B, fake, x, sk.fx, ev); }
    else applyFx(B, fake, x, sk.fx, ev);
  }
  checkEnd(B);
}

// ── intelligence des ennemis ──
function planIntents(B) {
  for (const e of B.enemies.filter(alive)) e.intent = chooseEnemyAction(B, e);
}
function chooseEnemyAction(B, e) {
  const hurtAlly = B.enemies.some(a => alive(a) && a.hp / a.hpMax < .65);
  const opts = e.skills.filter(sk => {
    if (e.cds[sk.id] > 0) return false;
    const t = sk.t || "e";
    if (sk.summon) return B.enemies.filter(alive).reduce((a, x) => a + (x.sz || 1), 0) <= 3 && !(B.summoned >= 3); // invocation : une place libre, 3 fois max
    if (t === "allies") return hurtAlly;
    if (t === "self") return !(sk.sfx || []).every(f => hasSt(e, f.k)) || (sk.heal && e.hp / e.hpMax < .7);
    return validTargets(B, e, sk).length > 0;
  });
  if (!opts.length) return { sk: null };
  const sk = RNG.weighted(opts, s => (s.w || 1) * ((s.t === "allies" || s.t === "self") ? 1.2 : 1));
  let tgt = null;
  if ((sk.t || "e") === "e") {
    const vt = validTargets(B, e, sk);
    const prov = vt.filter(h => hasSt(h, "prov"));
    if (prov.length && chance(.75)) tgt = prov[0];
    else tgt = RNG.weighted(vt, h => 1 + (h.agony ? 1.4 : 0) + (1 - h.hp / h.hpMax) * .8 + (hasSt(h, "mark") ? 1 : 0));
  }
  return { sk, tgt: tgt && tgt.uid };
}
function enemyTurn(B, e) {
  let it = e.intent && e.intent.sk ? e.intent : chooseEnemyAction(B, e);
  if (!it.sk) return [{ k: "act", u: e.uid, sk: "Attend", anim: "idle" }];
  let tgt = it.tgt ? unitById(B, it.tgt) : null;
  if ((it.sk.t || "e") === "e") { const vt = validTargets(B, e, it.sk); if (!tgt || !vt.includes(tgt)) { if (!vt.length) { it = chooseEnemyAction(B, e); if (!it.sk) return [{ k: "act", u: e.uid, sk: "Attend", anim: "idle" }]; } tgt = it.tgt ? unitById(B, it.tgt) : null; } }
  if (it.sk.cd) e.cds[it.sk.id] = it.sk.cd + 1;
  return act(B, e, it.sk, tgt);
}
// IA simple pour les héros (mode automatique et bots de test)
function heroAuto(B, u, style = "bal") {
  const usable = u.skills.filter(sk => canUse(B, u, sk));
  if (u.ultV >= 100) { const ult = u.ult; const vt = validTargets(B, u, ult); return { sk: ult, tgt: (ult.t === "e" ? vt.sort((a, b) => a.hp - b.hp)[0] : vt[0]) || null }; }
  if (!usable.length) { const r = rankOf(B, u); const pref = CLASSES[u.cls].rk; return { move: pref[0] < r ? -1 : 1 }; }
  const allies = B.heroes.filter(alive), foes = B.enemies.filter(alive);
  let best = null, bs = -1e9;
  for (const sk of usable) {
    const t = sk.t || "e"; const vt = validTargets(B, u, sk);
    let sc = 0, tgt = vt[0];
    if (sk.heal || sk.cleanse || sk.healSelf) {
      const low = allies.slice().sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0];
      const need = 1 - low.hp / low.hpMax + (low.agony ? 1.2 : 0);
      if (t === "aa") { const tot = allies.reduce((a, h) => a + (1 - h.hp / h.hpMax) + (h.agony ? .8 : 0), 0); sc = tot * 45 * sk.heal * 4; }
      else { sc = need * 60 * sk.heal * 3.5; tgt = t === "a" ? vt.sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0] : tgt; }
      if (sk.cleanse) sc += allies.reduce((a, h) => a + h.st.filter(s => DOTS.includes(s.k)).length, 0) * 6;
      if (need < .25 && t !== "aa") sc -= 25;
    }
    if (sk.m > 0) {
      const n = t === "ae" ? vt.length : 1;
      sc += sk.m * n * (sk.hits || 1) * 22 * (style === "agr" ? 1.2 : 1);
      if (t === "e") { tgt = vt.slice().sort((a, b) => (a.hp - (hasSt(a, "mark") ? 30 : 0)) - (b.hp - (hasSt(b, "mark") ? 30 : 0)))[0]; if (sk.bonus && sk.bonus.low && tgt.hp / tgt.hpMax < sk.bonus.low) sc *= sk.bonus.x; if (sk.bonus && sk.bonus.st && hasSt(tgt, sk.bonus.st)) sc *= 1.5; if (tgt.hp <= u.dmgHi * sk.m) sc += 12; }
      if (sk.det && tgt && hasSt(tgt, sk.det)) sc += 25;
    }
    if (sk.fx) sc += sk.fx.length * 6 * (t === "ae" ? vt.length * .7 : 1);
    if (sk.afx) sc += sk.afx.length * 8 * (B.round <= 2 ? 1.5 : .8);
    if (sk.sfx && !sk.m) sc += sk.sfx.some(f => hasSt(u, f.k)) ? -35 : 10; // déjà sous l'effet : inutile de relancer
    if (sk.afx && !sk.m && allies.every(a => sk.afx.every(f => hasSt(a, f.k)))) sc -= 35;
    if (!sk.m && !sk.heal && !sk.healSelf && !sk.cleanse && u._lastAuto === sk.id) sc -= 40; // pas deux bonus d'affilée : on frappe ensuite
    if (sk.guard) sc += allies.some(a => a !== u && a.hp / a.hpMax < .5) ? 25 : -10;
    if (sk.selfDmg) sc -= u.hp / u.hpMax < .5 ? 40 : 5;
    if (sc > bs) { bs = sc; best = { sk, tgt }; }
  }
  // aucune attaque possible depuis ce rang alors que le héros en a ailleurs : il se replace au lieu de se renforcer en boucle
  const r = rankOf(B, u), atk = u.skills.filter(k => k.m > 0 && !k.isUlt);
  if (atk.length && !usable.some(k => k.m > 0) && (!best || (!best.sk.heal && !best.sk.healSelf && !best.sk.guard))) {
    const okAt = rr => atk.some(k => !k.use || k.use.includes(rr));
    const dir = okAt(r - 1) && r > 1 ? -1 : okAt(r + 1) && r < B.heroes.length ? 1 : 0;
    if (dir && (bs < 30 || u._lastAuto === (best && best.sk.id))) { u._lastAuto = "move"; return { move: dir }; }
  }
  if (best) u._lastAuto = best.sk.id;
  return best;
}
