/* ═══════════ Rythme des combats (25 déc., v0.295) ═══════════
   Mesuré avec test/deep.js : dès le chapitre V, un gardien avait bien trop de PV (jusqu'à 100 fois trop aux chapitres XV–XX) ; les coups ne se voyaient plus sur sa barre,
   et le combat durait 25 à 31 tours, jusqu'à ce que l'« effondrement » du tour 22 l'achève. Combats ordinaires : 7 à 17 tours sans danger.
   Ces tables ramènent chaque combat à une durée où les coups comptent : 4 à 5 tours pour un combat, 7 à 9 pour une élite, 13 à 16 pour un gardien, au niveau conseillé
   avec talents placés et compétences au rang V. Un coup de gardien vaut au plus ≈ 70 % des PV d'un héros moyen, un coup ordinaire ≈ 35 %.
   v0.300 : chapitres II à XI un peu relevés, le butin étant désormais porté tout de suite. v0.315 : gardiens IV à XIII un peu adoucis, les hautes qualités tombant plus tard (08_400).
   v0.332 : le saignement des critiques, l'embrasement et la contagion comptaient les dégâts du héros deux fois (saignements de 2 700 PV au chapitre V) ; corrigé, et PV baissés d'autant.
   Réglage : test/pace.js (photographies de compagnies à chaque chapitre, recherche des deux facteurs). */
const PACE = { // [part des PV, part des dégâts] : I, II, III…
  foe: [[1, 1], [.94, 1.1], [.9568, 1.18], [.86, 1.22], [.6552, 1.15], [.4788, 1.15], [.442, 1.3], [.42, 1.2], [.3024, 1.3], [.442, 1.35], [.17, 1.3], [.1494, 1.35], [.144, 1.25], [.1148, 1.2], [.0902, 1.05], [.082, .95], [.06724, .86], [.05904, .9], [.05248, .88], [.04592, .86]],
  elite: [[.94, 1], [.92, 1.1], [.8925, 1.12], [.8715, 1.2], [.798, 1.15], [.5772, 1.15], [.5328, 1.2], [.342, 1.2], [.3192, 1.3], [.3192, 1.35], [.2052, 1.3], [.1463, 1.3], [.1332, 1.25], [.1013, 1.2], [.075, 1.1], [.0645, 1.05], [.06, .95], [.054, .92], [.0465, .9], [.042, .88]],
  boss: [[.88, 1], [.924, 1.1], [.7052, 1.17], [.5159, 1.13], [.3528, 1.17], [.203, 1.21], [.0945, 1.26], [.0651, 1.33], [.05254, 1.25], [.03888, 1.22], [.02262, 1.12], [.01911, 1.07], [.01776, 1], [.0135, 1], [.009855, .85], [.009125, .76], [.007081, .74], [.005548, .68], [.004526, .64], [.003431, .51]] };
const PACE_CY = { // nouveaux cycles (réglé au cycle 1, puis PV et dégâts suivent paceCyc)
  foe: [[.41, 2.2], [.2068, 1.7], [.1472, 1.5], [.1204, 1.3], [.0756, 1.1], [.063, 1.05], [.085, .95], [.06888, 1.05], [.0462, .98], [.05695, .92], [.05312, .76], [.03445, .83], [.032, .79], [.0328, .7], [.02706, .6], [.02583, .57], [.0246, .56], [.02624, .47], [.0246, .45], [.02296, .44]],
  elite: [[.3948, 2.2], [.2208, 1.8], [.153, 1.5], [.1162, 1.2], [.114, 1.4], [.0666, 1.1], [.0814, .95], [.0684, 1.05], [.05472, .98], [.04256, .96], [.05244, .92], [.04197, .79], [.04033, .77], [.04088, .76], [.0315, .65], [.03, .61], [.03075, .53], [.02925, .52], [.0315, .49], [.02475, .44]],
  boss: [[.132, 2.2], [.1056, 1.9], [.082, 1.8], [.0462, 1.5], [.02736, 1.4], [.0196, 1.1], [.01295, .9], [.01085, .9], [.008875, .7], [.005616, .65], [.00741, .72], [.00624, .73], [.005772, .69], [.005694, .55], [.004453, .52], [.003796, .51], [.003431, .5], [.003869, .36], [.003431, .35], [.002555, .35]] };
const paceCyc = c => [.65 + .35 * Math.exp(-.8 * (c - 1)), .6 + .4 * Math.exp(-.45 * (c - 1))];
{ const E = typeof process !== "undefined" && process.env && process.env.PACE; if (E) Object.assign(PACE, JSON.parse(E)); } // essais sous node
function paceOf(run, e) { if (!run) return null; if (run.region === "abime") return paceAb(run, e); const c = typeof cycleN === "function" ? cycleN() : 0, T = (c ? PACE_CY : PACE)[e.boss ? "boss" : e.elite ? "elite" : "foe"], i = Math.max(0, REGIONS.findIndex(r => r.id === run.region)), P = T[Math.min(i, T.length - 1)]; if (!c) return P; const K = paceCyc(c); return [P[0] * K[0], P[1] * K[1] * (e.boss ? .92 : 1)]; }
/* Abîme : c'était l'inverse, chaque salle tombait en un ou deux tours et un coup ennemi ôtait 3 à 7 % des PV. La force suit maintenant le niveau de l'étage
   (30 + 1,2 par profondeur, + 20 par cycle) : au niveau conseillé, 3 à 4 tours par combat et une dizaine pour un gardien ; au-delà, chaque étage compte. */
const PACE_AB = { l: [30, 35, 40, 45, 50, 60, 70, 80, 95, 120, 140], // niveau de l'étage, puis [part des PV, part des dégâts]
  foe: [[3.88, 4.6], [3.42, 5.7], [3.44, 7.1], [3.8, 8.8], [4.29, 11.8], [5.41, 13], [5.74, 13.2], [5.91, 12.8], [6.73, 12.6], [7.05, 13.4], [8.61, 16]],
  elite: [[5.7, 5.5], [4.93, 6.6], [4.69, 8.2], [4.85, 10.2], [5.28, 13.6], [7.99, 15.2], [8.14, 15.4], [8.14, 14.8], [8.88, 14.6], [10.2, 15.6], [12.2, 19]],
  boss: [[1.86, 5.1], [1.43, 5.9], [1.29, 7.8], [1.26, 9.4], [1.4, 12.6], [2.02, 14.2], [2.16, 14.4], [2.02, 14], [2.08, 13.4], [2.8, 14.8], [2.8, 18]], soft: [.75, .62] };
function paceAb(run, e) { if (PACE.ab) return PACE.ab; const L = PACE_AB.l, T = PACE_AB[e.boss ? "boss" : e.elite ? "elite" : "foe"], v = runLevel(run, null), i = Math.max(0, Math.min(L.length - 2, L.findIndex(x => x > v) < 0 ? L.length - 2 : L.findIndex(x => x > v) - 1)), k = Math.max(0, Math.min(1.5, (v - L[i]) / (L[i + 1] - L[i]))); return [0, 1].map(j => (T[i][j] + (T[i + 1][j] - T[i][j]) * k) * PACE_AB.soft[j]); }
{ const bf = battleFor; battleFor = function (run) { const B = bf.apply(this, arguments); if (!B || !run) return B;
    for (const e of B.enemies) { const P = paceOf(run, e); if (!P) continue; e.hpMax = Math.max(1, Math.round(e.hpMax * P[0])); e.hp = Math.max(1, Math.round(e.hp * P[0])); e.dmgLo = Math.max(1, Math.round(e.dmgLo * P[1])); e.dmgHi = Math.max(1, Math.round(e.dmgHi * P[1])); }
    return B; }; }
