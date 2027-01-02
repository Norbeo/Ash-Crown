// Cumul des bonus passifs en fin de partie : compte « maxé » fictif, détail par source.
//   node test/stack.js            → trois profils (milieu, fin, extrême) pour un héros de dégâts
const fs = require("fs"), path = require("path");
const SRC = fs.readdirSync(path.join(__dirname, "../src")).filter(f => /^0[0-8].*\.js$/.test(f)).sort();
const code = SRC.map(f => fs.readFileSync(path.join(__dirname, "../src/" + f), "utf8")).join("\n");
new Function(code + `
RNG = mkRng(7);
const PROFILES = [
  { n: "Milieu (cycle 2)", cycle: 2, lvl: 45, asc: 1, reborn: 0, stars: 3, col: 6, tr: 40, pets: 20, vig: 5, bld: 6, mast: 0, lp: 0 },
  { n: "Fin (cycle 6)", cycle: 6, lvl: 80, asc: 3, reborn: 1, stars: 8, col: 14, tr: 70, pets: 45, vig: 15, bld: 9, mast: 1, lp: 1 },
  { n: "Extrême (cycle 12)", cycle: 12, lvl: 100, asc: 6, reborn: 4, stars: 10, col: 24, tr: 121, pets: 63, vig: 30, bld: 10, mast: 1, lp: 1 },
];
const LBL = ["Gemmes", "Prestige (cycles)", "Maîtrise", "Arbre du Bastion", "Spécialisation", "Codex des bibelots", "Éternels", "Renaissance", "Collection de compagnons", "Cartes de héros", "Constellations", "Âme éternelle", "Collections", "Bâtiments max", "Familier légendaire", "Cicatrices"];
for (const P of PROFILES) {
  S = newState(); S.cycle = P.cycle; S.btree = { vigueur: P.vig }; for (const k in S.bld) S.bld[k] = P.bld;
  S.classWins = { berserker: P.mast ? 999 : 0 };
  if (typeof AD === "function") { AD().stars = { dmg: P.stars, hp: P.stars, crit: P.stars }; }
  if (typeof M5 === "function") { const A = M5(); A.col = { a: [], b: [], c: [], d: [], e: [], f: [] }; let n = P.col; for (const k in A.col) while (n > 0 && A.col[k].length < 4) { A.col[k].push(1); n--; } }
  S.seen = S.seen || {}; S.seen.tr = {}; Object.keys(TRINKETS).slice(0, P.tr).forEach(k => S.seen.tr[k] = 1);
  S.pets.owned = Object.keys(PETS).slice(0, P.pets);
  if (P.pets) { const pe = petEvolved; petEvolved = () => true; }
  if (P.lp) S.run = { pet: Object.keys(LEGEND_PET_DEF)[0] };
  const h = makeHero("berserker"); h.lvl = P.lvl; h.asc = P.asc; h.reborn = P.reborn;
  const rows = [];
  PAS_HOOKS.forEach((f, i) => { let d = 0, hp = 0; for (const p of f(h) || []) if (p.k === "stat") { if (p.s === "dmg") d += p.v; if (p.s === "hp") hp += p.v; } if (d || hp) rows.push([LBL[i] || "hook " + i, d, hp]); });
  const a = ascPassives(h); rows.push(["Ascension", a.filter(p => p.s === "dmg").reduce((x, p) => x + p.v, 0), a.filter(p => p.s === "hp").reduce((x, p) => x + p.v, 0)]);
  const sum = rows.reduce((x, r) => [x[0] + r[1], x[1] + r[2]], [0, 0]);
  const st = heroStats(h), raw = Object.assign({}, h, { gear: {} });
  console.log("\\n== " + P.n + " · héros niv " + P.lvl);
  for (const r of rows) console.log("  " + r[0].padEnd(26) + ("+" + Math.round(r[1] * 100) + " %").padStart(8) + " dégâts" + ("+" + Math.round(r[2] * 100) + " %").padStart(8) + " PV");
  console.log("  " + "TOTAL des bonus de compte".padEnd(26) + ("+" + Math.round(sum[0] * 100) + " %").padStart(8) + " dégâts" + ("+" + Math.round(sum[1] * 100) + " %").padStart(8) + " PV");
  console.log("  PV " + st.hp + " · dégâts " + st.dmgLo + "–" + st.dmgHi + " (sans équipement)");
}
`)();
