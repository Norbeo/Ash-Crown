/* ═══════════════════════ Les fêtes du royaume (31 déc.) ═══════════════════════
   Huit fêtes dans l'année, et l'anniversaire de la compagnie. Pendant une fête : le ciel du Bastion change, +25 % d'or et d'expérience, et des étrennes offertes une seule fois.
   Rien n'est perdu pour qui ne vient pas : pas de compte à rebours, pas de série. S.feasts[id] = dernière année où les étrennes ont été ouvertes.
   Pour les bots (node), aucune fête : les mesures ne dépendent pas de la date. */
const FEASTS = [ // from / to = [mois, jour] ; fx = dessin du ciel (37_990_feasts_ui.js)
  { id: "an", from: [12, 31], to: [1, 2], n: "La Nuit de l'An", g: "Étrennes de l'An neuf", fx: "feux", who: "berthe", q: "Encore une année que les morts n'auront pas eue. À la nôtre !" },
  { id: "chandelles", from: [2, 1], to: [2, 3], n: "La Nuit des Chandelles", g: "Présent des Chandelles", fx: "lanternes", who: "anselme", q: "Une flamme pour chaque absent. Soufflez doucement, ils dorment." },
  { id: "renouveau", from: [3, 20], to: [3, 22], n: "Le Retour de la lumière", g: "Présent du renouveau", fx: "lanternes", who: "anselme", q: "Le jour a gagné une minute sur la nuit. C'est peu. C'est énorme." },
  { id: "sorcieres", from: [4, 30], to: [5, 2], n: "La Nuit des Sorcières", g: "Présent des Sorcières", fx: "follets", who: "osric", q: "Les bêtes ne dorment pas, cette nuit. Moi non plus. On se tient compagnie." },
  { id: "saintjean", from: [6, 21], to: [6, 24], n: "Les Feux de la Saint-Jean", g: "Présent de la Saint-Jean", fx: "feux", who: "maugrin", q: "La nuit la plus courte. Assez longue pour un bon feu et une mauvaise chanson." },
  { id: "moissons", from: [9, 20], to: [9, 23], n: "La Fête des Moissons", g: "Panier des Moissons", fx: "lanternes", who: "berthe", q: "On a semé dans la cendre, et ça a poussé. Alors ce soir, on mange." },
  { id: "morts", from: [10, 31], to: [11, 2], n: "La Nuit des Morts", g: "Offrande des Morts", fx: "ames", who: "anselme", q: "Laissez une chaise vide à table. Quelqu'un viendra peut-être s'y asseoir." },
  { id: "hiver", from: [12, 21], to: [12, 26], n: "Le Solstice d'hiver", g: "Présent du Solstice", fx: "neige", who: "cendrine", q: "J'ai poussé les creusets. Ce soir, la cour entière a chaud." },
];
const FEAST_BONUS = .25;
function feastOn(d = new Date()) { const v = (d.getMonth() + 1) * 100 + d.getDate(); return FEASTS.find(F => { const a = F.from[0] * 100 + F.from[1], b = F.to[0] * 100 + F.to[1]; return a <= b ? v >= a && v <= b : v >= a || v <= b; }) || null; }
// le Jour de la Bannière : chaque année, l'anniversaire de la compagnie (S.created), deux jours durant ; il passe devant les autres fêtes
const FEAST_AGE = ["", "Un an", "Deux ans", "Trois ans", "Quatre ans", "Cinq ans", "Six ans", "Sept ans", "Huit ans", "Neuf ans", "Dix ans"];
function feastOwn(d = new Date(), at = typeof S !== "undefined" && S && S.created) { if (!at) return null; const c = new Date(at); for (const k of [0, 1]) { const e = new Date(d.getFullYear(), d.getMonth(), d.getDate() - k), n = e.getFullYear() - c.getFullYear(); if (n < 1 || e.getMonth() !== c.getMonth() || e.getDate() !== c.getDate()) continue; const t = new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1);
    return { id: "banniere", from: [e.getMonth() + 1, e.getDate()], to: [t.getMonth() + 1, t.getDate()], n: "Le Jour de la Bannière", g: "Présent de la Bannière", fx: "feux", who: "berthe", q: `${FEAST_AGE[n] || n + " ans"} que cette bannière flotte sur la cour. J'ai connu des royaumes qui ont duré moins.` }; } return null; }
const feastNow = () => typeof document === "undefined" ? null : feastOwn() || feastOn();
const feastYear = (F, d = new Date()) => F.from[0] > F.to[0] && d.getMonth() + 1 <= F.to[0] ? d.getFullYear() - 1 : d.getFullYear(); // le 1er janvier appartient à la fête commencée le 31 décembre
const feastGift = () => { const F = feastNow(); return F && S && S.stats && S.stats.runs > 0 && (S.feasts || {})[F.id] !== feastYear(F) ? F : null; };
function feastTake() { const F = feastGift(); if (!F) return null; (S.feasts = S.feasts || {})[F.id] = feastYear(F); S.stats.feasts = (S.stats.feasts || 0) + 1; return m5Give({ gold: Math.round(150 * m5Scale()) * 10, shards: 5, gem: 2, tome: 3, rar: 4 }); }
{ const rw = rewardFor; rewardFor = function () { const R = rw.apply(this, arguments); if (R && feastNow()) { if (R.gold) R.gold = Math.round(R.gold * (1 + FEAST_BONUS)); if (R.xp) R.xp = Math.round(R.xp * (1 + FEAST_BONUS)); } return R; }; }
ACHIEVEMENTS.push({ id: "feast1", n: "Une chaise à table", d: "Fêter un jour du royaume avec votre compagnie.", k: "feasts", v: 1, shards: 1 }, { id: "feast5", n: "De toutes les fêtes", d: "Fêter cinq jours du royaume.", k: "feasts", v: 5, shards: 5 });
