/* ═══════════════════════ Le cœur de l'antre (31 déc.) ═══════════════════════
   Chaque antre de gardien a un grand objet au centre de l'image (lustre, cloche, livre enchaîné…). Une fois par combat, un héros peut s'en servir
   contre le gardien : le geste prend son tour. Si personne n'y touche, le gardien s'en sert lui-même au tour LAIR_FOE (son intention l'annonce un tour entier).
   LAIRS[région] : o = l'objet, v = le geste, ic = icône ; hit = part des PV max du gardien ; fx = altérations posées sur lui ; heal, shield = part des PV max de chaque héros ;
   clean = purifie ; ult = points de jauge ; morale ; foe = ce que le gardien en fait. Les phrases affichées sont tirées de ces chiffres (lairText). */
const LAIR_READY = 2, LAIR_FOE = 7;
const LAIRS = {
  bourg: { o: "Le grand lustre", v: "Couper la chaîne", ic: "chain", art: "smash", hit: .06, fx: [{ k: "stun", t: 1, sure: 1 }], foe: { n: "Le lustre s'abat", m: .95, fx: [{ k: "stun", t: 1, ch: .3 }] } },
  foret: { o: "La trouée de lune", v: "Écarter les ronces", ic: "moon", art: "holy", hit: .03, heal: .12, fx: [{ k: "vuln", v: .25, t: 3, sure: 1 }], foe: { n: "Les ronces se referment", m: .8, fx: [{ k: "bleed", v: .5, t: 3, ch: 1 }] } },
  catacombes: { o: "La roue d'ossements", v: "Briser la roue", ic: "rel_ossuaire", art: "bones", hit: .05, fx: [{ k: "protDn", v: .2, t: 4, sure: 1 }], foe: { n: "La roue tourne", m: .85, fx: [{ k: "weak", t: 2, ch: 1 }] } },
  marais: { o: "Le vitrail englouti", v: "Briser le vitrail", ic: "drain", art: "water", hit: .05, fx: [{ k: "spdDn", v: 4, t: 3, sure: 1 }, { k: "accDn", v: 15, t: 3, sure: 1 }], foe: { n: "Les eaux montent", m: .85, fx: [{ k: "spdDn", v: 3, t: 2, ch: 1 }] } },
  citadelle: { o: "La couronne suspendue", v: "Faire tomber la couronne", ic: "rel_couronne_fer", art: "fire", hit: .07, fx: [{ k: "burn", v: 1, t: 3, sure: 1 }], foe: { n: "La couronne s'embrase", m: .9, fx: [{ k: "burn", v: .6, t: 3, ch: 1 }] } },
  terres: { o: "La croix brisée", v: "Relever la croix", ic: "sanct", art: "holy", shield: .18, clean: 1, morale: 10, foe: { n: "Pluie de sang", m: .8, fx: [{ k: "bleed", v: .5, t: 3, ch: 1 }] } },
  cimes: { o: "La rosace de glace", v: "Briser la rosace", ic: "frost", art: "ice", hit: .05, fx: [{ k: "stun", t: 1, sure: 1 }], foe: { n: "Souffle de glace", m: .85, fx: [{ k: "stun", t: 1, ch: .35 }] } },
  cite: { o: "Le puits de lumière", v: "Entrer dans la lumière", ic: "sun", art: "holy", heal: .18, ult: 20, foe: { n: "Les flots s'effondrent", m: .95, fx: [{ k: "accDn", v: 12, t: 2, ch: 1 }] } },
  mines: { o: "Le grand cristal", v: "Fendre le cristal", ic: "gem", art: "shatter", hit: .06, fx: [{ k: "vuln", v: .15, t: 2, sure: 1 }], foe: { n: "Pluie d'éclats", m: .9, fx: [{ k: "bleed", v: .5, t: 3, ch: 1 }] } },
  trone: { o: "La couronne vide", v: "Rapprocher les moitiés", ic: "crown", art: "rune", ult: 40, foe: { n: "À genoux", m: .8, fx: [{ k: "weak", t: 2, ch: 1 }] } },
  racines: { o: "La rosace de sève", v: "Percer la sève", ic: "tree", art: "heal", heal: .24, clean: 1, foe: { n: "La sève vous boit", m: .8, fx: [{ k: "poison", v: .5, t: 3, ch: 1 }] } },
  sel: { o: "Le grand miroir", v: "Tourner le miroir", ic: "rel_miroir_brise", art: "shatter", hit: .06, fx: [{ k: "accDn", v: 20, t: 3, sure: 1 }], foe: { n: "Mille reflets", m: .85, fx: [{ k: "accDn", v: 15, t: 2, ch: 1 }] } },
  pendus: { o: "La cloche du tribunal", v: "Sonner la cloche", ic: "rel_cloche_eglise", art: "sound", hit: .04, fx: [{ k: "stun", t: 1, sure: 1 }], morale: 15, foe: { n: "Le glas", m: .85, fx: [{ k: "stun", t: 1, ch: .3 }] } },
  monastere: { o: "Le livre enchaîné", v: "Lire la dernière page", ic: "rel_livre_interdit", art: "curse", hit: .05, fx: [{ k: "weak", t: 3, sure: 1 }], foe: { n: "La page noire", m: .85, fx: [{ k: "vuln", t: 2, ch: 1 }] } },
  echo: { o: "L'anneau de lumière", v: "Rompre l'anneau", ic: "sound", art: "sound", hit: .04, ult: 20, foe: { n: "L'anneau se resserre", m: .85, fx: [{ k: "weak", t: 2, ch: 1 }] } },
  mer_cendres: { o: "La lanterne de poupe", v: "Briser la lanterne", ic: "rel_lanterne", art: "fire", hit: .05, fx: [{ k: "burn", v: 1.4, t: 3, sure: 1 }], foe: { n: "Huile ardente", m: .85, fx: [{ k: "burn", v: .6, t: 3, ch: 1 }] } },
  cathedrale: { o: "Le soleil renversé", v: "Retourner le soleil", ic: "sun", art: "holy", hit: .05, heal: .12, foe: { n: "Le soleil tombe", m: .95, fx: [{ k: "burn", v: .4, t: 2, ch: 1 }] } },
  jardin_os: { o: "L'arbre aux fleurs d'os", v: "Secouer les branches", ic: "tree", art: "heal", heal: .28, foe: { n: "Pollen d'os", m: .8, fx: [{ k: "poison", v: .5, t: 3, ch: 1 }] } },
  faille: { o: "L'éclipse", v: "Appeler la lumière", ic: "rel_eclat_etoile", art: "holy", hit: .06, fx: [{ k: "vuln", v: .15, t: 2, sure: 1 }], foe: { n: "Nuit totale", m: .9, fx: [{ k: "accDn", v: 15, t: 2, ch: 1 }] } },
  coeur: { o: "La Première Graine", v: "Refermer la graine", ic: "rel_coeur_noir", art: "thorns", hit: .06, fx: [{ k: "weak", t: 3, sure: 1 }], foe: { n: "La graine s'ouvre", m: .95, fx: [{ k: "bleed", v: .5, t: 3, ch: 1 }] } },
};
const lairRegion = (run, key) => { const b = bossBase(key), r = REGIONS.find(r => [].concat(r.boss || [], r.boss2 || []).includes(b)); return r ? r.id : run.region; }; // même règle que l'image (lairHome, 17_000)
{ const bf = battleFor; battleFor = function (run, node, enc) { const B = bf.apply(this, arguments);
    try { const e = node && node.type === "boss" && !run.raid && !run.duel && B.enemies.find(x => x.boss), id = e && lairRegion(run, e.key); if (id && LAIRS[id] && !(typeof process !== "undefined" && process.env && process.env.LAIROFF)) B.heart = { id, used: 0 }; } catch (e) { } return B; }; }
const lairL = B => B && B.heart ? LAIRS[B.heart.id] : null;
const lairBoss = B => B.enemies.find(e => e.boss && alive(e));
const lairReady = B => !!(B && B.heart && !B.heart.used && !B.over && B.round >= LAIR_READY && lairBoss(B));
const lairThreat = B => !!(B && B.heart && !B.heart.used && B.round >= LAIR_FOE);
const lairSkill = B => ({ id: "lair", n: lairL(B).v, lair: 1, t: "e", at: [1, 2, 3, 4] });
const lairFoeSkill = B => { const F = lairL(B).foe; return { id: "lairE", lairE: 1, n: F.n, m: F.m, t: "ae", at: [1, 2, 3, 4], fx: F.fx, stress: 6 }; };
// le héros agit : tout ce que promet lairText, dans le même ordre
function lairUse(B, u) {
  const L = lairL(B), bs = lairBoss(B), ev = []; if (!L || !bs || B.heart.used) return ev; B.heart.used = 1; B.heart.by = u.hid; B.curSk = L.v;
  ev.push({ k: "act", u: u.uid, sk: L.v, anim: "move", t: "s", lair: 1, el: [] }, { k: "lair", u: bs.uid, id: B.heart.id }); gainUlt(u, 18);
  if (L.hit) applyDamage(B, u, bs, bs.hpMax * L.hit, ev, { lair: 1 });
  if (alive(bs) && L.fx) applyFx(B, u, bs, L.fx, ev);
  for (const h of B.heroes.filter(alive)) { if (L.clean) cleanse(h, ev); if (L.heal) healUnit(B, u, h, h.hpMax * L.heal, ev); if (L.shield) addSt(B, null, h, { k: "shield", v: L.shield, t: 3 }, ev); if (L.ult) gainUlt(h, L.ult); }
  if (L.morale) changeMorale(B, L.morale, ev); if (typeof S !== "undefined" && S && S.stats) { S.stats.lairs = (S.stats.lairs || 0) + 1; const D = S.lairs = S.lairs || {}; D[B.heart.id] = (D[B.heart.id] || 0) + 1; }
  checkEnd(B); return ev;
}
{ const a0 = act; act = function (B, u, sk) { if (sk && sk.lair) return lairUse(B, u); const ev = a0.apply(this, arguments); if (sk && sk.lairE && B.heart) { B.heart.used = 2; ev.splice(1, 0, { k: "lair", u: u.uid, id: B.heart.id, foe: 1 }); } return ev; }; }
// à partir du tour LAIR_FOE, le gardien annonce qu'il va s'en servir ; si un héros le devance, il change d'attaque
{ const pi = planIntents; planIntents = function (B) { const r = pi.apply(this, arguments); if (lairThreat(B)) { const e = lairBoss(B); if (e) e.intent = { sk: lairFoeSkill(B), tgt: null }; } return r; }; }
{ const et = enemyTurn; enemyTurn = function (B, e) { if (e.intent && e.intent.sk && e.intent.sk.lairE && (!B.heart || B.heart.used)) e.intent = chooseEnemyAction(B, e); return et.apply(this, arguments); }; }
// mode automatique et bots : l'objet qui soigne attend les blessures, les autres partent dès que possible, plutôt par un héros qui ne vit pas de ses dégâts
{ const ha = heroAuto; heroAuto = function (B, u) { const a = ha.apply(this, arguments);
    try { if (!B._ask && lairReady(B) && !(a && a.sk && a.sk.isUlt) && !B.heroes.some(h => alive(h) && h.agony)) { const L = lairL(B), H = B.heroes.filter(alive), miss = H.reduce((s, h) => s + 1 - h.hp / h.hpMax, 0) / H.length, wait = L.heal && !L.hit && miss < .3 && B.round < LAIR_FOE;
        if (!wait && (u.role !== "dps" || B.round >= LAIR_FOE - 2)) return { sk: lairSkill(B), tgt: lairBoss(B) }; } } catch (e) { } return a; }; }
function lairText(L) { // la vérité des chiffres, en clair
  const P = v => Math.round(v * 100) + " %", G = [], A = [], T = f => f.t > 1 ? ` (${f.t} tours)` : "";
  const st = (L.fx || []).some(f => f.k === "stun"); if (L.hit) G.push(`perd <b>${P(L.hit)}</b> de ses PV` + (st ? " et son prochain tour" : ""));
  for (const f of L.fx || []) if (f.k !== "stun") G.push(({ stun: "", vuln: `subit <b>${P(ST_VULN)}</b> de dégâts en plus`, protDn: `perd <b>${P(f.v)}</b> de protection`, spdDn: "est ralenti", accDn: "vise moins bien", burn: "brûle", weak: "frappe moins fort" })[f.k] + T(f));
  if (L.clean) A.push("est purifiée"); if (L.heal) A.push(`récupère <b>${P(L.heal)}</b> de ses PV`); if (L.shield) A.push(`gagne un bouclier de <b>${P(L.shield)}</b> de ses PV`); if (L.ult) A.push(`gagne <b>${L.ult} %</b> de jauge d'ultime`); if (L.morale) A.push("reprend courage");
  const J = a => a.length > 1 ? a.slice(0, -1).join(", ") + " et " + a[a.length - 1] : a[0]; return (G.length ? "Le gardien " + J(G) + ". " : "") + (A.length ? "La compagnie " + J(A) + "." : "");
}
// succès : se servir des antres
if (typeof ACHIEVEMENTS !== "undefined") ACHIEVEMENTS.push(
  { id: "lair1", n: "Maître des lieux", d: "Se servir 5 fois du cœur d'un antre.", k: "lairs", v: 5, shards: 2 },
  { id: "lair2", n: "Rien ne se perd", d: "Se servir 40 fois du cœur d'un antre.", k: "lairs", v: 40, shards: 5 });
