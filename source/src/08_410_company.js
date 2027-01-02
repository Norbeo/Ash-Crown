/* ═══════════ Votre compagnie : nom, blason, souvenirs (28 déc. 2026, v0.322) ═══════════
   S.comp = { n: nom, e: emblème, s: forme, p: motif, a, b: couleurs, lead: porte-étendard, own: 1 si le joueur l'a choisi, lost: { gardien: défaites } }
   h.memo = [{ t: type, … }] : ce que le héros a vraiment vécu ; il le raconte au Bastion, avant un gardien et sur sa page. */
const BLZ_COL = { sang: ["Sang", "#a32222"], nuit: ["Nuit", "#2f4c8a"], mousse: ["Mousse", "#3f7444"], pourpre: ["Pourpre", "#74367f"], or: ["Or", "#d0a038"], cuivre: ["Cuivre", "#ab5a28"], os: ["Os", "#d8cbae"], acier: ["Acier", "#7f8c9a"], cendre: ["Cendre", "#645c54"], encre: ["Encre", "#201c25"] };
const BLZ_SHAPE = { ecu: "Écu", rondache: "Rondache", pavois: "Pavois", targe: "Targe" };
const BLZ_PAT = { plein: "Plein", parti: "Parti", coupe: "Coupé", tranche: "Tranché", ecartele: "Écartelé", pal: "Pal", fasce: "Fasce", chevron: "Chevron", croix: "Croix", sautoir: "Sautoir", raye: "Rayé", bordure: "Bordure" };
// emblème : [nom, icône peinte, noms qui vont avec, condition] — condition : rang de compagnie, ou « b:<chapitre> » (gardien vaincu), ou « abime », ou « s:<nombre> » (sceaux)
const BLZ_EMB = {
  epees: ["Épées croisées", "swords", ["des Lames", "du Serment"], 0], couronne: ["Couronne", "crown", ["de la Couronne", "du Roi mort"], 0], flammes: ["Flammes", "flames", ["de Cendre", "du Brasier"], 0], patte: ["Patte", "paw", ["de la Bête", "de la Meute"], 0],
  lune: ["Croissant", "moon", ["de la Lune", "du Dernier Soir"], 0], crane: ["Crâne", "skull", ["des Ossements", "du Crâne"], 0], corbeau: ["Corbeau", "bird", ["du Corbeau", "des Corbeaux"], 0], arbre: ["Arbre mort", "tree", ["de l'Arbre mort", "des Racines"], 0],
  tour: ["Forteresse", "castle", ["de la Tour", "du Rempart"], 0], heaume: ["Heaume", "helm", ["du Heaume", "de Fer"], 0],
  soleil: ["Soleil", "sun", ["de l'Aube", "du Soleil noir"], 2], hache: ["Hache", "axe", ["de la Hache", "du Nord"], 3], cor: ["Cor", "horn", ["du Cor", "de l'Appel"], 4], spectre: ["Spectre", "ghost", ["des Spectres", "de l'Oubli"], 5], oeil: ["Œil du serpent", "eye", ["du Serpent", "de l'Œil"], 6],
  rose: ["Rose d'épines", "rel_epine_rose", ["de la Rose", "des Épines"], 7], calice: ["Calice", "rel_graal", ["du Calice", "du Sang ancien"], 8], coeur: ["Cœur", "heart", ["du Cœur", "des Vivants"], 10], tempete: ["Œil de tempête", "rel_oeil_tempete", ["de la Tempête", "de l'Orage"], 12], fer: ["Couronne de fer", "rel_couronne_fer", ["de la Couronne de fer", "des Rois"], 14], legende: ["Le Saint", "ach_legend", ["des Légendes", "du Saint"], 16],
  bourg: ["Masque de peste", "ach_boss_bourg", ["de la Peste", "du Bourg"], "b:bourg"], foret: ["Cerf des ronces", "ach_boss_foret", ["des Ronces", "du Cerf"], "b:foret"], catacombes: ["Roi des tombes", "ach_boss_catacombes", ["des Tombes", "des Catacombes"], "b:catacombes"], marais: ["Lanterne noyée", "ach_boss_marais", ["des Noyés", "du Marais"], "b:marais"], citadelle: ["Citadelle", "ach_boss_citadelle", ["de la Citadelle", "du Trône"], "b:citadelle"], abime: ["Puits de l'Abîme", "ach_abyss", ["de l'Abîme", "du Gouffre"], "abime"],
  terres: ["Sceau du Cardinal", "rel_sceau_pape", ["du Cardinal", "des Brûlés"], "b:terres"], cimes: ["Étoile froide", "rel_eclat_etoile", ["de l'Hiver", "des Cimes"], "b:cimes"], cite: ["Dent des abysses", "rel_dent_requin", ["du Roi noyé", "des Profondeurs"], "b:cite"], mines: ["Marteau des mines", "hammer", ["du Marteau", "de la Montagne"], "b:mines"], trone: ["Couronne d'épines", "rel_couronne_epines", ["du Trône vide", "sans Roi"], "b:trone"],
  racines: ["Racine sèche", "rel_racine_seche", ["du Monde d'en bas", "de la Racine"], "b:racines"], sel: ["Couronne de sel", "rel_couronne_sel", ["du Sel", "de la Reine pâle"], "b:sel"], pendus: ["Clou du gibet", "rel_clou_gibet", ["du Gibet", "de la Corde"], "b:pendus"], monastere: ["Cierge noir", "rel_cierge_noir", ["du Cierge noir", "du Silence"], "b:monastere"], echo: ["Épée de l'écho", "rel_echo_epee", ["de l'Écho", "de la Voix"], "b:echo"],
  mer_cendres: ["Ancre de cendre", "rel_ancre_cendre", ["de l'Ancre", "du Naufrage"], "b:mer_cendres"], cathedrale: ["Cloche fendue", "rel_cloche_fendue", ["de la Cloche", "du Glas"], "b:cathedrale"], jardin_os: ["Os du Jardinier", "rel_os_jardinier", ["du Jardin d'Os", "des Semailles"], "b:jardin_os"], faille: ["Étoile tombée", "meteor", ["de l'Astre noir", "de la Faille"], "b:faille"], graine: ["Cœur battant", "rel_coeur_battant", ["de la Graine", "du Dernier Cœur"], "b:coeur"],
  cire: ["Cire noire", "seal", ["du Sceau", "de la Cire noire"], "s:30"],
};
const BLZ_WHO = ["Les Veilleurs", "La Garde", "Le Serment", "Les Orphelins", "Les Gardiens", "La Confrérie", "Les Fidèles", "Les Égarés", "La Bannière", "Les Derniers", "Les Enfants", "L'Ordre"];
const COMP_NMAX = 30;
function blzOpen(k) { const E = BLZ_EMB[k]; if (!E) return false; const c = E[3]; if (typeof S === "undefined" || !S) return c === 0;
  return c === "abime" ? ((S.abyss && S.abyss.best) || 0) >= 10 : typeof c === "string" && c.startsWith("s:") ? sealCount() >= +c.slice(2) : typeof c === "string" ? !!(S.prog[c.slice(2)] && S.prog[c.slice(2)].clears) : compRank() >= c; }
function blzNeed(k) { const c = BLZ_EMB[k][3]; return c === "abime" ? "Atteindre la profondeur 10 de l'Abîme" : typeof c === "string" && c.startsWith("s:") ? `Prendre ${c.slice(2)} sceaux à des gardiens (${sealCount()} pour l'instant)` : typeof c === "string" ? "Vaincre le gardien : " + regionById(c.slice(2)).n : "Rang de compagnie " + roman(c); }
function compRoll(o = {}) { // un blason et un nom qui vont ensemble
  const e = pick(Object.keys(BLZ_EMB).filter(k => o.free || !S || !S.comp ? BLZ_EMB[k][3] === 0 : blzOpen(k))), dark = ["sang", "nuit", "mousse", "pourpre", "encre", "cendre", "cuivre"], a = pick(dark), b = pick(["or", "or", "os", "acier"].concat(["nuit", "encre", "cendre"].includes(a) ? ["sang", "cuivre"] : [])); // toujours une couleur claire sur une sombre
  delete o.free; return { n: compNameFor(e), e, s: pick(["ecu", "ecu", "rondache", "pavois", "targe"]), p: pick(Object.keys(BLZ_PAT)), a, b, ...o };
}
function compNameFor(e) { for (let i = 0; i < 20; i++) { const n = pick(BLZ_WHO) + " " + pick(BLZ_EMB[e][2]); if (n.length <= 26) return n; } return "Les Veilleurs de Cendre"; }
// ancienne partie sans blason : tiré d'après la date de création, donc le même sur l'écran-titre et dans le jeu
function comp() { if (typeof S === "undefined" || !S) return null; const C = S.comp; if (C && BLZ_EMB[C.e]) return C; const r0 = RNG; try { RNG = mkRng(hashStr("compagnie" + (S.created || 1))); S.comp = Object.assign(compRoll(), C || {}, C && C.n ? { e: "epees" } : {}); } finally { RNG = r0; } return S.comp; }
const compName = () => { const c = comp(); return c ? c.n : ""; };
function compClean(n) { return String(n || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, COMP_NMAX); }
// porte-étendard : le héros choisi, sinon le premier de l'équipe principale
function compLead() { const c = comp(); return (c && c.lead && heroById(c.lead)) || (S.mainParty || []).map(heroById).filter(Boolean)[0] || S.heroes.slice().sort((a, b) => b.lvl - a.lvl)[0] || null; }

// ── tous les gardiens vaincus (chapitres et Abîme) ──
function bossTotal(s) { const st = ((s || S) || {}).stats || {}; let n = 0; for (const k in st) if (k.startsWith("boss_")) n += st[k] || 0; return Math.max(n, st.bossKills || 0); }
// rattrapage des anciennes sauvegardes : compteurs restés à zéro par erreur jusqu'à la v0.321
{ const m0 = migrate; migrate = function (s) { s = m0.apply(this, arguments);
    if (s && !s.cntV) { s.cntV = 1; try {
      s.stats.maxlvl = Math.max(s.stats.maxlvl || 0, 0, ...(s.heroes || []).map(h => Math.max(h.lvl || 1, h.lvlPeak || 0)));
      for (const j of s.journal || []) if (j.boss && j.outcome === "victory") for (const h of s.heroes || []) if (h.st && (j.party || []).includes(h.name)) h.st.boss = (h.st.boss || 0) + 1; // au moins les gardiens encore inscrits au journal
    } catch (e) { } }
    return s; }; }

// ── souvenirs ──
const MEMO_W = { virt: 7, boss: 6, alone: 5, save: 4, edge: 3, crack: 3, hit: 2, elite: 1 };
function memoAdd(h, m) { if (!h) return null; m.at = Date.now(); const L = h.memo || (h.memo = []); const i = L.findIndex(x => x.t === m.t && (m.t === "boss" || m.t === "elite" ? x.k === m.k : m.t === "save" ? x.o === m.o : true)); if (i >= 0) { m.c = (L[i].c || 1) + 1; L.splice(i, 1); } L.unshift(m);
  while (L.length > 8) { let w = L.length - 1; for (let j = L.length - 1; j > 1; j--) if (MEMO_W[L[j].t] < MEMO_W[L[w].t]) w = j; L.splice(w, 1); } return m; }
function memoAfterBattle(run, B) {
  const win = B.over === "win", all = [...B.heroes, ...(B.fallen || [])], up = B.heroes.filter(u => u.hp > 0), out = [], T = B.tally || {}, reg = run && run.region;
  const add = (hid, m) => { const h = heroById(hid); if (h) { m.r = reg; memoAdd(h, m); out.push([h.id, m]); } };
  const foes = [...B.enemies, ...(B.dead || [])], bs = foes.find(e => e.boss);
  if (!win) { if (bs) { const C = comp(), k = typeof bossBase === "function" ? bossBase(bs.key) : bs.key; C.lost = C.lost || {}; C.lost[k] = (C.lost[k] || 0) + 1; } return out; }
  for (const e of B.dead || []) if ((e.boss || e.elite) && e._by) add(e._by, { t: e.boss ? "boss" : "elite", k: typeof bossBase === "function" && e.boss ? bossBase(e.key) : e.key, e: String(e.name).replace(/, chef .*$/, "") });
  for (const z of run.stressLog || []) add(z.id, { t: AFFLICTIONS[z.a].bad ? "crack" : "virt", a: z.a }); // à bout de nerfs : il a craqué, ou s'est révélé
  for (const [o, x] of B.saves || []) if (o !== x && !out.some(y => y[0] === x && y[1].t === "save")) { const O = heroById(o); if (O) add(x, { t: "save", o, on: O.name.split(" ")[0] }); }
  if (all.length >= 3 && up.length === 1) add(up[0].hid, { t: "alone", e: (bs || foes[0] || {}).name });
  for (const u of up) if ((u.agonyN || 0) >= 2) add(u.hid, { t: "edge", n: u.agonyN, e: (bs || foes[0] || {}).name });
  if (T.best && T.best.hid) { const h = heroById(T.best.hid), old = h && (h.memo || []).find(m => m.t === "hit"), was = Math.max(old ? old.v : 0, B._best0 && B._best0[T.best.hid] || 0); if (h && T.best.v > was * 1.05 && ((h.st || {}).fights || 0) > 5) add(h.id, { t: "hit", v: T.best.v, e: T.best.vs }); }
  return out;
}
{ const ab = afterBattle; afterBattle = function (run, B) {
    try { if (B) { B._best0 = {}; for (const u of [...B.heroes, ...(B.fallen || [])]) { const h = heroById(u.hid); if (h && h.st) B._best0[h.id] = h.st.best || 0; } } } catch (e) { }
    const r = ab.apply(this, arguments);
    try { if (S && run && B) { const L = memoAfterBattle(run, B); if (L.length) { run.memos = (run.memos || []).concat(L.map(([h, m]) => [h, Object.assign({}, m)])).sort((a, b) => MEMO_W[b[1].t] - MEMO_W[a[1].t]).slice(0, 6); } } } catch (e) { }
    return r; }; }
// le temps fort de l'expédition, le nouveau rang et les emblèmes gagnés vont au bilan
{ const er = endRun; endRun = function () { const run = S && S.run, e0 = run ? new Set(Object.keys(BLZ_EMB).filter(blzOpen)) : null, r0 = run ? compRank() : 0, res = er.apply(this, arguments);
    try { if (res && run) { if (run.memos && run.memos.length) res.memo = run.memos[0]; const nw = Object.keys(BLZ_EMB).filter(k => blzOpen(k) && !e0.has(k)); if (nw.length) res.blz = nw; if (compRank() > r0) res.rank = compRank(); } } catch (e) { }
    return res; }; }
const femOf = h => CLASS_FEMALE.has(h.cls), lowN = n => String(n || "").replace(/^(Le|La|Les|Un|Une) |^L'/, m => m.toLowerCase());
// sur la page du héros : [icône, phrase]
function memoLine(h, m) { const f = femOf(h), E = m.e ? esc(m.e) : "", R = m.r && m.r !== "abime" && typeof regionById === "function" && regionById(m.r) ? regionById(m.r).n : m.r === "abime" ? "L'Abîme" : "";
  return { virt: ["star", `S'est ${f ? "révélée" : "révélé"} à bout de forces : ${m.a ? affName(m.a, h).toLowerCase() : ""}`, R], crack: ["fear", `A craqué : ${m.a ? affName(m.a, h).toLowerCase() : ""}${m.c > 1 ? ` (${m.c}e fois)` : ""}`, R], boss: ["crown", `A donné le coup de grâce ${aNom(E)}${m.c > 1 ? `, ${m.c} fois` : ""}`, R], elite: ["skull", `A abattu ${lowN(E)}${m.c > 1 ? `, ${m.c} fois` : ""}`, R], save: ["heal", `${f ? "Relevée" : "Relevé"} de l'agonie par ${esc(m.on)}${m.c > 1 ? `, ${m.c} fois` : ""}`, R],
    alone: ["torch", `${f ? "Seule" : "Seul"} debout à la fin du combat`, R], edge: ["heart", `Tombe ${m.n} fois en un combat, se relève à chaque fois`, R], hit: ["flare", `Son plus beau coup : ${fmt(m.v)} dégâts${E ? " (" + lowN(E) + ")" : ""}`, R] }[m.t]; }
// ce que dit le héros
const MEMO_SAY = {
  virt: () => ["Ce jour-là, la peur est partie. Elle n'est jamais revenue.", "J'ai touché le fond. J'y ai trouvé un sol.", "On me demande comment je fais. Je ne fais plus rien. Je tiens."],
  crack: () => ["J'ai crié, l'autre nuit. Personne n'en parle. Merci.", "Ça va mieux. Arrêtez de me regarder comme ça.", "Berthe m'a servi à boire sans poser de questions. C'est elle qui nous soigne, au fond."],
  boss: (h, m) => [`${m.e}… C'est ma main qui a frappé en dernier.`, `On me demande encore comment est mort${/^(La|Une) /.test(m.e) ? "e" : ""} ${lowN(m.e)}.`, `Je revois la chute ${deNom(m.e)}. Quel silence, après.`],
  elite: (h, m) => [`${m.e} m'a laissé une marque. J'ai laissé pire.`, `J'ai gardé un souvenir ${deNom(m.e)}. Ne demandez pas lequel.`],
  save: (h, m) => [`Sans ${m.on}, je ne serais plus là.`, `Je dois une vie à ${m.on}. Je paie toujours mes dettes.`, `${m.on} m'a relevé${femOf(h) ? "e" : ""}. Je n'oublie pas.`],
  alone: h => [`J'étais ${femOf(h) ? "la dernière" : "le dernier"} debout. Plus jamais ça.`, `Quatre à entrer, un seul debout. J'y pense chaque nuit.`],
  edge: (h, m) => [`${m.n === 2 ? "Deux" : "Trois"} fois à terre. ${m.n === 2 ? "Deux" : "Trois"} fois debout.`, `La mort m'a eu${femOf(h) ? "e" : ""} au creux de la main. Elle a ouvert les doigts.`],
  hit: (h, m) => [`${fmt(m.v)} dégâts d'un seul coup. J'en ai encore mal au bras.`, `Le meilleur coup de ma vie, c'était pour ${/^(Le |La |Les |L')/.test(m.e || "") ? lowN(m.e) : "lui"}.`],
};
function heroSay(h) { // une phrase vraie : un souvenir, sinon ce qui occupe le héros en ce moment
  if (cracked(h) && typeof RESOLVE_SAY !== "undefined" && chance(.6)) return pick(RESOLVE_SAY[h.affl]); // encore à bout
  const L = [], f = femOf(h), M = (h.memo || []).filter(m => MEMO_SAY[m.t] && (m.t !== "save" || m.on)); if (M.length && chance(.65)) { const m = pick(M); return pick(MEMO_SAY[m.t](h, m)); }
  if (isInjured(h)) L.push("Ces bandages me démangent.", "Encore un peu de repos, et j'y retourne.");
  try { for (const { h: o, t } of heroBonds(h)) { const n = o.name.split(" ")[0]; if (t === "rival") L.push(`${n} se croit ${femOf(o) ? "meilleure" : "meilleur"} que moi. On verra.`); else L.push(`Avec ${n} à mes côtés, je dors tranquille.`, `${n} me doit une tournée. Comme d'habitude.`); } } catch (e) { }
  const N = S.nemesis; if (N && N.n) L.push(`${N.n} court toujours. Pas pour longtemps.`);
  const i = REGIONS.findIndex(r => r.id !== "abime" && regionUnlocked(r.id) && !(S.prog[r.id] && S.prog[r.id].clears)), R = REGIONS[i], b = R && MONSTERS[[].concat(R.boss)[0]]; if (R && b) L.push(`${b.n} nous attend. Autant ne pas ${/^Les /.test(b.n) ? "les" : /^La /.test(b.n) ? "la" : "le"} décevoir.`, `${R.n}… On m'a dit de ne pas y aller. Partons.`);
  if (h.lvl < 5) L.push("Un jour, on chantera mon nom.", "Je m'entraîne. Tous les matins."); else L.push(`${h.runs || 0} expéditions. Je les compte toutes.`);
  if (S.pet && PETS[S.pet]) L.push(`Qui a encore nourri ${petName(S.pet).replace(/^(Le|La|L') ?/, m => m.toLowerCase())} avec mes rations ?`);
  L.push(`${compName()}… Ça sonne bien, non ?`, "Le feu tient. C'est déjà ça."); return pick(L);
}
// première rencontre avec un gardien : un mot, selon le rôle
const BOSS_FIRST = { tank: ["Derrière moi. Tous.", "C'est plus grand que dans les récits.", "Je prends le premier coup. Ne gâchez pas le deuxième."], soin: ["Que l'Aube nous garde.", "Quoi qu'il arrive, criez. Je vous entendrai.", "Il y avait un cœur, là-dedans. Autrefois."], dps: ["Ça saigne. Tout saigne.", "Enfin un vrai combat.", "Ce combat-là, je le raconterai."], soutien: ["Voilà le dernier couplet.", "Ne regardez pas ses yeux.", "On n'est pas venus jusqu'ici pour rien."] };
// avant un gardien : la compagnie se souvient de lui
function bossMemory(party, key) { const k = typeof bossBase === "function" ? bossBase(key) : key, C = comp(), H = party.map(heroById).filter(Boolean), K = H.find(h => (h.memo || []).some(m => m.t === "boss" && m.k === k));
  const f = typeof femU === "function" ? femU({ key: k, side: "e" }) : (MONSTERS[k] || {}).fem; if (K) return [K, pick([`Je l'ai déjà ${f ? "mise" : "mis"} à terre une fois.`, "Encore toi ? Je sais où frapper.", f ? "Elle me reconnaît. Regardez, elle recule." : "Il me reconnaît. Regardez, il recule."])]; const l = (C && C.lost || {})[k]; if (l && H.length) return [pick(H), pick([`La dernière fois, ${f ? "elle" : "il"} a gagné. Pas ce soir.`, "Cette fois, personne ne reste derrière.", "J'ai rêvé de ce combat toutes les nuits."])]; if (!H.length || (S.beaten || {})[k]) return null; const h = pick(H); return [h, pick(BOSS_FIRST[CLASSES[h.cls].role] || BOSS_FIRST.dps)]; }
