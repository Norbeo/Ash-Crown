/* ═══════════ Le grand coup des élites (31 déc., v0.350) ═══════════
   Aux tours 2, 6, 10…, une élite se ramasse : elle jouera en dernier et frappera bien plus fort. Un anneau autour de son intention se remplit
   à chaque blessure ; plein avant son tour, l'élan se brise : elle perd son tour et baisse sa garde. Une seule question, visible, à chaque fois : on tape dessus, ou on encaisse ?
   Les gardiens ont leur rituel (08_280) et leur antre (08_490) ; ceci est pour les élites, dès la deuxième expédition. */
const BLOW = { at: 2, every: 4, need: .15, m: 1.9, all: 1.5, vuln: .15 };
function blowOn(B) {
  if (typeof process !== "undefined" && process.env && process.env.BLOWOFF) return false;
  if (typeof S === "undefined" || !S || !S.run || S.run.duel || S.run.raid || (S.stats.runs || 0) < 2) return false;
  return !B.enemies.some(e => e.boss && alive(e));
}
{ const pi = planIntents; planIntents = function (B) { const r = pi.apply(this, arguments); B.blow = null;
    try { if (B.round < BLOW.at || (B.round - BLOW.at) % BLOW.every || !blowOn(B)) return r;
      const E = B.enemies.filter(x => alive(x) && x.elite && !hasSt(x, "stun")), e = E[(B.blowN || 0) % (E.length || 1)]; if (!e) return r; // nid d'élites : chacune son tour
      const L = e.skills.filter(s => s.m > 0 && ["e", "ae"].includes(s.t || "e") && !s.summon && validTargets(B, e, s).length); if (!L.length) return r;
      const s0 = L.sort((a, b) => b.m * (b.t === "ae" ? 1.6 : 1) - a.m * (a.t === "ae" ? 1.6 : 1))[0], sk = Object.assign({}, s0, { id: "blow", blow: 1, m: Math.round(s0.m * (s0.t === "ae" ? BLOW.all : BLOW.m) * 100) / 100, cd: 0 });
      let tgt = null; if ((sk.t || "e") === "e") { const vt = validTargets(B, e, sk), pv = vt.filter(h => hasSt(h, "prov")); tgt = pv[0] || RNG.weighted(vt, h => 1 + (1 - h.hp / h.hpMax) * .6); }
      e.intent = { sk, tgt: tgt && tgt.uid }; B.blow = { u: e.uid, need: Math.max(1, Math.round(Math.min(e.hpMax * BLOW.need, e.hp * .7))), dealt: 0, n: (B.blowN = (B.blowN || 0) + 1) };
      const i = B.order.indexOf(e.uid); if (i >= 0) { B.order.splice(i, 1); B.order.push(e.uid); } // la compagnie joue avant elle
    } catch (err) { }
    return r; }; }
{ const ad = applyDamage; applyDamage = function (B, src, x, d, ev) { const r = ad.apply(this, arguments);
    try { const W = B && B.blow; if (W && x && x.uid === W.u && r > 0 && !(src && src.side === "e")) { W.dealt += r;
        if (W.dealt >= W.need && alive(x)) { B.blow = null; x.intent = null; if (ev) ev.push({ k: "rit", u: x.uid, txt: "ÉLAN BRISÉ", c: "#7ad0ff" });
          addSt(B, null, x, { k: "stun", t: 1, ch: 1, sure: 1 }, ev); addSt(B, null, x, { k: "vuln", v: BLOW.vuln, t: 2, ch: 1, sure: 1 }, ev); changeMorale(B, 4, ev);
          if (typeof S !== "undefined" && S && S.stats) S.stats.blows = (S.stats.blows || 0) + 1; } } } catch (e) { }
    return r; }; }
{ const et = enemyTurn; enemyTurn = function (B, e) { const W = B && B.blow; if (W && e && W.u === e.uid) { B.blow = null; B.blowHit = (B.blowHit || 0) + 1; } return et.apply(this, arguments); }; }
// l'IA et le conseil du joueur visent l'élite qui se ramasse, si l'élan peut encore être brisé
{ const ha = heroAuto; heroAuto = function (B, u) { const a = ha.apply(this, arguments);
    try { const W = B && B.blow; if (W && a && a.sk && a.sk.m > 0 && (a.sk.t || "e") === "e") { const x = unitById(B, W.u); if (x && alive(x) && validTargets(B, u, a.sk).includes(x)) a.tgt = x; } } catch (e) { }
    return a; }; }
if (typeof ACHIEVEMENTS !== "undefined") ACHIEVEMENTS.push(
  { id: "blow1", n: "Coupé dans son élan", d: "Briser l'élan de 5 élites.", k: "blows", v: 5, shards: 2 },
  { id: "blow2", n: "Pas cette fois", d: "Briser l'élan de 50 élites.", k: "blows", v: 50, shards: 6 });
