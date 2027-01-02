/* Échelle des qualités : le butin s'enrichit avec l'aventure. Avant, une expédition sur dix du premier chapitre donnait déjà du Divin (la chance des élites
   multipliait les hautes qualités par 30 à 100) : il ne restait plus rien à espérer. Au-dessus du palier courant, une trouvaille reste possible mais redevient un événement. */
const QUAL_STEPS = [[0, 4], [15, 5], [35, 6], [60, 7]]; // niveau conseillé du lieu → plus haute qualité courante : Légendaire, Mythique (chapitre IV), Divin (VIII), Céleste (XIII)
const QUAL_OVER = .2; // part gardée au-dessus de ce palier
function qualCap(l) { let c = 4; for (const [a, q] of QUAL_STEPS) if (l >= a) c = q; return c; }
function qualLevel() { // niveau du lieu où l'on se trouve, sinon du chapitre le plus avancé
  if (typeof S === "undefined" || !S) return 0; if (typeof cycleN === "function" && cycleN() > 0) return 999;
  const r = S.run; if (r) return r.region === "abime" ? runLevel(r, null) : recLevel(r.region, r.threat);
  let l = 0; for (const R of REGIONS) if (R.id !== "abime" && regionUnlocked(R.id)) l = Math.max(l, recLevel(R.id, 0)); return l; }
{ const rr = rollRarity; rollRarity = function (luck = 0, floor = 0) { const q = rr(luck, floor); if (q > 7) return q; const c = Math.max(qualCap(qualLevel()), floor); // Primordial et Éternel ont leur propre chance (08_160)
    if (q <= c || rnd() < Math.pow(QUAL_OVER, q - c)) return q; return Math.min(c, rr(luck * .4, floor)); }; }
// qualité que le chapitre suivant fait entrer dans le butin courant (annoncée à la Porte et sur la carte de fin de chapitre)
function qualNext(i) { if (typeof cycleN === "function" && cycleN() > 0) return null; const a = REGIONS[i], b = REGIONS[i + 1]; if (!a || !b || a.id === "abime" || b.id === "abime") return null; const q = qualCap(recLevel(b.id, 0)); return q > qualCap(recLevel(a.id, 0)) ? RARITY[q] : null; }
