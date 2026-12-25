/* ═══════════ Rythme des combats (25 déc., v0.295) ═══════════
   Mesuré avec test/deep.js : dès le chapitre V, un gardien avait bien trop de PV (jusqu'à 100 fois trop aux chapitres XV–XX) ; les coups ne se voyaient plus sur sa barre,
   et le combat durait 25 à 31 tours, jusqu'à ce que l'« effondrement » du tour 22 l'achève. Combats ordinaires : 7 à 17 tours sans danger.
   Ces tables ramènent chaque combat à une durée où les coups comptent : 4 à 5 tours pour un combat, 7 à 9 pour une élite, 13 à 16 pour un gardien, au niveau conseillé
   avec talents placés et compétences au rang V. Un coup de gardien vaut au plus ≈ 70 % des PV d'un héros moyen, un coup ordinaire ≈ 35 %.
   v0.300 : chapitres II à XI un peu relevés, le butin étant désormais porté tout de suite.
   Réglage : test/pace.js (photographies de compagnies à chaque chapitre, recherche des deux facteurs). */
const PACE = { // [part des PV, part des dégâts] : I, II, III…
  foe: [[1, 1], [1, 1.1], [1.04, 1.18], [1, 1.22], [.78, 1.15], [.57, 1.15], [.52, 1.3], [.5, 1.2], [.36, 1.3], [.52, 1.35], [.2, 1.3], [.18, 1.35], [.18, 1.25], [.14, 1.2], [.11, 1.05], [.1, .95], [.082, .86], [.072, .9], [.064, .88], [.056, .86]],
  elite: [[1, 1], [1, 1.1], [1.05, 1.12], [1.05, 1.2], [1.05, 1.15], [.78, 1.15], [.72, 1.2], [.45, 1.2], [.42, 1.3], [.42, 1.35], [.27, 1.3], [.19, 1.3], [.18, 1.25], [.135, 1.2], [.1, 1.1], [.086, 1.05], [.08, .95], [.072, .92], [.062, .9], [.056, .88]],
  boss: [[1, 1], [1.05, 1.1], [.86, 1.17], [.67, 1.17], [.49, 1.24], [.29, 1.28], [.135, 1.33], [.093, 1.4], [.074, 1.36], [.054, 1.36], [.029, 1.25], [.0245, 1.15], [.024, 1.05], [.0185, 1], [.0135, .85], [.0125, .76], [.0097, .74], [.0076, .68], [.0062, .64], [.0047, .51]] };
const PACE_CY = { // nouveaux cycles (réglé au cycle 1, puis PV et dégâts suivent paceCyc)
  foe: [[.41, 2.2], [.22, 1.7], [.16, 1.5], [.14, 1.3], [.09, 1.1], [.075, 1.05], [.1, .95], [.082, 1.05], [.055, .98], [.067, .92], [.0625, .76], [.0415, .83], [.04, .79], [.04, .7], [.033, .6], [.0315, .57], [.03, .56], [.032, .47], [.03, .45], [.028, .44]],
  elite: [[.42, 2.2], [.24, 1.8], [.18, 1.5], [.14, 1.2], [.15, 1.4], [.09, 1.1], [.11, .95], [.09, 1.05], [.072, .98], [.056, .96], [.069, .92], [.0545, .79], [.0545, .77], [.0545, .76], [.042, .65], [.04, .61], [.041, .53], [.039, .52], [.042, .49], [.033, .44]],
  boss: [[.15, 2.2], [.12, 1.9], [.1, 1.8], [.06, 1.5], [.038, 1.4], [.028, 1.1], [.0185, .9], [.0155, .9], [.0125, .7], [.0078, .65], [.0095, .72], [.008, .73], [.0078, .69], [.0078, .55], [.0061, .52], [.0052, .51], [.0047, .5], [.0053, .36], [.0047, .35], [.0035, .35]] };
const paceCyc = c => [.65 + .35 * Math.exp(-.8 * (c - 1)), .6 + .4 * Math.exp(-.45 * (c - 1))];
{ const E = typeof process !== "undefined" && process.env && process.env.PACE; if (E) Object.assign(PACE, JSON.parse(E)); } // essais sous node
function paceOf(run, e) { if (!run) return null; if (run.region === "abime") return paceAb(run, e); const c = typeof cycleN === "function" ? cycleN() : 0, T = (c ? PACE_CY : PACE)[e.boss ? "boss" : e.elite ? "elite" : "foe"], i = Math.max(0, REGIONS.findIndex(r => r.id === run.region)), P = T[Math.min(i, T.length - 1)]; if (!c) return P; const K = paceCyc(c); return [P[0] * K[0], P[1] * K[1] * (e.boss ? .92 : 1)]; }
/* Abîme : c'était l'inverse, chaque salle tombait en un ou deux tours et un coup ennemi ôtait 3 à 7 % des PV. La force suit maintenant le niveau de l'étage
   (30 + 1,2 par profondeur, + 20 par cycle) : au niveau conseillé, 3 à 4 tours par combat et une dizaine pour un gardien ; au-delà, chaque étage compte. */
const PACE_AB = { l: [30, 35, 40, 45, 50, 60, 70, 80, 95, 120, 140], // niveau de l'étage, puis [part des PV, part des dégâts]
  foe: [[4, 4.6], [3.8, 5.7], [4.2, 7.1], [5, 8.8], [5.8, 11.8], [6.6, 13], [7, 13.2], [7.2, 12.8], [8.2, 12.6], [8.6, 13.4], [10.5, 16]],
  elite: [[6, 5.5], [5.8, 6.6], [6.7, 8.2], [7.7, 10.2], [8.8, 13.6], [10.8, 15.2], [11, 15.4], [11, 14.8], [12, 14.6], [13.8, 15.6], [16.5, 19]],
  boss: [[2, 5.1], [1.7, 5.9], [1.9, 7.8], [2.1, 9.4], [2.5, 12.6], [2.8, 14.2], [3, 14.4], [2.8, 14], [2.9, 13.4], [3.9, 14.8], [3.9, 18]], soft: [.75, .62] };
function paceAb(run, e) { if (PACE.ab) return PACE.ab; const L = PACE_AB.l, T = PACE_AB[e.boss ? "boss" : e.elite ? "elite" : "foe"], v = runLevel(run, null), i = Math.max(0, Math.min(L.length - 2, L.findIndex(x => x > v) < 0 ? L.length - 2 : L.findIndex(x => x > v) - 1)), k = Math.max(0, Math.min(1.5, (v - L[i]) / (L[i + 1] - L[i]))); return [0, 1].map(j => (T[i][j] + (T[i + 1][j] - T[i][j]) * k) * PACE_AB.soft[j]); }
{ const bf = battleFor; battleFor = function (run) { const B = bf.apply(this, arguments); if (!B || !run) return B;
    for (const e of B.enemies) { const P = paceOf(run, e); if (!P) continue; e.hpMax = Math.max(1, Math.round(e.hpMax * P[0])); e.hp = Math.max(1, Math.round(e.hp * P[0])); e.dmgLo = Math.max(1, Math.round(e.dmgLo * P[1])); e.dmgHi = Math.max(1, Math.round(e.dmgHi * P[1])); }
    return B; }; }
