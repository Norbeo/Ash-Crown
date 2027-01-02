/* LES LIENS GRANDISSENT (1er janv. 2027) : l'amitié ou la rivalité de deux héros a trois niveaux, selon les expéditions faites côte à côte et les soirées au coin du feu.
   S.bonds["a|b"] = { n: soirées et expéditions communes, t: "ami" | "rival" }. Effets côte à côte × BOND_K. Un lien ne redescend jamais. */
const BOND_UP = [BOND_N, 8, 16], BOND_K = [0, 1, 1.4, 1.8];
const BOND_RANK = { ami: ["Frères d'armes", "Compagnons d'acier", "Inséparables"], rival: ["Rivaux", "Rivaux jurés", "Meilleurs ennemis"] };
const bondLvl = b => !b || !b.t ? 0 : b.n >= BOND_UP[2] ? 3 : b.n >= BOND_UP[1] ? 2 : 1;
const BOND_RANK_F = { ami: ["Sœurs d'armes", "Compagnes d'acier", "Inséparables"], rival: ["Rivales", "Rivales jurées", "Meilleures ennemies"] };
const bondName = (t, l, a, b) => (a && b && CLASS_FEMALE.has(a.cls) && CLASS_FEMALE.has(b.cls) ? BOND_RANK_F : BOND_RANK)[t][Math.max(0, l - 1)];
const bondPct = (v, l) => Math.round(v * BOND_K[l]);
const bondText = (t, l) => t === "ami" ? `Côte à côte : +${bondPct(6, l)} % de protection et +${bondPct(4, l)} d'esquive chacun. Si l'un tombe, l'autre accuse le coup.` : `Côte à côte : +${bondPct(7, l)} % de critique et +${bondPct(6, l)} % de dégâts chacun, mais +6 stress par combat.`;
// { lien, niveau, part vers le suivant, reste }
function bondState(a, b) { const k = (S.bonds || {})[bondKey(a, b)], n = k ? k.n : 0, l = bondLvl(k), lo = l ? BOND_UP[l - 1] : 0, hi = BOND_UP[l]; return { k, n, l, t: k && k.t, p: hi == null ? 1 : Math.max(0, Math.min(1, (n - lo) / (hi - lo))), left: hi == null ? 0 : hi - n }; }
heroBonds = function (h) { const out = []; for (const k in S.bonds || {}) { const b = S.bonds[k]; if (!b.t) continue; const [x, y] = k.split("|"); if (x === h.id || y === h.id) { const o = heroById(x === h.id ? y : x); if (o) out.push({ h: o, t: b.t, l: bondLvl(b), n: b.n }); } } return out.sort((a, b) => b.n - a.n); };
// un pas de plus entre deux héros ; rend { a, b, t, l, nw } : nw = le lien vient de naître ou de monter
function bondStep(ia, ib, ami) { S.bonds = S.bonds || {}; const k = bondKey(ia, ib), b = S.bonds[k] || (S.bonds[k] = { n: 0 }), l0 = bondLvl(b); b.n++; if (!b.t && b.n >= BOND_N) b.t = chance(ami) ? "ami" : "rival"; const l = bondLvl(b); if (l > (S.stats.bondMax || 0)) S.stats.bondMax = l; return { a: ia, b: ib, t: b.t, l, nw: l > l0 }; }
bondsAfterRun = function (run, res) { S.bonds = S.bonds || {}; res.bonds = []; const p = run.party.filter(id => heroById(id)); for (let i = 0; i < p.length - 1; i++) { const r = bondStep(p[i], p[i + 1], .7); if (r.nw) res.bonds.push({ a: heroById(r.a).name, b: heroById(r.b).name, ia: r.a, ib: r.b, t: r.t, l: r.l }); } };
applyBonds = function (B) { if (typeof S === "undefined" || !S || !S.bonds) return;
  for (let i = 0; i < B.heroes.length - 1; i++) { const a = B.heroes[i], c = B.heroes[i + 1], b = bondOf(a.hid, c.hid); if (!b) continue; const l = bondLvl(b), m = BOND_K[l];
    for (const u of [a, c]) { u.bond = b.t; u.bondL = Math.max(u.bondL || 0, l); if (b.t === "ami") { u.prot = clamp(u.prot + .06 * m, 0, .85); u.dodge += Math.round(4 * m); } else { u.crit += Math.round(7 * m); u.bondDmg = .06 * m; } } } };
// une soirée au coin du feu rapproche ceux qui se parlent (et les oppose un peu moins souvent que la route)
function bondCamp(W) { if (!W || !W.L || W.L.length < 2) return null; const a = W.L[0][0], b = W.L.find(x => x[0] !== a); return b && heroById(a) && heroById(b[0]) ? bondStep(a, b[0], .8) : null; }
ACHIEVEMENTS.push(
  { id: "lien2", n: "Compagnons d'acier", d: "Amener deux héros au deuxième niveau d'un lien.", k: "bondMax", v: 2, gold: 1500 },
  { id: "lien3", n: "Inséparables", d: "Amener deux héros au troisième niveau d'un lien.", k: "bondMax", v: 3, gold: 4000, shards: 6 },
);
