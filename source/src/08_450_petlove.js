/* L'attachement des compagnons (30 déc.) : il grandit quand on part avec eux et quand on les caresse au Bastion (une fois par jour, sans rien perdre si on oublie).
   S.petAff[id] = points ; S.petNick[id] = nom donné par le joueur ; S.petPat = { d jour, id : 1 } caresses du jour. Interface : 37_930_court_ui.js et 37_770_petsheet_ui.js. */
const PET_AFF = [[0, "Méfiant", "Il vous observe de loin."], [4, "Curieux", "+3 % de puissance", .03], [12, "Fidèle", "Il rapporte une trouvaille chaque jour, quand vous le caressez", .03], [28, "Attaché", "+6 % de puissance", .06], [55, "Dévoué", "Ses trouvailles doublent", .06], [100, "Inséparable", "+10 % de puissance", .1]];
const petAff = id => ((S && S.petAff) || {})[id] || 0;
const petAffLvl = id => { const n = petAff(id); let l = 0; while (l < PET_AFF.length - 1 && n >= PET_AFF[l + 1][0]) l++; return l; };
const petAffMul = id => 1 + (PET_AFF[petAffLvl(id)][3] || 0);
{ const pn = petName; petName = function (id) { const k = S && S.petNick && S.petNick[id]; return k || pn(id); }; }
{ const pm = petMul; petMul = function (id) { const m = pm(id), k = petAffMul(id); if (k > 1) { m.dmg *= k; m.sup *= k; } return m; }; }
function petAffAdd(id, n) { if (!S || !PETS[id]) return 0; const l0 = petAffLvl(id); S.petAff = S.petAff || {}; S.petAff[id] = petAff(id) + n; return petAffLvl(id) > l0 ? petAffLvl(id) : 0; }
// une caresse : { first première du jour, up palier atteint, gift { gold, shards } }
function petPat(id) { if (!S || !S.pets || !S.pets.owned.includes(id)) return null; const d = dayKey(); if (!S.petPat || S.petPat.d !== d) S.petPat = { d }; const first = !S.petPat[id], r = { first }; if (!first) return r; S.petPat[id] = 1; r.up = petAffAdd(id, 1);
  const l = petAffLvl(id); if (l >= 2) { const m = l >= 4 ? 2 : 1, top = Math.max(1, ...S.heroes.map(h => h.lvl)); r.gift = { gold: Math.round((40 + top * 22) * m / 10) * 10, shards: chance(.35) ? m : 0 }; S.gold += r.gift.gold; S.shards = (S.shards || 0) + r.gift.shards; } return r; }
// chaque expédition côte à côte compte ; un gardien vaincu compte double
{ const er = endRun; endRun = function (outcome) { const run = S && S.run, id = run && run.pet, sp = run && (run.duel || run.special), res = er.apply(this, arguments);
    try { if (id && !sp && S.pets && S.pets.owned.includes(id)) { const n = outcome === "victory" ? 2 : 1, up = petAffAdd(id, n); if (up && res) res.petAff = { id, l: up }; } } catch (e) { } return res; }; }
