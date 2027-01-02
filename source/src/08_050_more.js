/* ═══════════════════════ Extensions II : reliques maudites, vétérans, mémorial, nuit, marchand, tenues, duos, succès cachés ═══════════════════════ */
// ── Reliques maudites : puissantes, mais avec un prix ──
Object.assign(RELICS, {
  coeur_noir: { n: "Cœur noir", r: 2, cursed: 1, d: "+25 % de dégâts. Malédiction : −1 potion.", h: { dmg: .25 }, onGet: run => { run.potions = Math.max(0, run.potions - 1); } },
  lanterne_avide: { n: "Lanterne avide", r: 2, cursed: 1, d: "+30 % d'or et +10 % de critique. Malédiction : la lueur baisse deux fois plus vite.", h: { gold: .3, crit: 10, lightDrain: 1 } },
  sang_impur: { n: "Sang impur", r: 2, cursed: 1, d: "+12 % de vol de vie. Malédiction : −12 % de PV maximum.", h: { leech: .12, hp: -.12 } },
  couronne_epines: { n: "Couronne d'épines", r: 2, cursed: 1, d: "30 % des dégâts de mêlée renvoyés. Malédiction : −25 % de soins reçus.", h: { thorns: .3, heal: -.25 } },
  oeil_fou: { n: "Œil du fou", r: 2, cursed: 1, d: "+3 de vitesse et +15 % de dégâts. Malédiction : −20 de résolution au début des combats.", h: { spd: 3, dmg: .15, morale: -20 } },
  pacte_sang: { n: "Pacte de sang", r: 2, cursed: 1, d: "Les ennemis commencent affaiblis et un héros tombé se relève une fois. Malédiction : −1 potion et −8 % de protection.", h: { startWeak: 1, revive: .3, prot: -.08 }, onGet: run => { run.potions = Math.max(0, run.potions - 1); } },
});
function addRelic(run, k) { if (!k || !RELICS[k]) return; run.relics.push(k); if (RELICS[k].onGet) RELICS[k].onGet(run); }

// ── Héros vétérans : un titre après 10 expéditions, selon ce qu'il a accompli ──
const VET_TITLES = {
  boucher: { n: "le Boucher", d: "+6 % de dégâts.", pas: [{ k: "stat", s: "dmg", v: .06 }], test: h => (h.kills || 0) >= 80 },
  main_sainte: { n: "la Main sainte", d: "+12 % de soins prodigués.", pas: [{ k: "stat", s: "healPow", v: .12 }], test: h => CLASSES[h.cls].role === "soin" },
  roc: { n: "le Roc", d: "+8 % de PV et +3 % de protection.", pas: [{ k: "stat", s: "hp", v: .08 }, { k: "stat", s: "prot", v: .03 }], test: h => CLASSES[h.cls].role === "tank" },
  voix: { n: "la Voix", d: "+10 de résistance et +1 de vitesse.", pas: [{ k: "stat", s: "res", v: 10 }, { k: "stat", s: "spd", v: 1 }], test: h => CLASSES[h.cls].role === "soutien" },
  survivant: { n: "le Survivant", d: "+10 % de PV.", pas: [{ k: "stat", s: "hp", v: .1 }], test: () => true },
};
function vetCheck(h, run) {
  if (h.vet || (h.runs || 0) < 10) return null;
  const k = Object.keys(VET_TITLES).find(t => VET_TITLES[t].test(h)) || "survivant";
  const R = regionById(run.region); h.vet = k; h.vetOf = R ? R.n.replace(/^(Le |La |Les |L')/, "") : "";
  return k;
}
const vetFrom = n => { const R = REGIONS.find(r => r.n === n || r.n.replace(/^(Le|La|Les) |^L'/, "") === n); return deNom(R ? R.n : n); }; // « des Catacombes », « du Marais »
const vetTitle = h => h.vet ? `${VET_TITLES[h.vet].n}${h.vetOf ? " " + vetFrom(h.vetOf) : ""}` : "";

// ── Mémorial : épitaphe et exploits des héros morts ou partis ──
const epiFor = h => { let t = pick(EPITAPHS); if (typeof CLASS_FEMALE !== "undefined" && (CLASS_FEMALE.has ? CLASS_FEMALE.has(h.cls) : CLASS_FEMALE[h.cls])) t = t.replace(/^Il /, "Elle ").replace("l'a pris,", "l'a prise,").replace("Mort debout", "Morte debout"); return t; }; // accordée à la personne
const EPITAPHS = ["Il n'a jamais reculé.", "Il a tenu jusqu'au bout.", "La Cendre l'a pris, pas sa mémoire.", "Mort debout.", "Il riait encore en tombant.", "Que la lumière lui soit douce.", "Le Bastion se souvient.", "Il a payé pour les autres."];
function engrave(h, cause, run) {
  (S.graves = S.graves || []).push({ name: h.name, cls: h.cls, lvl: h.lvl, at: Date.now(), cause, kills: h.kills || 0, runs: h.runs || 0, title: vetTitle(h), where: run ? regionById(run.region).n : "", epi: epiFor(h), last: typeof lastWords === "function" ? lastWords(h) : "" });
}

// ── Marchand ambulant au Bastion : une boutique par jour, un objet de haute qualité garanti ──
function merchantStock() {
  const d = S.daily; if (d.merchant && d.merchant.key === d.key) return d.merchant;
  const top = Math.max(1, ...S.heroes.map(h => h.lvl)), items = [];
  const forYou = (lvl, luck, floor) => { let it; for (let k = 0; k < 24; k++) { it = lootGear(lvl, luck, S.heroes.length ? pick(S.heroes).cls : null, floor); if (!S.heroes.length || S.heroes.some(h => canEquip(h, it))) break; } return it; }; // il connaît sa clientèle : toujours portable par un de vos héros
  for (let i = 0; i < 3; i++) items.push(forYou(top + i, .1 + i * .08, Math.min(2, i + (top >= 10 ? 1 : 0)))); // un marchand de passage ne vend pas de ferraille
  const best = forYou(top + 2, .3, 4); items.push(best);
  // au moins deux articles rendent un de vos héros plus fort (hors épreuves automatiques sans interface)
  if (typeof stockBest === "function") try { let ok = items.filter(it => stockBest(it).h).length; for (const i of [3, 2, 1]) for (let k = 0; ok < 2 && k < 10 && !stockBest(items[i]).h; k++) { const it = forYou(top + (i === 3 ? 2 : i), .1 + i * .08, i === 3 ? 4 : Math.min(2, i + (top >= 10 ? 1 : 0))); if (stockBest(it).h) { items[i] = it; ok++; } } } catch (e) { }
  // 31 déc. : jamais deux fois le même article sur l'étal
  { const sig = it => [it.kind, it.cls || "", it.tier || "", it.key || "", it.evo || ""].join("|"), use = it => { try { return typeof stockBest === "function" && !!stockBest(it).h; } catch (e) { return false; } };
    for (let i = 1; i < 4; i++) for (let k = 0; k < 16 && items.some((o, j) => j < i && sig(o) === sig(items[i])); k++) { const was = use(items[i]), it = forYou(top + (i === 3 ? 2 : i), .1 + i * .08, i === 3 ? 4 : Math.min(2, i + (top >= 10 ? 1 : 0))); if (!was || use(it) || k > 11 || items.filter(use).length > 2) items[i] = it; } }
  d.merchant = { key: d.key, items: items.map(it => ({ it, cost: Math.round((90 + it.tier * 60 + it.rar * it.rar * 70) * 1.2), sold: 0 })) };
  return d.merchant;
}
function merchantBuy(i) { const M = merchantStock(), o = M.items[i]; if (!o || o.sold) return { err: "Déjà vendu." }; if (S.gold < o.cost) return { err: "Pas assez d'or." }; S.gold -= o.cost; o.sold = 1; const it = JSON.parse(JSON.stringify(o.it)); it.id = uid("i"); S.inv.push(it); return { ok: it }; } // copie : l'objet acheté n'est plus lié à l'étal du jour

// ── Tenues alternatives : une teinte d'armure, débloquée par les défis de classe ──
const OUTFITS = [{ k: "", n: "Tenue d'origine", need: 0 },
  // pal : p = principale [teinte, saturation, luminosité], a = accent, m = métal (rgb), mk = force du métal, dk = ombres [teinte, saturation, gamma]
  { k: "deuil", n: "Tenue des bois", need: 3, pal: { alt: [110, .6, 1], p: [150, .42, .9], a: [28, .5, .9], m: [150, 125, 90], mk: .5, dk: [150, 0.3, 0.88] } },
  { k: "sang", n: "Tenue écarlate", need: 10, pal: { alt: [0, 0, .34], p: [354, .68, .92], a: [40, .55, 1], m: [200, 165, 95], mk: .55, dk: [355, 0.42, 0.88] } },
  { k: "nuit", n: "Tenue de nuit", need: 18, pal: { alt: [222, .7, 1], p: [225, .55, .9], a: [270, .38, .95], m: [180, 190, 210], mk: .55, dk: [228, 0.42, 0.88] } },
  { k: "givre", n: "Tenue de givre", need: 22, pal: { alt: [195, .55, 1.25], p: [205, .36, 1.12], a: [240, .26, 1.15], m: [210, 225, 240], mk: .6, dk: [210, 0.3, 0.85] } },
  { k: "cendre", n: "Cendre et braise", need: 25, pal: { alt: [28, .07, 1], p: [18, .68, .92], a: [0, .55, .82], m: [80, 72, 68], mk: .6, dk: [10, 0.38, 0.88], glow: [235, 110, 40] } },
  { k: "peste", n: "Tenue de la peste", need: 30, pal: { alt: [285, .45, .9], p: [40, .16, 1.05], a: [285, .38, .82], m: [140, 135, 125], mk: .55, dk: [282, 0.26, 0.85] } },
  { k: "ivoire", n: "Tenue d'ivoire", need: 35, pal: { alt: [40, .1, 1.6], p: [40, .16, 1.45], a: [210, .2, 1.2], m: [220, 195, 130], mk: .6, dk: [38, 0.1, 0.72] } },
  { k: "emeraude", n: "Émeraude et or", need: 42, pal: { alt: [150, .7, 1], p: [160, .5, .88], a: [44, .62, 1.02], m: [215, 175, 85], mk: .65, dk: [162, 0.38, 0.88] } },
  { k: "maitre", n: "Pourpre royal (maître)", need: 50, pal: { alt: [280, .7, 1], p: [282, .52, .9], a: [44, .62, 1.02], m: [200, 205, 218], mk: .55, dk: [282, 0.38, 0.88] } },
  { k: "epreuve", n: "Noir et or (Épreuve)", need: 0, trial: 1, pal: { p: [0, 0, .3], a: [44, .85, 1.15], m: [92, 84, 74], mk: .8, dk: [40, 0.04, 0.88], goldHi: 1 } }];
const outfitOk = (h, k) => { if (k === "livree") return livOpen(); const O = OUTFITS.find(o => o.k === k); return O && (O.trial ? !!((S.classTrial || {})[h.cls]) : ((S.classWins || {})[h.cls] || 0) >= O.need); };

// ── Compagnons en duo : bonus quand le compagnon s'entend avec une classe du groupe ──
const PET_DUOS = {
  loup: { cls: ["berserker", "chasseur_sorcieres"], h: { dmg: .08 }, d: "+8 % de dégâts" }, corbeau: { cls: ["necromancien", "ombre"], h: { markDmg: .15 }, d: "+15 % sur les cibles marquées" },
  chouette: { cls: ["pretresse", "exorciste"], h: { heal: .12 }, d: "+12 % de soins" }, molosse: { cls: ["templier", "revenant"], h: { prot: .05 }, d: "+5 % de protection" },
  renard: { cls: ["ombre", "arbaletriere"], h: { crit: 6 }, d: "+6 % de critique" }, ours: { cls: ["gardien_runes", "hallebardier"], h: { hp: .08 }, d: "+8 % de PV" },
  cerf: { cls: ["sorciere", "medecin_peste"], h: { roundHeal: .015 }, d: "1,5 % de PV rendus par tour" }, vipere: { cls: ["medecin_peste", "sorciere"], h: { poisonT: 1 }, d: "poisons prolongés" },
  salamandre: { cls: ["pyromancien"], h: { burnT: 1 }, d: "brûlures prolongées" }, chauve_souris: { cls: ["revenant", "necromancien"], h: { leech: .05 }, d: "+5 % de vol de vie" },
  feu_follet: { cls: ["menestrel", "pretresse"], h: { morale: 10 }, d: "+10 de résolution" }, gargouille: { cls: ["templier", "gardien_runes"], h: { thorns: .1 }, d: "10 % des dégâts renvoyés" },
  belette: { cls: ["ombre", "berserker"], h: { bleedT: 1 }, d: "saignements prolongés" },
};
function petDuo(run) { const D = run && run.pet && PET_DUOS[run.pet]; if (!D) return null; const cl = run.party.map(id => { const h = heroById(id); return h && h.cls; }); return D.cls.some(c => cl.includes(c)) ? D : null; }

// ── Succès cachés ──
const HIDDEN_ACH = [
  { id: "sans_soin", n: "Sans prières", d: "Vaincre un gardien de chapitre sans soigneur dans le groupe.", gold: 400, shards: 2 },
  { id: "sans_potion", n: "Abstinence", d: "Terminer un chapitre sans boire une seule potion.", gold: 400, shards: 2 },
  { id: "solitaire", n: "Le dernier debout", d: "Vaincre un gardien avec un seul héros encore en vie.", gold: 500, shards: 3 },
  { id: "intact", n: "Sans une égratignure", d: "Vaincre un gardien sans qu'aucun héros ne tombe à l'agonie.", gold: 400, shards: 2 },
  { id: "nuit_noire", n: "Enfant de la nuit", d: "Terminer une expédition de nuit.", gold: 350, shards: 2 },
  { id: "maudit", n: "Collectionneur de malédictions", d: "Terminer une expédition avec trois reliques maudites.", gold: 500, shards: 3 },
];
function hiddenAch(id) { S.ach = S.ach || {}; if (S.ach[id]) return null; const A = HIDDEN_ACH.find(a => a.id === id); if (!A) return null; S.ach[id] = Date.now(); S.gold += A.gold || 0; S.shards += A.shards || 0; return A; }
function hiddenEndRun(run, outcome, res) {
  const got = [], party = run.party.map(heroById).filter(Boolean), roles = party.map(h => CLASSES[h.cls].role);
  if (outcome === "victory" && !run.rush) {
    if (!roles.includes("soin")) got.push(hiddenAch("sans_soin"));
    if (!run.potionsUsed && run.region !== "abime") got.push(hiddenAch("sans_potion"));
    if (party.filter(h => !run.fallen.includes(h.id)).length === 1) got.push(hiddenAch("solitaire"));
    if (!run.agonies) got.push(hiddenAch("intact"));
  }
  if (outcome !== "wipe" && run.night) got.push(hiddenAch("nuit_noire"));
  if (outcome !== "wipe" && run.relics.filter(k => RELICS[k] && RELICS[k].cursed).length >= 3) got.push(hiddenAch("maudit"));
  if (typeof legendExtraAch === "function") got.push(...legendExtraAch());
  res.hidden = got.filter(Boolean);
  // vétérans
  res.vets = party.map(h => vetCheck(h, run) ? { name: h.name, t: vetTitle(h), d: VET_TITLES[h.vet].d } : null).filter(Boolean);
}

// ── Événements de nuit (seulement en expédition de nuit) ──
EVENTS.push(
  { id: "n_lune", need: "nuit", n: "La lune rouge", t: "La lune se lève, rouge comme une plaie. Dans sa lumière, les morts dansent au loin.", ch: [{ n: "Les rejoindre un instant", fx: { gamble: [.5, { relic: 1, morale: 10 }, { hurt: .15, curse: 1 }] } }, { n: "Se cacher jusqu'à l'aube", fx: { light: -10, heal: .1 } }] },
  { id: "n_chasse", need: "nuit", n: "La chasse sauvage", t: "Des cors résonnent dans le ciel. Une meute de cavaliers spectraux passe au-dessus de vous.", ch: [{ n: "Les défier", fx: { fight: 1, loot: 1 } }, { n: "Se jeter au sol", fx: { morale: -10 } }] },
  { id: "n_lanterne", need: "nuit", n: "Le porteur de lanterne", t: "Un vieillard sans visage tend une lanterne. « Elle brûle avec ce que tu lui donnes. »", ch: [{ n: "Lui donner de l'or", fx: { cost: 100, light: 40 } }, { n: "Lui donner du sang", fx: { hurt: .1, light: 30, relic: 1 } }, { n: "Refuser", fx: {} }] },
  { id: "n_veillee", need: "nuit", n: "La veillée des pendus", t: "Des cordes pendent d'un arbre noir. Aux pieds des pendus, des offrandes encore fraîches.", ch: [{ n: "Prendre les offrandes", fx: { gold: 160, curse: 1 } }, { n: "Prier pour eux", fx: { morale: 15, xp: 40 } }] },
);
