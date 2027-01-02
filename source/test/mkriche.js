// node test/mkriche.js : fabrique saves/carriere_riche.json à partir de carriere_fin, avec tout ce qu'une vieille partie peut contenir
// (souvenirs de chaque sorte, craquages, blessés, tombes, némésis, liens, quêtes, chasse à la panoplie, présents…) : les écrans rarement vus s'y montrent
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "../src/"), F = fs.readdirSync(D).filter(f => /^0[0-8].*\.js$/.test(f)).sort();
const out = new Function("RAW", F.map(f => fs.readFileSync(D + f, "utf8")).join("\n") + `; RNG = mkRng(11); S = migrate(RAW.S || RAW); S.run = null; const H = S.heroes, now = Date.now(), REG = REGIONS.map(r => r.id);
  while (H.length < 14) { const c = CLASS_IDS[H.length % CLASS_IDS.length], h = makeHero(c, { lvl: 12 + H.length }); H.push(h); }
  const T = ["boss", "elite", "save", "alone", "edge", "hit", "virt", "crack"], AF = Object.keys(AFFLICTIONS), bad = AF.filter(a => AFFLICTIONS[a].bad), good = AF.filter(a => !AFFLICTIONS[a].bad);
  H.forEach((h, i) => { const o = H[(i + 1) % H.length]; for (let j = 0; j < 3; j++) { const t = T[(i + j * 3) % T.length];
      memoAdd(h, Object.assign({ t, r: REG[(i + j) % REG.length] }, t === "boss" ? { k: "docteur_peste", e: "Le Docteur Peste" } : t === "elite" ? { k: "boucher", e: "Le Boucher" } : t === "save" ? { o: o.id, on: o.name.split(" ")[0] } : t === "alone" ? { e: "La Mère des Ronces" } : t === "edge" ? { n: 3, e: "Le Boucher" } : t === "hit" ? { v: 1234, e: "Le Boucher" } : t === "virt" ? { a: good[0] } : { a: bad[i % bad.length], c: 2 })); }
    h.stress = (i * 23) % 100; h.hi = i % 2 ? h.hi : undefined; });
  H[0].stress = 100; H[0].affl = bad[0]; H[4].stress = 80; H[4].affl = bad[1]; H[1].affl = good[0]; H[1].stress = 0; H[2].injured = now + 6e6; H[5].injured = now + 3e6;
  const A = H.pop(); A.dead = 1; A.stress = 0; engrave(A, "Tombé dans « La Forêt des Pendus »", { region: "foret", threat: 1 }); H.splice(H.indexOf(A) >= 0 ? H.indexOf(A) : H.length, 0);
  S.nemesis = { key: "loup", n: "Loup le Dévoreur", victim: A.name, region: "foret", lvl: 20, gold: 500 };
  for (let i = 0; i < 6; i++) for (let j = 0; j < 9 + i * 2; j++) { const r = bondCamp({ L: [[H[i].id, ""], [H[i + 1].id, ""]] }); }
  const pets = S.pets.owned; S.petHurt = { [pets[1] || pets[0]]: 2 }; if (typeof SETS !== "undefined") S.setHunt = { k: Object.keys(SETS)[0], n: 1 };
  for (const h of H.slice(0, 5)) { h.quest = questFor(h); if (h.quest) h.quest.p = Math.floor((h.quest.goal || 1) / 2); }
  S.stats.runs = Math.max(S.stats.runs || 0, 60); S.tomes = 5; S.petTomes = 3; for (const k of Object.keys(GEMS)) gemAdd(k, 2, 3); S.savedAt = now; S.lastSeen = now; return S;`)(JSON.parse(fs.readFileSync(path.join(__dirname, "saves/carriere_fin.json"), "utf8")));
fs.writeFileSync(path.join(__dirname, "saves/carriere_riche.json"), JSON.stringify(out)); console.log("carriere_riche :", out.heroes.length, "héros,", out.graves.length, "tombe(s),", Object.keys(out.bonds || {}).length, "liens,", JSON.stringify(out).length, "octets");
// la même en deuxième puis troisième cycle, tous les chapitres vaincus une fois
const cyc = new Function("RAW", F.map(f => fs.readFileSync(D + f, "utf8")).join("\n") + `; RNG = mkRng(12); S = migrate(RAW); S.run = null; for (let n = 0; n < 2; n++) { for (const r of REGIONS) S.prog[r.id] = Object.assign(S.prog[r.id] || {}, { clears: 2, threat: 1 }); for (const k in MONSTERS) if (MONSTERS[k].boss) S.beaten[k] = (S.beaten[k] || 0) + 1; startNewCycle(); } for (const r of REGIONS.slice(0, 4)) S.prog[r.id] = Object.assign(S.prog[r.id] || {}, { clears: 1 }); S.savedAt = S.lastSeen = Date.now(); return S;`)(JSON.parse(JSON.stringify(out)));
fs.writeFileSync(path.join(__dirname, "saves/carriere_cycle.json"), JSON.stringify(cyc)); console.log("carriere_cycle :", JSON.stringify(cyc.cycle), cyc.heroes.length, "héros");
