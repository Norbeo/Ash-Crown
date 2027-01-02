// Dégâts sur la durée : aucun saignement, poison ou brûlure ne doit dépasser ce que son lanceur peut infliger (un ancien défaut comptait les dégâts du héros deux fois).  node test/dots.js
const fs = require("fs"), path = require("path"), vm = require("vm"), R = path.join(__dirname, "..");
globalThis.HASWIN = false; globalThis.SAVE = fs.readFileSync(path.join(__dirname, "saves/carriere_fin.json"), "utf8");
vm.runInThisContext(fs.readdirSync(R + "/src").filter(f => /^0.*\.js$/.test(f)).sort().map(f => fs.readFileSync(R + "/src/" + f, "utf8")).join("\n;\n") + `
;globalThis.T = () => { const raw = JSON.parse(SAVE); S = raw.S || raw; S = migrate(S) || S; const bad = {}; let n = 0; const H0 = S.heroes.slice(), CL = Object.keys(CLASSES);
  for (let g = 0; g < 90; g++) { S.run = null; S.heroes = H0.concat([0, 1, 2, 3].map(i => makeHero(CL[(g + i * 4) % CL.length], { lvl: 40 }))); const P = S.heroes.slice(-4).map(h => h.id);
    startRun("trone", P, S.pet, {}); const nd = availableNodes(S.run)[0]; nd.type = "combat"; delete nd.terrain; delete nd.enc; S.run.pos = { c: nd.c, i: nd.i }; const B = battleFor(S.run, nd, genEncounter(S.run, nd)); if (g % 2) for (const u of B.heroes) { u.hooks.critBleed = .6; u.hooks.dodgeBleed = 1; }
    const top = Math.max(...B.heroes.map(h => h.dmgHi)), topE = Math.max(1, ...B.enemies.map(h => h.dmgHi)); let k = 0; while (!B.over && k++ < 25) { startRound(B); let u; while (!B.over && (u = nextActor(B))) { beginTurn(B, u); checkEnd(B); if (B.over) break; if (!alive(u)) continue; if (u.skip) { endTurn(B, u); continue; } const a = u.side === "e" ? null : heroAuto(B, u, "bal"); if (!a) enemyTurn(B, u); else if (a.move) swapHero(B, u, a.move); else act(B, u, a.sk, a.tgt);
        for (const x of [...B.heroes, ...B.enemies]) for (const s of x.st) if (DOTS.includes(s.k)) { n++; const m = x.side === "e" ? top : topE; if (s.v > m * 6) bad[u.cls || u.key] = s.k + " " + Math.round(s.v) + " (coup " + Math.round(m) + ")"; } endTurn(B, u); }
      if (B.over) break; petAct(B, []); checkEnd(B); } }
  return [n, bad]; };`, { filename: "src.js" });
const [n, bad] = T(); const L = Object.entries(bad); console.log(L.length ? "Dégâts sur la durée DÉMESURÉS : " + L.map(a => a.join(" : ")).join(" · ") : `Dégâts sur la durée : ${n} altérations relevées, aucune démesurée`); process.exit(L.length ? 1 : 0);
