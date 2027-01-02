// node test/elites.js : le défaut annoncé de chaque élite (ELITE_FLAW) change vraiment les dégâts, du montant écrit
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "../src/"), F = fs.readdirSync(D).filter(f => /^0[0-8].*\.js$/.test(f)).sort();
new Function(F.map(f => fs.readFileSync(D + f, "utf8")).join("\n") + `; RNG = mkRng(3); newGame("loup", {}); let bad = 0, n = 0; const ko = (c, m) => { n++; if (!c) { bad++; console.log("✗ " + m); } };
  S.heroes = ["templier", "pretresse", "arbaletriere", "pyromancien"].map(c => makeHero(c, { lvl: 20 })); for (const h of S.heroes) h.hp = null;
  for (const k in ELITE_FLAW) { const E = ELITE_FLAW[k], mk = el => { const B = newBattle(S.heroes, [{ key: k, lvl: 20 }, { key: "squelette", lvl: 20 }], {}), x = B.enemies[0]; x.elite = el; x.st = []; B.order = [B.heroes[0].uid, x.uid]; B.turn = 0; return [B, B.heroes[0], x]; };
    const near = (a, b) => Math.abs(a - b) < .012;
    if (E.aff || E.dot) for (const t of E.dot ? DOTS : [E.aff]) { const [, , a] = mk(true), [, , b] = mk(false); ko(near(affinity(a, t) / affinity(b, t), 1 + E.v), k + " : " + t + " ×" + (affinity(a, t) / affinity(b, t)).toFixed(2)); }
    else { const sk = { t: E.zone ? "ae" : "e", at: [1], m: 1 }, go = (el, on) => { const [B, u, x] = mk(el); if (E.st && on) x.st.push({ k: E.st, v: .1, t: 2 }); if (E.early && !on) B.order = [x.uid, u.uid], B.turn = 1; RNG = mkRng(5); return strikeMul(B, u, x, E.zone && !on ? Object.assign({}, sk, { t: "e" }) : sk, []); };
      const on = go(true, 1) / go(false, 1), off = go(true, 0) / go(false, 0); ko(near(on, 1 + E.v), k + " : actif ×" + on.toFixed(2)); ko(near(off, 1), k + " : inactif ×" + off.toFixed(2)); }
    ko(eliteFlawText(k).includes(Math.round(E.v * 100) + " %"), k + " : texte sans son chiffre"); }
  for (const k in MONSTERS) if (MONSTERS[k].elite && !MONSTERS[k].boss && !MONSTERS[k].hue) ko(ELITE_INFO[k], "élite sans fiche : " + k);
  console.log(bad ? bad + " défaut(s) sur " + n : "Élites : " + n + " contrôles, chaque faiblesse annoncée est vraie"); process.exitCode = bad ? 1 : 0;`)();
