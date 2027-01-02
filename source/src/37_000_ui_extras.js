/* ═══════════════════════ Interface des extensions ═══════════════════════
   Coffres piégés, ordre au compagnon, répliques des héros, quêtes et marques, saison, boss rush, codex des reliques. */

// ── Coffres : piège possible, un héros habile peut le désamorcer ──
const SLY = ["ombre", "medecin_peste", "arbaletriere", "chasseur_sorcieres"];
function showTreasure(n) {
  const run = S.run, party = runParty().filter(h => !run.fallen.includes(h.id)), sly = party.find(h => SLY.includes(h.cls));
  n.trap = n.trap == null ? (chance(.45) ? 1 : 0) : n.trap;
  modal(`<h2>${ico("chest", "#e8c878")} Un coffre</h2><p class="lore">${n.trap ? "Le couvercle est hérissé de pointes rouillées, une ficelle court jusqu'à la serrure. Piégé, sans doute." : "Un coffre cerclé de fer, la serrure rouillée. Rien de suspect… en apparence."}</p>
    <button class="btn choice" data-a="trChoice" data-v="disarm"><b>${sly ? `${esc(sly.name)} désamorce et crochète` : "Tenter de désamorcer"}</b><div class="tiny" style="font-weight:400">${sly ? "Une main habile : bien plus sûr, et la serrure révèle parfois un double fond." : "Sans spécialiste (Lame d'ombre, Médecin de peste, Arbalétrière, Chasseur de sorcières), c'est risqué."}</div></button>
    <button class="btn choice" data-a="trChoice" data-v="force"><b>Forcer le coffre</b></button>
    <button class="btn choice" data-a="trChoice" data-v="leave"><b>Le laisser</b></button>`, { close: false });
  UI.trNode = n;
}
ACT.trChoice = k => {
  const n = UI.trNode, run = S.run; if (!n || n.done) return;
  const party = runParty().filter(h => !run.fallen.includes(h.id)), sly = party.some(h => SLY.includes(h.cls));
  n.done = 1;
  if (k === "leave") { save(); closeModal(); refresh(); toast("Vous laissez le coffre derrière vous."); return; }
  const R = rewardFor(run, n); let text;
  const hurt = f => { for (const h of party) { const mx = heroStats(h, relicHooks(run)).hp; h.hp = Math.max(1, Math.round((h.hp == null ? mx : h.hp) - mx * f)); } };
  if (k === "disarm") {
    const ok = chance(n.trap ? (sly ? .88 : .45) : 1);
    if (ok) { text = n.trap ? "Le mécanisme cède sans un bruit. Sous le butin, un double fond…" : "La serrure s'ouvre proprement."; if (n.trap || sly) R.loot.push(lootGear(runLevel(run, n) + 2, .08)); }
    else { hurt(.14); text = "Clac ! Les pointes jaillissent. Le groupe est blessé, mais le coffre est ouvert."; }
  } else { if (n.trap) { hurt(.18); text = "Le piège se déclenche en plein visage. Le butin est là, au prix du sang."; } else text = "Le couvercle vole en éclats."; }
  const ups = grantReward(run, R); save(); sfx("coin"); closeModal(); refresh(); rewardModal("Coffre", text, R, ups);
};

// ── Ordre au compagnon : une attaque spéciale, une fois par combat, sans perdre son tour ──
ACT.cbPet = async () => {
  const B = CB.B, u = CB.actor; if (!B || !u || !B.pet || B.petBurst || !CB.resolve || CB.busy) return;
  B.petBurst = 1; CB.busy = true; const ev = [{ k: "act", u: u.uid, sk: "Ordre : " + petName(B.pet.id), anim: "buff" }]; petAct(B, ev, true);
  try { await playEvents(ev); } finally { CB.busy = false; } if (CB.B !== B || CB.actor !== u || !CB.resolve) return; // le héros a déjà joué entre-temps
  checkEnd(B); if (B.over) { const r = CB.resolve; CB.resolve = null; if (r) r({ pass: 1 }); return; }
  cbBar(u); const first = u.ultV >= 100 ? u.ult : u.skills.find(sk => canUse(B, u, sk)); if (first) selectSkill(first);
};
function petBurstBtn() { const B = CB.B; if (!B || !B.pet) return ""; return `<button class="sk sec ${B.petBurst ? "no" : "pet"}" data-a="cbPet" title="Une fois par combat, sans perdre son tour">${(() => { const id = B.pet.id, ev = typeof petEvolved === "function" && petEvolved(id), p = petSkIc(id, ev ? 2 : 0); return p ? ico(p) : ico("paw", "#c8f0a0"); })()}<span>${B.petBurst ? "Compagnon ✓" : "Ordre au compagnon"}</span></button>`; }

// ── Répliques des héros ──
const BARKS = {
  crit: { tank: ["Tiens bon, la ligne !", "Pas un pas de plus !"], soin: ["La lumière frappe aussi.", "Que l'Aube te juge !"], dps: ["Au cœur !", "Saigne, maintenant.", "Un de moins… presque."], soutien: ["Écoutez ce chant !", "En mesure !"] },
  kill: { tank: ["Suivant !", "Il n'ira pas plus loin."], soin: ["Repose en paix… enfin.", "Pardonne-moi."], dps: ["Trop facile.", "À qui le tour ?", "Encore un pour la fosse."], soutien: ["Le refrain s'achève.", "Silence, enfin."] },
  agony: { tank: ["Je… tiens encore…", "Pas… maintenant…"], soin: ["Ma lumière… vacille…", "Aidez-moi…"], dps: ["Je saigne…", "Pas comme ça…"], soutien: ["Ma voix… se brise…"] },
  ally: { tank: ["Non ! Resserrez les rangs !", "Ils vont payer !"], soin: ["Je n'ai pas pu…", "Que l'Aube l'accueille."], dps: ["Vengeance !", "Ce sera leur dernière erreur."], soutien: ["Un chant de deuil, plus tard…"] },
  saved: { tank: ["Je suis encore debout.", "Je vous dois la vie."], soin: ["La lumière me revient."], dps: ["Pas encore mort.", "On reprend."], soutien: ["La mélodie continue !"] },
};
// paroles de plus : par rôle, puis par classe (chacune a sa façon de frapper et d'achever)
const BARKS_PLUS = {
  crit: { tank: ["Ça, c'était pour hier.", "À genoux !"], soin: ["Pardonnez-moi. Non, tout compte fait.", "Même les doux savent frapper."], dps: ["Juste là.", "On dirait que ça fait mal."], soutien: ["Et voilà le refrain !", "Applaudissez."] },
  kill: { tank: ["La ligne tient.", "Un de moins à surveiller."], soin: ["Dors, maintenant.", "Plus personne ne te fera marcher."], dps: ["Au suivant.", "J'ai perdu le compte.", "Ne te relève pas."], soutien: ["Fin du couplet.", "Un rôle bien court."] },
  agony: { tank: ["Le mur… se fissure…", "Ne reculez pas… pour moi…"], soin: ["Je ne sens plus… mes mains…", "Soignez les autres…"], dps: ["Ça… c'est du sang… à moi ?", "Encore un coup… juste un…"], soutien: ["Finissez… la chanson…", "Plus… de souffle…"] },
  ally: { tank: ["Comblez le vide ! Vite !", "Personne d'autre ! Vous entendez ?"], soin: ["Non, non, non…", "J'étais à deux pas…"], dps: ["Je vais tous les…", "Retenez leurs visages."], soutien: ["Son nom ! Criez son nom !", "Je n'ai plus de mots."] },
  saved: { tank: ["Où en étais-je ?", "Debout. Encore."], soin: ["Je vois la lumière. La bonne."], dps: ["Je vous dois un verre. Deux.", "Ça les étonne, hein ?"], soutien: ["Reprise !", "J'ai vu la fin. Elle était mal écrite."] },
  parry: { tank: ["Pas cette fois.", "Encore.", "C'est tout ?"], soin: ["Pas aujourd'hui.", "L'Aube veille."], dps: ["Trop lent.", "Raté.", "Presque."], soutien: ["À contretemps !", "Mal joué."] },
  phase: { tank: ["Ce n'est pas fini. Pour moi non plus.", "Serrez les rangs, ça recommence !"], soin: ["Restez près de moi !", "Qu'est-ce que c'est que ça…"], dps: ["Ah. Là, ça devient intéressant.", "Ça saigne. On continue !"], soutien: ["Le deuxième acte !", "Ça change de ton. Méfiance."] },
};
const BARKS_CLS = {
  templier: { crit: ["Par l'Aube !"], kill: ["Que l'Aube te juge."] }, revenant: { crit: ["Goûte au tombeau."], kill: ["Passe devant. Je te rejoindrai."] }, pretresse: { crit: ["L'Aube se lève !"], kill: ["Va vers la lumière."] },
  sorciere: { crit: ["Les ronces ont faim."], kill: ["Ça fera du bon terreau."] }, menestrel: { crit: ["Note tenue !"], kill: ["Et le rideau tombe."] }, berserker: { crit: ["ENCORE !"], kill: ["Cassé. Un autre !"] },
  ombre: { crit: ["Tu ne m'as pas vue."], kill: ["Sans un bruit."] }, arbaletriere: { crit: ["En plein cœur."], kill: ["Carreau bien placé."] }, pyromancien: { crit: ["Brûle mieux que ça !"], kill: ["Des cendres. Encore des cendres."] },
  necromancien: { crit: ["Tes os m'appartiennent."], kill: ["Relève-toi. Pour moi."] }, gardien_runes: { crit: ["La rune parle !"], kill: ["Retourne à la pierre."] }, medecin_peste: { crit: ["Le diagnostic est mauvais."], kill: ["Heure du décès : maintenant."] },
  chasseur_sorcieres: { crit: ["Coupable !"], kill: ["Rayé de la liste."] }, hallebardier: { crit: ["Hampe tendue, coup franc !"], kill: ["Le rang avance."] }, exorciste: { crit: ["Sors de là !"], kill: ["Le silence, enfin."] },
};
// l'ennemi aussi a son mot, quand il met un héros à l'agonie (créatures à visage humain seulement) ; renvoie vrai s'il a parlé
const FOE_BARKS = { humain: ["À genoux, comme les autres.", "Tes amis t'oublieront vite.", "Un de moins au Bastion.", "Reste à terre. C'est plus simple."], impie: ["Rejoins-nous. Il fait moins froid qu'on le dit.", "Bientôt des nôtres.", "Je te garde une place.", "Ton nom s'efface déjà."], boss: ["Vous êtes tous venus mourir ici.", "Et vous appelez ça un Bastion ?", "Le suivant."] };
function foeBark(uid) { const u = CB.B && (CB.B.enemies || []).find(e => e.uid === uid), M = u && MONSTERS[u.key]; if (!M || (CB.speed || 1) >= 4 || CB.lastBark && SC.t - CB.lastBark < 2.4 || !/^(homme|mage|tir|spectre)$/.test(beastType("mon_" + (M.art || u.key)) || "") || !chance(M.boss ? .6 : .35)) return false;
  const L = [...(M.tags.includes("humain") ? FOE_BARKS.humain : M.tags.includes("impie") ? FOE_BARKS.impie : []), ...(M.boss ? FOE_BARKS.boss : [])].filter(t => !BARK_LAST.includes(t)), v = CB.vis[uid]; if (!L.length || !v) return false; const t = pick(L); BARK_LAST.push(t); if (BARK_LAST.length > 7) BARK_LAST.shift(); CB.lastBark = SC.t;
  CB.txt.push({ id: uid + "b", x: v.x, y: v.y - 210 * CB.scale, text: "« " + t + " »", col: "#f0c8b8", t: 0, life: 2.4, bark: 1, foe: 1 }); return true; }
const BARK_OUT = { crit: .35, kill: .35, agony: .5, ally: .7, saved: .6, parry: .4, phase: .85 }, BARK_LAST = [];
function bark(uid, kind) {
  if (!CB.B || (CB.lastBark && SC.t - CB.lastBark < 2.4) || (CB.speed || 1) >= 4 || !chance(BARK_OUT[kind] || .35)) return;
  const u = [...CB.B.heroes, ...CB.B.fallen].find(h => h.uid === uid); if (!u || /Muet|Silencieu/.test(u.name || "")) return;
  const role = { tank: "tank", soin: "soin", soutien: "soutien" }[u.role] || "dps", C = (BARKS_CLS[u.cls] || {})[kind] || [], L = [...((BARKS[kind] || {})[role] || []), ...((BARKS_PLUS[kind] || {})[role] || []), ...C, ...C], q = L.filter(t => !BARK_LAST.includes(t)); if (!q.length) return;
  const v = CB.vis[u.uid]; if (!v) return; const t = pick(q); BARK_LAST.push(t); if (BARK_LAST.length > 7) BARK_LAST.shift(); CB.lastBark = SC.t;
  CB.txt.push({ id: u.uid + "b", x: v.x, y: v.y - 210 * CB.scale, text: "« " + t.replace(/encore mort\b/, CLASS_FEMALE.has(u.cls) ? "encore morte" : "encore mort") + " »", col: "#e8dcc0", t: 0, life: 2.2, bark: 1 });
}

// ── Quêtes et marques sur la fiche du héros ──
function questMarkHTML(h) {
  const q = h.quest, M = h.mark && GUARD_MARKS[h.mark];
  if (!q && !M) return "";
  return `<div class="panel" style="padding:10px;margin-top:10px">${q ? `<h3>${ico("quest", "#e8c878", 14)} Quête : ${QUESTS[q.k].n}</h3><p class="small" style="margin:2px 0">${questText(q)} <span class="tiny dim">— récompense : trait unique « ${TRAITS[QUESTS[q.k].trait].n} » (${TRAITS[QUESTS[q.k].trait].d})</span></p><div class="bar xp"><i style="width:${100 * q.p / q.goal}%"></i></div><div class="tiny ${q.done ? "good" : "dim"}">${q.done ? "Accomplie !" : q.p + " / " + q.goal}</div>` : ""}
    ${M ? `<h3 style="margin-top:${q ? 10 : 0}px">${ico("seal", "#c87aff", 14)} ${M.n}</h3><p class="small" style="margin:2px 0">${gl(M.d)} <span class="tiny dim">Purifiable à la Chapelle.</span></p>` : ""}</div>`;
}
function chapelMarksHTML() {
  const ms = S.heroes.filter(h => h.mark), cu = S.heroes.filter(h => h.cursed > 0);
  return `${cu.length ? `<h3 style="margin-top:12px">${ico("curse", "#c87a7a", 14)} Larmes de l'idole</h3>${cu.map(h => `<div class="row sp card" style="cursor:default"><div style="flex:1;min-width:0"><b>${esc(h.name)}</b><div class="small">−12 % de dégâts encore ${h.cursed} expédition${h.cursed > 1 ? "s" : ""}</div></div><button class="btn sm" data-a="uncurse" data-v="${h.id}">${ico("cleanse")}${60 + h.lvl * 10} or</button></div>`).join("")}` : ""}
  ${S.petHurt && Object.keys(S.petHurt).length ? `<p class="small dim">${ico("paw", "#c8a070", 13)} Au repos : ${Object.entries(S.petHurt).map(([k, n]) => `${petName(k)} (${n} exp.)`).join(", ")}</p>` : ""}<h3 style="margin-top:12px">${ico("seal", "#c87aff", 14)} Marques des gardiens</h3><p class="tiny dim">Chaque gardien vaincu laisse sa marque sur ceux qui l'ont affronté : un don et une malédiction. Gardez-la pour sa force, ou faites-la purifier.</p>
    ${ms.length > 1 ? `<div style="text-align:center;margin:4px 0 8px"><button class="btn sm ${S.gold >= ms.reduce((a, h) => a + markCost(h), 0) ? "" : "ghost off"}" data-a="purify" data-v="all">${ico("cleanse")}Purifier les ${ms.length} ${costIc({ gold: ms.reduce((a, h) => a + markCost(h), 0) })}</button></div>` : ""}
    ${ms.length ? `<details class="lmore" ${ms.length > 2 ? "" : "open"}><summary>Marque par marque</summary>` + ms.map(h => { const M = GUARD_MARKS[h.mark]; return `<div class="row sp card" style="cursor:default"><div style="flex:1;min-width:0"><b>${esc(h.name)}</b> <span class="small dim">· ${heroTitle(h)}</span><div class="small">${M.n} — ${gl(M.d)}</div></div><button class="btn sm" data-a="purify" data-v="${h.id}">${costIc({ gold: markCost(h) })}</button></div>`; }).join("") + "</details>" : '<p class="tiny dim">Aucun héros marqué.</p>'}`;
}
ACT.uncurse = id => { const h = heroById(id), c = 60 + h.lvl * 10; if (!h || !(h.cursed > 0)) return; if (S.gold < c) return toast("Pas assez d'or.", "bad"); S.gold -= c; h.cursed = 0; sfx("holy"); save(); renderHud(); toast(`${esc(h.name)} est lavé${femOf(h) ? "e" : ""} de la larme.`, "good"); openBuilding("chapelle"); };
ACT.purify = id => { if (id === "all") { let n = 0; for (const x of S.heroes) if (x.mark && !purifyMark(x).err) n++; if (!n) return toast("Pas assez d'or.", "bad"); sfx("holy"); save(); renderHud(); toast(`${n} héros purifiés.`, "good"); return openBuilding("chapelle"); } const h = heroById(id), r = purifyMark(h); if (r.err) return toast(r.err, "bad"); sfx("holy"); save(); renderHud(); toast(`${esc(h.name)} est purifié${femOf(h) ? "e" : ""}.`, "good"); openBuilding("chapelle"); };

// ── Saison et boss rush (écran d'expédition) ──
function seasonPanelHTML() {
  if (!S.season) seasonCheck(); const Sn = S.season, T = TRINKETS[Sn.relic], M = MONSTERS[Sn.boss];
  return `<div class="panel" style="padding:10px;margin-bottom:10px;border-color:#6a4a8a"><b style="color:#c8a0ff">${ico("crown", "#c8a0ff", 14)} ${Sn.n}</b> <span class="small">— encore ${seasonDaysLeft()} jour${seasonDaysLeft() > 1 ? "s" : ""}. Gardien de la saison dans l'Abîme (tous les 5 étages) : <b>${M ? M.name || M.n : "?"}</b>. Atteindre la profondeur 10 : <b>${T.n}</b> + 3 éclats${Sn.claimed ? " <span class='good'>✓ obtenu</span>" : ""}. Meilleure profondeur de la saison : <b>${Sn.best}</b>.</span></div>`;
}
function rushPanelHTML(E) {
  if (!rushAvailable()) return "";
  const R0 = S.rush;
  return `<div class="row" style="margin-top:6px"><button class="btn sm ${E.rush ? "gold" : "ghost"}" data-a="toggleRush">${ico("skull", "#ff8a6a", 14)}Ruée des gardiens</button><span class="tiny dim">Élites et gardiens à la suite, un feu de camp toutes les deux victoires. Pour la gloire : ni progression ni butin de chapitre${R0 ? `. Record : <b>${R0.best}</b> victoire(s) en ${R0.time} min` : ""}.</span></div>`;
}
ACT.toggleRush = () => { UI.expe.rush = !UI.expe.rush; refresh(); };

// ── Codex des reliques ──
function relicsCodexHTML() { return albHTML("relic", "Une relique dure le temps d'une expédition."); }

// ── Résultats : quêtes, marques, saison, rush ──
function extrasResultsHTML(res) {
  let h = "";
  for (const q of res.quests || []) h += `<div class="reward" style="color:var(--gold2)">${ico("quest", "#e8c878", 22)}<b>Quête accomplie : ${esc(q.name)} gagne « ${TRAITS[q.trait].n} »</b></div>`;
  for (const q of res.newQuests || []) h += `<div class="reward">${ico("quest", "#c8b8a0", 22)}<div><b>Nouvelle quête pour ${esc(q.name)} : ${q.n}</b><div class="tiny dim">${q.q}</div></div></div>`;
  if (res.mark) h += `<div class="reward">${ico("seal", "#c87aff", 22)}<div><b>${res.mark.n}</b><div class="tiny dim">${res.marks.map(esc).join(", ")} : ${gl(res.mark.d)} Purifiable à la Chapelle.</div></div></div>`;
  if (res.season) h += `<div class="reward" style="color:#c8a0ff">${ico("crown", "#c8a0ff", 22)}<b>Récompense de saison : ${gearName(res.season.it)} + 3 éclats</b></div>`;
  if (res.rush) h += `<div class="reward" style="color:#ff8a6a">${ico("skull", "#ff8a6a", 22)}<b>Ruée des gardiens : ${res.rush.n} victoire(s) en ${res.rush.mins} min, ${res.rush.alive} survivant(s)${res.rush.record ? " — nouveau record !" : ""}</b></div>`;
  return h;
}
function seasonRecordsHTML() {
  if (!S.season) seasonCheck(); const H = (S.seasons || []).slice(-8).reverse(), R0 = S.rush;
  return `<h2 style="margin-top:14px">Saisons de l'Abîme</h2>${seasonPanelHTML()}${H.length ? `<div class="panel" style="padding:10px">${H.map(x => `<div class="row sp small"><span>${x.n}</span><b>profondeur ${x.best}</b></div>`).join("")}</div>` : '<p class="tiny dim">Aucune saison passée pour l\'instant.</p>'}
  <h2 style="margin-top:14px">Ruée des gardiens</h2><div class="panel" style="padding:10px"><span class="small">${R0 ? `Record : <b>${R0.best}</b> victoire(s) en ${R0.time} min (${R0.alive} survivant(s)) · ${R0.runs} tentative(s)` : rushAvailable() ? "Pas encore tenté. Choisissez « Ruée des gardiens » en préparant une expédition." : "Disponible après avoir vaincu deux gardiens de chapitre."}</span></div>`;
}

// ── Bulle d'information en combat : altérations (bonus/malus), intention ennemie, fiche d'unité ──
function stLine(st) {
  const I = ST_INFO[st.k] || { n: st.k, c: "#ddd" }, G = GLOSS[st.k], neg = NEG.has(st.k);
  const dur = st.t >= 50 ? "permanent" : st.t + " tour" + (st.t > 1 ? "s" : "");
  const val = st.v && st.k !== "vuln" && st.k !== "weak" ? (["bleed", "poison", "burn", "regen", "shield", "thorns"].includes(st.k) ? ` · ${Math.round(st.v)}${st.k === "shield" ? " PV absorbés" : st.k === "regen" ? " PV/tour" : st.k === "thorns" ? " renvoyés" : " dégâts/tour"}` : Math.abs(st.v) < 1.01 && st.v % 1 ? ` · ${st.v > 0 ? "+" : "−"}${Math.round(Math.abs(st.v) * 100)} %` : ` · ${st.v > 0 ? "+" : "−"}${Math.round(Math.abs(st.v))}`) : "";
  return `<div class="cbi-st"><span class="cbi-ic" style="border-color:${I.c}">${ico(ST_IC[st.k] || "star", I.c, 16)}</span><div><b style="color:${I.c}">${I.n}</b> <span class="tiny ${neg ? "bad" : "good"}">${neg ? "malus" : "bonus"}</span> <span class="tiny dim">${dur}${val}</span><div class="tiny">${G ? G.d : ""}</div></div></div>`;
}
function intentHTML(u) {
  const B = CB.B, sk = u.intent && u.intent.sk; if (!sk) return "";
  const tt = sk.t || "e", tg = u.intent.tgt && unitById(B, u.intent.tgt);
  const kind = sk.heal || tt === "allies" ? "Soin ou renfort de ses alliés" : tt === "self" ? "Se protège ou se renforce" : !sk.m ? "Malédiction : altérations sans gros dégâts" : tt === "ae" ? "Attaque de zone : touche plusieurs héros" : "Attaque";
  return `<div class="cbi-int"><b class="bad">Intention : ${sk.n}</b><div class="tiny dim">${kind}${tg && tg.side === "h" ? ` · vise <b>${esc(tg.name)}</b>` : ""}</div><div class="tiny">${skillText(sk, u)}</div></div>`;
}
function cbInfo(u, what, px, py) {
  const B = CB.B; if (!B || !u) return;
  const seen = {}, sts = u.st.filter(s => !seen[s.k] && (seen[s.k] = 1));
  let h = `<div class="row sp" style="flex-wrap:nowrap"><b>${esc(u.name)}</b><span class="tiny dim">${u.side === "e" ? `niv ${u.lvl}${u.tags.includes("impie") ? " · impie" : ""}` : CLASSES[u.cls] ? CLASSES[u.cls].n : ""} · rang ${rankOf(B, u)}</span></div>`;
  if (what !== "st") h += `<div class="tiny">PV ${Math.ceil(u.hp)}/${u.hpMax} · Protection ${Math.round(effProt(u) * 100)} % · Vitesse ${Math.round(effSpd(u))} · Esquive ${Math.round(effDodge(u))}</div>`;
  if (what === "intent") h += intentHTML(u);
  if (what === "bond") h += `<div class="small" style="margin-top:4px">${u.bond ? `${ico(u.bond === "ami" ? "heart" : "swords", u.bond === "ami" ? "#8ad06a" : "#e05050", 13)} <b>${bondName(u.bond, u.bondL || 1)}</b> — ${bondText(u.bond, u.bondL || 1)}` : ""}${u.duo ? `<div>${ico("paw", "#e8c878", 13)} <b>Duo</b> avec le compagnon : bonus de duo actif.</div>` : ""}</div>`;
  if (what !== "intent" && what !== "bond") h += sts.length || u.side === "h" && u.agonyN ? `<div class="cbi-list">${u.side === "h" && u.agonyN ? `<div class="cbi-st"><span class="cbi-ic" style="border-color:#ff6a50">${ico("skull", "#ff6a50", 16)}</span><div><b style="color:#ff6a50">Agonie ${Math.min(u.agonyN, AGONY_MAX)} sur ${AGONY_MAX}</b><div class="tiny">À la troisième du même combat, plus rien ne le relève.</div></div></div>` : ""}${sts.map(stLine).join("")}</div>` : `<div class="tiny dim" style="margin-top:4px">Aucune altération.</div>`;
  if (u.side === "e" && what !== "bond") h += affinityHTML(u.tags) + flawHTML(u) + (u.wp ? `<div class="tiny" style="margin-top:3px">${ico("aim", "#ff9a6a", 13)} <b>${esc(u.wp.n)}</b> : ${u.wp.hits > 0 ? `encore ${u.wp.hits} critique${u.wp.hits > 1 ? "s" : ""} pour briser ce point faible (−20 % de dégâts, −10 % de protection)` : "point faible brisé"}</div>` : "");
  if (what === "unit" && u.side === "e") h += intentHTML(u);
  let el = $("#cbinfo"); if (!el) { el = document.createElement("div"); el.id = "cbinfo"; document.body.appendChild(el); el.onclick = () => el.remove(); }
  el.innerHTML = h + `<div class="tiny dim" style="text-align:right;margin-top:4px">Touchez pour fermer</div>`;
  const W = window.innerWidth, w = Math.min(340, W - 24); el.style.width = w + "px";
  const r = SC.cv.getBoundingClientRect(), cx = r.left + (px != null ? px : (CB.vis[u.uid] || { x: W / 2 }).x) * r.width / SC.w;
  el.style.left = clamp(cx - w / 2, 12, W - w - 12) + "px"; el.style.top = Math.max(8, r.top + 70) + "px";
  clearTimeout(CB.infoT); CB.infoT = setTimeout(() => { const e = $("#cbinfo"); if (e) e.remove(); }, 9000);
}
document.addEventListener("pointerdown", e => { const el = $("#cbinfo"); if (el && !el.contains(e.target) && e.target !== SC.cv) el.remove(); });

// ── Histoire : scène dialoguée avant chaque chapitre ──
function sceneLineHTML([sp, txt]) { const P = SPEAKERS[sp] || SPEAKERS.narr; return P.n ? `<p class="scn"><b style="color:${P.c}">${P.n}</b><br>« ${txt} »</p>` : `<p class="scn lore">${txt}</p>`; }
// ── Mini-cinématiques de l'histoire : décor qui s'anime (lent zoom), bandes noires, carton-titre, portraits, texte qui s'écrit ──
function scenePortrait(sp) {
  const P = SPEAKERS[sp] || SPEAKERS.narr, has = typeof artHas === "function" && artHas("por_" + sp);
  return has ? `<img class="cinepor" src="${artUrl("por_" + sp)}" alt="">` : `<div class="cinepor sil" style="--c:${P.c}"><span>${esc((P.n || "?").replace(/^(Frère|Le|La) /, "")[0])}</span></div>`;
}
function showScene(reg, done, custom) {
  const Sc = custom || SCENES[reg]; if (!Sc) return done && done();
  if (reg) { (S.seenScene = S.seenScene || {})[reg] = 1; save(); }
  const bgk = Sc.bg || (reg && artHas("bg_" + reg) ? reg : "bastion"), old = $("#cine"); if (old) old.remove();
  const el = document.createElement("div"); el.id = "cine";
  el.innerHTML = `<div class="cinebg" style="background-image:url(${artUrl("bg_" + bgk)})"></div><div class="cinevig"></div><div class="cineash"></div><div class="cinebar t"></div><div class="cinebar b"></div>
    <div class="cinetitle"><div class="sub">${esc((Sc.t || "").split(" — ")[0])}</div><div class="main">${esc((Sc.t || "").split(" — ")[1] || "")}</div></div>
    <div class="cinedlg"></div><button class="btn ghost sm cineskip">Passer ⏭</button>`;
  document.body.appendChild(el);
  try { sfx("bell"); } catch (e) { }
  let i = -1, typing = null, full = "", tt = null;
  const end = () => { clearInterval(typing); clearTimeout(tt); el.classList.add("out"); setTimeout(() => { el.remove(); done && done(); }, 600); };
  const show = () => {
    i++; if (i >= Sc.lines.length) return end();
    const [sp, txt] = Sc.lines[i], P = SPEAKERS[sp] || SPEAKERS.narr, narr = !P.n, side = narr ? "" : (Sc._side = Sc._side || {}, Sc._side[sp] = Sc._side[sp] != null ? Sc._side[sp] : Object.keys(Sc._side).length % 2, Sc._side[sp] ? "r" : "l");
    const D = el.querySelector(".cinedlg");
    D.className = "cinedlg in " + (narr ? "narr" : side) + (sp === "voix" ? " voix" : "");
    D.innerHTML = narr ? `<p class="txt"></p>` : `${scenePortrait(sp)}<div class="cinetxt"><b style="color:${P.c}">${esc(P.n)}</b><p class="txt"></p></div>`;
    full = narr ? txt : "« " + txt + " »"; const T = D.querySelector(".txt"); let k = 0; clearInterval(typing);
    typing = setInterval(() => { k += 2; T.textContent = full.slice(0, k); if (k >= full.length) { clearInterval(typing); typing = null; } }, 22);
    if (sp === "voix") { el.classList.add("shake"); setTimeout(() => el.classList.remove("shake"), 600); }
  };
  const next = () => { if (typing) { clearInterval(typing); typing = null; el.querySelector(".cinedlg .txt").textContent = full; return; } show(); };
  el.addEventListener("click", e => { if (e.target.closest(".cineskip")) return end(); next(); });
  tt = setTimeout(() => { el.querySelector(".cinetitle").classList.add("gone"); show(); }, 2300);
  el.querySelector(".cinetitle").addEventListener("click", e => { e.stopPropagation(); clearTimeout(tt); el.querySelector(".cinetitle").classList.add("gone"); show(); });
}
ACT.replayScene = k => showScene(k);
ACT.replayEnd = k => SCENE_END[k] && showScene(null, null, { t: (SCENES[k] ? SCENES[k].t.split(" — ")[0] : "") + " — Épilogue", lines: [["narr", STORY[k] || ""]].concat(SCENE_END[k]), bg: artHas("bg_" + k) ? k : "bastion" });
function scenesCodexHTML() {
  const seen = S.seenScene || {};
  const fin = S.finaleReady || cycleN() ? `<div class="panel" style="padding:12px;margin-top:10px;border-color:#c9a24a"><div class="row sp"><b class="gold">${ico("crown", "#e8c878", 16)} Cycle ${roman(cycleN() + 1)}</b><span class="row" style="gap:4px">${S.finaleReady ? '<button class="btn sm" data-a="showFinale">▶ Fin de l\'histoire</button><button class="btn sm gold" data-a="newCycle">Nouveau cycle</button>' : ""}</span></div><div class="tiny dim">Ennemis de niveau ${recLevel(REGIONS[0].id, 0)} dès le chapitre I · or et expérience +${Math.round((cycleLoot() - 1) * 100)} %</div></div>` : "";
  return fin + Object.keys(SCENES).filter(k => seen[k]).map(k => `<div class="panel" style="padding:12px;margin-top:10px"><div class="row sp"><h3 style="margin:0">${SCENES[k].t}</h3><span class="row" style="gap:4px"><button class="btn sm" data-a="replayScene" data-v="${k}">▶ Revoir</button>${S.prog[k] && S.prog[k].clears && SCENE_END[k] ? `<button class="btn sm ghost" data-a="replayEnd" data-v="${k}">▶ Épilogue</button>` : ""}</span></div>${SCENES[k].lines.map(sceneLineHTML).join("")}${S.prog[k] && S.prog[k].clears && SCENE_END[k] ? `<div class="sep"></div>${SCENE_END[k].map(sceneLineHTML).join("")}` : ""}</div>`).join("") || '<p class="tiny dim">Les dialogues des chapitres apparaîtront ici au fil de l\'aventure.</p>';
}

// ── Tomes d'expérience : réservés aux héros moins aguerris que le plus haut niveau du roster ──
function tomeCap() { return Math.max(1, ...S.heroes.map(h => h.lvl)); }
function tomeHTML(h) {
  const n = S.tomes || 0; if (!n) return "";
  const ok = h.lvl < tomeCap();
  return `<div class="panel" style="padding:10px;margin-top:10px"><div class="row sp"><div><b>${ico("book", "#9ad0ff", 14)} Tomes d'expérience : ${n}</b><div class="tiny dim">${ok ? `Un tome fait gagner un niveau, jusqu'au niveau ${tomeCap()} (le plus haut de votre compagnie).` : "Réservés aux héros d'un niveau inférieur au plus aguerri de la compagnie."}</div></div><button class="btn sm ${ok ? "gold" : "off"}" data-a="readTome" data-v="${h.id}">Lire</button></div></div>`;
}
ACT.readTome = id => { const h = heroById(id); if (!h || !(S.tomes > 0)) return; if (h.lvl >= tomeCap()) return toast("Ce héros est déjà parmi les plus aguerris.", "bad");
  S.tomes--; const need = xpNeed(h.lvl) - h.xp; giveXp(h, Math.max(1, Math.ceil(need / Math.max(.5, 1 + heroPassives(h).filter(p => p.k === "xp").reduce((a, p) => a + p.v, 0))))); sfx("level"); toast(`${esc(h.name)} passe niveau ${h.lvl}.`, "good"); save(); refresh(); };

// ── Équipes enregistrées : 3 compositions (héros, ordre, compagnon) ──
function teamsHTML(E) {
  const T = S.teams = S.teams || [null, null, null];
  return `<div class="row" style="gap:6px;margin-top:8px;align-items:center"><span class="small dim">${ico("banner", "#c8b8a0", 14)} Équipes :</span>${T.map((t, i) => {
    const ok = t && t.party.every(id => heroById(id)), nm = t ? t.party.map(id => { const h = heroById(id); return h ? esc(h.name.split(" ")[0]) : "?"; }).join(", ") : "vide";
    return `<span class="row" style="gap:2px"><button class="btn sm ${ok ? "" : "ghost"}" data-a="teamLoad" data-v="${i}" title="${nm}" ${ok ? "" : "disabled"}>${i + 1}${t ? " · " + nm : ""}</button><button class="btn ghost sm" data-a="teamSave" data-v="${i}" title="Enregistrer la composition actuelle">${ico("plus", "#9a8c7a", 12)}</button></span>`; }).join("")}</div>`;
}
ACT.teamSave = i => { const E = UI.expe; if (!E || !E.party.length) return; (S.teams = S.teams || [null, null, null])[+i] = { party: E.party.slice(), pet: E.pet }; save(); refresh(); toast(`Équipe ${+i + 1} enregistrée.`, "good"); };
ACT.teamLoad = i => { const t = (S.teams || [])[+i]; if (!t) return; const E = UI.expe; E.party = t.party.filter(id => heroById(id)).slice(0, 4); if (t.pet && S.pets.owned.includes(t.pet)) E.pet = t.pet; refresh(); toast(`Équipe ${+i + 1} chargée.`); };

// ── Journal du combat : qui a fait quoi, pour comprendre d'où viennent les dégâts ──
// féminin d'un combattant : classe pour un héros, fiche ou nom pour une créature (« La Mère des Ronces »)
const femU = u => !!u && (u.side === "h" ? CLASS_FEMALE.has(u.cls) : !!(MONSTERS[u.key] || {}).fem || /^(La |Mère |Dame |Reine |Sœur )/.test((MONSTERS[u.key] || {}).n || u.name || ""));
function cbLog(e) {
  const B = CB.B; if (!B || !CB.log) return; const N = id => { const u = unitById(B, id) || [...B.fallen, ...(B.dead || [])].find(x => x.uid === id); return u ? esc(unitShort(u)) : id === "PET" ? (B.pet && B.pet.id ? esc(petName(B.pet.id)) : "Compagnon") : "?"; };
  const side = id => { const u = unitById(B, id) || [...B.fallen].find(x => x.uid === id); return u && u.side === "h" ? "good" : "bad"; };
  let l = null;
  if (e.k === "act") l = `<b class="${side(e.u)}">${N(e.u)}</b> : ${esc(e.sk)}`;
  else if (e.k === "hit" && !e.dot) l = `&nbsp;→ ${N(e.u)} <b>−${e.dmg}</b>${e.crit ? " (critique)" : ""}${CB._thorn === e.u ? " (épines)" : ""}`; // les épines blessent celui qui frappe : le journal le dit
  else if (e.k === "dot") l = `&nbsp;${N(e.u)} −${e.dmg} (${(ST_INFO[e.st] || {}).n || e.st})`;
  else if (e.k === "heal" && e.v > 0) l = `&nbsp;→ ${N(e.u)} <span class="good">+${e.v}</span>`;
  else if (e.k === "miss") l = `&nbsp;→ ${N(e.u)} esquive`;
  else if (e.k === "st") l = `&nbsp;→ ${N(e.u)} : ${(ST_INFO[e.st] || {}).n || e.st}`;
  else if (e.k === "agony") l = `<span class="bad">${N(e.u)} est à l'agonie</span>`;
  else if (e.k === "fall") l = `<span class="bad">${N(e.u)} tombe</span>`;
  else if (e.k === "die") l = `<span class="good">${N(e.u)} est vaincu${femU(unitById(B, e.u) || (B.dead || []).find(x => x.uid === e.u)) ? "e" : ""}</span>`;
  else if (e.k === "pet") l = `<b class="good">${B.pet && B.pet.id ? esc(petName(B.pet.id)) : "Compagnon"}</b> : ${esc(e.sk)}`;
  else if (e.k === "absorb" && e.v > 0) l = `&nbsp;→ ${N(e.u)} bloque ${e.v}`;
  else if (e.k === "riposte") l = `<b class="${side(e.u)}">${N(e.u)}</b> riposte`;
  else if (e.k === "guard") l = `<b class="${side(e.u)}">${N(e.u)}</b> ${e.from ? "protège " + N(e.from) : "protège la ligne"}`;
  else if (e.k === "stunned") l = `<b class="${side(e.u)}">${N(e.u)}</b> perd son tour (Étourdi)`;
  else if (e.k === "revive") l = `<span class="good">${N(e.u)} se relève</span>`;
  else if (e.k === "cheat" || e.k === "resist_death") l = `<span class="good">${N(e.u)} tient bon</span>`;
  else if (e.k === "saved") l = `<span class="good">${N(e.u)} sort de l'agonie</span>`;
  if (e.k === "thorns") CB._thorn = e.u; else if (e.k === "hit" || e.k === "act") CB._thorn = null;
  if (l) { CB.log.push((B.round ? `<span class="tiny dim">T${B.round}</span> ` : "") + l); if (CB.log.length > 300) CB.log.shift(); miniLogRefresh(); const bx = document.getElementById("cblogbox"); if (bx) { const atEnd = bx.scrollHeight - bx.scrollTop - bx.clientHeight < 40; if (bx.querySelector(".dim:only-child")) bx.innerHTML = ""; else bx.insertAdjacentHTML("beforeend", "<br>"); bx.insertAdjacentHTML("beforeend", CB.log[CB.log.length - 1]); if (atEnd) bx.scrollTop = bx.scrollHeight; } }
}
ACT.cbLogShow = () => modal(`<h2>${ico("scroll", "#e8c878")} Journal du combat</h2><div class="small" style="max-height:60vh;overflow:auto;line-height:1.45" id="cblogbox">${(CB.log || []).slice(-150).join("<br>") || '<span class="dim">Rien pour l\'instant.</span>'}</div><div class="tiny dim" style="margin-top:4px">Le journal se remplit en direct pendant le combat.</div><button class="btn sm ghost" style="margin-top:8px" data-a="bugReport">${ico("info")}Signaler un bug</button>`, { mount: m => { const b = m.querySelector("#cblogbox"); if (b) b.scrollTop = b.scrollHeight; } });

// ── Bestiaire : fiche détaillée d'une créature rencontrée ──
function flawHTML(u) { const k = u.key; if (!u.elite || u.boss || !ELITE_FLAW[k]) return ""; const w = ((S.eliteLog || {})[k] || {}).wins || 0; return `<div class="tiny" style="margin-top:3px">${ico("aim", "#ffd27a", 12)} ${w >= FLAW_SEEN ? `<span class="good">${esc(eliteFlawText(k))}</span>` : `<span class="dim">Son défaut se révélera après ${FLAW_SEEN} victoires (${w})</span>`}</div>`; }
function affinityHTML(tags) { const A = affinityOf(tags); if (!A.W.length && !A.R.length) return ""; return `<div class="tiny" style="margin-top:4px">${A.W.length ? `<span class="good">${ico("bolt", "#8ad06a", 11)} Faiblesses : ${A.W.join(", ")}</span>` : ""}${A.W.length && A.R.length ? "<br>" : ""}${A.R.length ? `<span class="bad">${ico("shield", "#e07060", 11)} Résistances : ${A.R.join(", ")}</span>` : ""}</div>`; }
// la fiche d'une créature : 37_986_live_ui.js

// ── Fiche du héros : stress, talents ──
function stressHTML(h) {
  const s = Math.round(h.stress || 0), A = h.affl && AFFLICTIONS[h.affl];
  if (!s && !A) return "";
  if (A && !A.bad) return `<div class="panel" style="padding:10px;margin-top:10px"><b class="good">${ico("star", "#ffd98a", 16)} ${affName(h.affl, h)}</b><div class="small">${gl(A.d.replace(/^Vertu : /, ""))} <span class="dim">Le stress n'a plus de prise sur ${femOf(h) ? "elle" : "lui"}.</span></div></div>`;
  return `<div class="panel" style="padding:10px;margin-top:10px"><div class="row sp"><b>${ico("skull", "#c87a7a", 14)} Stress ${s} / 100</b>${A ? `<span class="tag ${A.bad ? "bad" : "good"}" ${tipAttr(affName(h.affl, h), A.d)}>${affName(h.affl, h)}</span>` : ""}</div><div class="bar" style="margin:4px 0"><i style="width:${s}%;background:linear-gradient(90deg,#6a2a6a,#c03a3a)"></i></div>
    <div class="tiny dim">${A ? gl(A.d) + " " : ""}Le stress monte dans les combats éprouvants (agonies, alliés tombés, gardiens) ; à 100, le héros craque (ou se révèle). Le feu de camp l'apaise ; la Taverne l'efface.</div>${!S.run && needCalm(h) && heroById(h.id) ? `<button class="btn sm gold${S.gold >= calmCost(h) ? "" : " off"}" style="margin-top:8px" data-a="heroCalm" data-v="${h.id}">Une nuit à la Taverne ${costIc({ gold: calmCost(h) })}</button>` : ""}</div>`;
}
function talentsHTML(h) {
  const P = talentPoints(h); if (!P) return "";
  const left = P - talentSpent(h), T = h.talents || {};
  return `<div class="panel" style="padding:10px;margin-top:10px"><div class="row sp"><b>${ico("star", "#e8c878", 14)} Talents</b><span class="small ${left ? "gold" : "dim"}">${left} point${left > 1 ? "s" : ""} à placer ${talentSpent(h) ? `<button class="btn sm ghost" data-a="talentReset" data-v="${h.id}" title="Rendre tous les points (${fmt(talentResetCost(h))} or)">Réinitialiser</button>` : ""}</span></div><div class="tiny dim">Sans limite : un point par niveau après le 14e, un bonus tous les 5 niveaux et 3 par ascension.</div>
    <div class="grid" style="--min:180px;margin-top:6px">${Object.entries(TALENTS).map(([k, X]) => `<div class="card tal" style="cursor:default"><div class="row sp"><b>${ico(X.ic, "#e8c878", 18)} ${X.n}</b><b class="gold">${T[k] || 0}</b></div><div class="tiny dim">${X.d}</div><div class="row talb"><button class="btn sm ${left ? "" : "off"}" data-a="talentAdd" data-v="${h.id}:${k}:1">+1</button>${left >= 5 ? `<button class="btn sm" data-a="talentAdd" data-v="${h.id}:${k}:5">+5</button>` : ""}</div></div>`).join("")}</div></div>`;
}
ACT.talentAdd = v => { const [id, k, n] = v.split(":"), h = heroById(id); if (!h || !talentAdd(h, k, +n || 1)) return toast("Aucun point disponible.", "bad"); sfx("level"); save(); const M = $("#modal"); if (M && !M.hidden && M.querySelector("[data-a=talentAdd]")) heroSheet(h); else refresh(); };
const talentResetCost = h => 200 + talentSpent(h) * 40;
ACT.talentReset = id => { const h = heroById(id); if (!h) return; const c = talentResetCost(h); if (S.gold < c) return toast(`Il faut ${fmt(c)} or.`, "bad"); S.gold -= c; talentReset(h); save(); renderHud(); toast("Talents réinitialisés.", "good"); const M = $("#modal"); if (M && !M.hidden) heroSheet(h); else refresh(); };
function tavernCalmHTML() {
  const hs = S.heroes.filter(needCalm).sort((a, b) => cracked(b) - cracked(a) || (b.stress || 0) - (a.stress || 0));
  return `<h3 style="margin-top:12px">${ico("skull", "#c87a7a", 14)} Se changer les idées</h3><p class="tiny dim">Une nuit à la taverne efface le stress et les défauts qu'il a laissés.</p>${hs.length > 1 ? `<div style="text-align:center;margin:4px 0 8px"><button class="btn sm gold${S.gold >= hs.reduce((a, h) => a + calmCost(h), 0) ? "" : " off"}" data-a="calmHero" data-v="all">Les apaiser tous ${costIc({ gold: hs.reduce((a, h) => a + calmCost(h), 0) })}</button></div>` : ""}${hs.length ? hs.map(h => `<div class="row sp card" style="cursor:default"><div style="flex:1;min-width:0"><b>${esc(h.name)}</b> <span class="small dim">· stress ${Math.round(h.stress || 0)}</span>${cracked(h) ? `<div class="small bad">${affName(h.affl, h)} : ${gl(AFFLICTIONS[h.affl].d)}</div>` : ""}</div><button class="btn sm" data-a="calmHero" data-v="${h.id}">${costIc({ gold: calmCost(h) })}</button></div>`).join("") : '<div class="empty">Personne n\'a besoin de boire pour oublier.</div>'}`;
}
ACT.heroCalm = id => { const h = heroById(id), r = h && calmHero(h); if (!r) return; if (r.err) return toast(r.err, "bad"); sfx("heal"); save(); renderHud(); toast(`${esc(h.name.split(" ")[0])} a les idées claires.`, "good"); if ($("#modal").hidden) refresh(); else heroSheet(h); };
ACT.calmHero = id => { if (id === "all") { const L = S.heroes.filter(needCalm), c = L.reduce((a, h) => a + calmCost(h), 0); if (!L.length) return; if (S.gold < c) return toast("Pas assez d'or pour tous.", "bad"); for (const h of L) calmHero(h); sfx("heal"); save(); renderHud(); toast(`${L.length} héros ont les idées claires.`, "good"); return openBuilding("taverne"); } const h = heroById(id), r = calmHero(h); if (r.err) return toast(r.err, "bad"); sfx("coin"); save(); renderHud(); toast(`${esc(h.name)} a les idées claires.`, "good"); openBuilding("taverne"); };

// ── Colporteur : revendre le butin de l'expédition ──
const sellPrice = it => Math.round((20 + it.tier * 25 + it.rar * 45) * (it.kind === "tr" ? .8 : 1)) + (it.up && typeof upInvested === "function" ? Math.round(upInvested(it).gold * UP_REFUND) : 0);
function shopSellHTML() {
  const L = (S.run && S.run.loot) || []; if (!L.length) return "";
  return `<h3 style="margin-top:12px">${ico("coin", "#e8c060", 14)} Revendre le butin</h3><div class="col">${L.map(it => `<div class="row card" style="cursor:default">${slotHTML(it, "itemInfo", it.id)}<div style="flex:1;min-width:0"><b class="rar${it.rar}">${gearName(it)}</b><div class="tiny dim">${itemLine(it)}</div></div><button class="btn sm" data-a="sellLoot" data-v="${it.id}">+${sellPrice(it)} or</button></div>`).join("")}</div>`;
}
ACT.sellLoot = id => { const run = S.run, i = run.loot.findIndex(x => x.id === id); if (i < 0) return; const it = run.loot[i]; run.loot.splice(i, 1); gemsBack(it); run.gold += sellPrice(it); sfx("coin"); save(); renderHud(); showShop(UI.shopNode); };

// ── Archives : défis de classe ──
function classChCodexHTML() {
  const W = S.classWins || {};
  return `<p class="small dim">Vaincre des gardiens avec une classe dans le groupe : 3, 10 et 25 victoires rapportent de l'or et des éclats.</p><div class="grid" style="--min:230px">${CLASS_IDS.map(c => { const n = W[c] || 0, g = CLASS_GOALS.find(x => x > n); return `<div class="card" style="cursor:default"><b>${CLASSES[c].n}</b><div class="bar xp" style="margin:4px 0"><i style="width:${g ? 100 * n / g : 100}%"></i></div><div class="tiny ${g ? "dim" : "good"}">${n} victoire${n > 1 ? "s" : ""}${g ? ` · prochain palier : ${g}` : " · tous les paliers atteints"}</div></div>`; }).join("")}</div>`;
}
function showLines(title, lines, done) { showScene(null, done, { t: title, lines }); }

// ── Ordre des tours : frise compacte dans un coin (portraits), liste complète au toucher ──
function turnQueue(B) { // reste du tour courant puis estimation du tour suivant (vitesse)
  const now = [], seen = new Set();
  for (let i = Math.max(0, B.turn); i < B.order.length; i++) { const u = unitById(B, B.order[i]); if (u && alive(u) && !seen.has(u)) { now.push(u); seen.add(u); } }
  const next = [...B.heroes, ...B.enemies].filter(alive).sort((a, b) => effSpd(b) - effSpd(a));
  return { now, next };
}
const ordName = u => esc(unitShort(u));
const hud = k => !S.opts.hud || S.opts.hud[k] !== 0;
// mini-portrait : tête du sprite de combat, mise en cache en data URL
// portrait recadré d'après art/faces.json (cadres calculés hors ligne + corrections à la main dans faces_fix.json)
const FACE_URL = {};
const FACE_PX = 128;
function artFace(n, bg) {
  const F = typeof window !== "undefined" && window.ART_FACE ? window.ART_FACE[n] : null, im = F && artImg(n); if (!im) return null;
  if (FACE_URL[n]) return FACE_URL[n];
  try {
    const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, s = F[2] * H, c = document.createElement("canvas"); c.width = c.height = FACE_PX;
    const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.fillStyle = bg; x.fillRect(0, 0, FACE_PX, FACE_PX); if (/^(pet|hero)_/.test(n) && typeof ART_FLIP !== "undefined" && ART_FLIP.has(n)) { x.translate(FACE_PX, 0); x.scale(-1, 1); } x.drawImage(im, F[0] * W - s / 2, F[1] * H - s / 2, s, s, 0, 0, FACE_PX, FACE_PX);
    return FACE_URL[n] = c.toDataURL();
  } catch (e) { return null; }
}
function unitFace(u) {
  if (u.side === "e") { const M = MONSTERS[u.key] || {}, f = artFace("mon_" + (M.art || u.key), "#2a1212"); if (f) return f; } // mini-portrait cadré sur la tête (on ignore les armes levées : on cherche la tête au-dessus du torse)
  CB.faces = CB.faces || {}; const k = u.uid + (u.side === "h" ? ":" + ((CB.vis[u.uid] || {}).lookKey || "") : "");
  if (CB.faces[k]) return CB.faces[k];
  try {
    if (!CB.vis[u.uid]) return null; const sp = unitSprite(u, "idle"); if (!sp || sp.blank || !sp.width) return null; const b = spriteBox(sp); if (!b) return null;
    const W = b.w, H = b.h, d = sp.getContext("2d").getImageData(b.x, b.y, W, H).data, A = (x, y) => d[(y * W + x) * 4 + 3] > 60;
    let sx, sy, s;
    if (u.side === "e" && W <= H * 1.15) { // monstre tourné vers la gauche : la tête est la partie haute et avant (à gauche)
      s = Math.round(Math.min(W, H * (u.sz > 1 ? .34 : .42))); let top = H, left = W;
      for (let y = 0; y < H * .6; y += 2) for (let x = 0; x < W * .62; x += 2) if (A(x, y)) { top = y; break; }
      for (let y = 0; y < H * .6 && top === H; y++) {}
      for (let y = top; y < Math.min(H, top + s); y += 2) for (let x = 0; x < W * .62; x += 2) if (A(x, y)) { if (x < left) left = x; break; }
      sx = Math.max(0, left - s * .12); sy = Math.max(0, top - s * .06);
    } else if (W > H * 1.15) { // bête allongée (tournée vers la gauche) : la tête est devant, en haut à gauche
      s = Math.round(H * .62); let mx = W, top = H; for (let y = 0; y < H * .7; y += 2) for (let x = 0; x < W * .45; x += 2) if (A(x, y)) { if (x < mx) mx = x; if (y < top) top = y; }
      sx = Math.max(0, mx - s * .05); sy = Math.max(0, top - s * .05);
    } else {
      let cx = 0, n = 0; for (let y = Math.round(H * .3); y < H * .65; y += 3) for (let x = 0; x < W; x += 3) if (A(x, y)) { cx += x; n++; } cx = n ? cx / n : W / 2;
      s = Math.round(Math.min(W, H * (u.side === "h" ? .22 : u.sz > 1 ? .3 : .27))); const band = s * .55;
      let top = 0; find: for (let y = 0; y < H * .5; y++) { let c = 0; for (let x = Math.max(0, Math.round(cx - band)); x < Math.min(W, cx + band); x += 2) if (A(x, y)) { if (++c > 3) { top = y; break find; } } }
      let hx = 0, hn = 0; for (let y = top; y < Math.min(H, top + s * .7); y += 2) for (let x = Math.max(0, Math.round(cx - band)); x < Math.min(W, cx + band); x += 2) if (A(x, y)) { hx += x; hn++; }
      const hc = hn ? hx / hn : cx; sx = hc - s / 2; sy = Math.max(0, top - s * .08);
    }
    const c = document.createElement("canvas"); c.width = c.height = 48; const x = c.getContext("2d"); x.fillStyle = u.side === "h" ? "#1a2416" : "#2a1212"; x.fillRect(0, 0, 48, 48);
    x.drawImage(sp, b.x + sx, b.y + sy, s, s, 0, 0, 48, 48);
    return CB.faces[k] = c.toDataURL();
  } catch (e) { console.warn("face", e); return null; }
}
const hudMin = k => !!(S.opts.hudMin && S.opts.hudMin[k]);
ACT.hudMin = k => { S.opts.hudMin = S.opts.hudMin || {}; S.opts.hudMin[k] = hudMin(k) ? 0 : 1; save(); const o = $("#cb-ord"); if (o) o.innerHTML = turnOrderHTML(); miniLogRefresh(); };
function turnOrderHTML() {
  const B = CB.B; if (!B || !B.order || !hud("ord")) return "";
  const { now, next } = turnQueue(B), q = now.concat(next).slice(0, hudMin("ord") ? 1 : 5), pv = CB.preview || new Set();
  const petChip = CB.petOrd && B.pet ? `<span class="h pet now" title="${esc(petName(B.pet.id))}">${(() => { const pf = artFace("pet_" + B.pet.id + (B.pet.evo && artHas("pet_" + B.pet.id + "_evo") ? "_evo" : ""), "#1a2416"); return pf ? `<img src="${pf}" alt="">` : ""; })()}<em>${esc(petName(B.pet.id).split(" ")[0])}</em></span><i>›</i>` : "";
  return `<div class="cbord">${petChip}${q.map((u, i) => { const f = unitFace(u); return `${i ? '<i>›</i>' : ""}<span class="${u.side === "h" ? "h" : "e"} ${i === 0 && !petChip ? "now" : ""} ${pv.has(u.uid) && i < now.length ? "pv" : ""}" data-a="ordPeek" data-v="${u.uid}" title="${esc(u.name)}">${f ? `<img src="${f}" alt="">` : ""}<em>${ordName(u)}</em></span>`; }).join("")}${hudMin("ord") ? "" : '<i class="more" data-a="turnOrder" title="Ordre complet">⋯</i>'}<i class="min" data-a="hudMin" data-v="ord" title="${hudMin("ord") ? "Agrandir" : "Réduire"}">${hudMin("ord") ? "▸" : "◂"}</i></div>`;
}
ACT.ordPeek = id => { const v = V(id), u = U(id); if (!v || !u) return; glowAt(v, u.side === "h" ? "#8ad06a" : "#ff6a4a", 1.3); CB.peek = { id, t: 2 }; popText(id, unitShort(u), "#ffe08a"); };
ACT.turnOrder = () => {
  const B = CB.B; if (!B) return; const { now, next } = turnQueue(B);
  const row = (u, i, cur) => `<div class="row" style="gap:8px;padding:4px 8px;border-radius:4px;cursor:pointer;background:${cur ? "#e8c87822" : "#0006"};border-left:3px solid ${u.side === "h" ? "#5a9a4a" : "#b03a3a"}" data-a="ordPeekClose" data-v="${u.uid}"><b class="tiny" style="width:16px">${i + 1}</b>${unitFace(u) ? `<img src="${unitFace(u)}" style="width:26px;height:26px;border-radius:3px">` : ""}<span style="flex:1" class="small ${u.side === "h" ? "" : "bad"}">${esc(u.name)}${cur ? ' <span class="gold tiny">— joue maintenant</span>' : ""}</span><span class="tiny dim">vitesse ${Math.round(effSpd(u))}</span></div>`;
  modal(`<h2>${ico("hourglass", "#e8c878")} Ordre de passage</h2><p class="tiny dim">Tour ${B.round} : l'ordre suit la vitesse (avec un peu de hasard), recalculé à chaque tour. Ralenti : recule en fin de tour · Hâte : joue juste après l'allié actif · « Retarder » : rejouer en fin de tour. Touchez un nom pour le situer sur la scène.</p>
    <h3>Ce tour-ci</h3><div class="col" style="gap:3px">${now.map((u, i) => row(u, i, i === 0)).join("") || '<p class="tiny dim">Fin du tour.</p>'}</div>
    <h3 style="margin-top:10px">Tour suivant (estimation)</h3><div class="col" style="gap:3px">${next.map((u, i) => row(u, i, false)).join("")}</div>`);
};
ACT.ordPeekClose = id => { closeModal(); ACT.ordPeek(id); };
// mini-journal sous la frise
function miniLogHTML() { if (!hud("log") || !CB.log) return ""; if (hudMin("log")) return `<div class="cbmlog min"><span data-a="hudMin" data-v="log" title="Afficher le journal">${ico("scroll", "#c8b8a0", 12)} Journal ▸</span></div>`; const L = CB.log.slice(-3); return `<div class="cbmlog"><i class="min" data-a="hudMin" data-v="log" title="Réduire">◂</i><div data-a="cbLogShow" title="Journal complet">${L.length ? L.map(l => `<div>${l}</div>`).join("") : '<div class="dim">Journal du combat…</div>'}</div></div>`; }
function miniLogRefresh() { const el = $("#cb-mlog"); if (el) el.innerHTML = miniLogHTML(); }
// aperçu : qui agit encore avant la fin du tour, par rapport à la compétence choisie
function skillPreviewHTML(u, sk) {
  const B = CB.B; if (!B || !hud("ord")) return ""; const { now } = turnQueue(B), rest = now.slice(1), foes = rest.filter(x => x.side === "e");
  CB.preview = new Set(foes.map(x => x.uid)); const o = $("#cb-ord"); if (o) o.innerHTML = turnOrderHTML();
  if (!rest.length) return `<br><span class="tiny dim">Dernier à jouer ce tour.</span>`;
  return `<br><span class="tiny">${foes.length ? `Agissent encore avant la fin du tour : ${foes.map(x => `<b class="bad">${ordName(x)}</b> (${now.indexOf(x) + 1}e)`).join(", ")}` : '<span class="good">Aucun ennemi ne joue plus ce tour.</span>'}</span>`;
}
// ── Expédition : nuit, duo du compagnon ──
function nightToggleHTML(E) {
  if (E.region === "abime" || E.daily || E.rush) return "";
  return `<div class="row" style="margin-top:6px"><button class="btn sm ${E.night ? "gold" : "ghost"}" data-a="toggleNight">${ico("moon", E.night ? "#e8c878" : "#9a8c7a", 14)}Expédition de nuit</button><span class="tiny dim">Lueur réduite, ennemis +15 %, butin et or améliorés, événements de nuit.</span></div>`;
}
ACT.toggleNight = () => { UI.expe.night = !UI.expe.night; refresh(); };
function duoHTML(E) {
  const D = PET_DUOS[E.pet]; if (!D) return "";
  const cl = E.party.map(id => heroById(id) && heroById(id).cls), on = D.cls.some(c => cl.includes(c));
  return `<div class="tiny ${on ? "good" : "dim"}" style="margin-top:4px">${ico("paw", on ? "#8ad06a" : "#9a8c7a", 12)} Duo : ${petName(E.pet)} s'entend avec ${D.cls.map(c => CLASSES[c].n).join(" ou ")} — ${D.d}${on ? " (actif)" : ""}</div>`;
}
// ── Bastion : marchand ambulant ──
ACT.merchant = () => {
  const M = merchantStock();
  modal(`${artHas("por_marchand") ? `<img src="assets/por_marchand.webp" alt="" style="float:right;width:min(160px,32vw);margin:0 0 6px 10px;border-radius:4px">` : ""}<h2>${ico("coin", "#e8c060")} Le marchand ambulant</h2><p class="lore">« Je ne reste qu'un jour. Demain, je serai loin… ou mort. »</p><p class="small">Or : <b class="gold">${fmt(S.gold)}</b> · nouvelle marchandise chaque jour, dont un objet légendaire ou mieux.</p>
    <div class="col">${M.items.map((o, i) => `<div class="row card" style="cursor:default;${o.sold ? "opacity:.45" : ""}">${slotHTML(o.it, "itemInfo", o.it.id)}<div style="flex:1;min-width:0"><b class="rar${o.it.rar}">${gearName(o.it)}</b> <span class="tiny dim">${RARITY[o.it.rar].n}</span><div class="tiny dim">${itemLine(o.it)}</div></div><button class="btn sm ${o.sold || S.gold < o.cost ? "off" : "gold"}" data-a="merchantBuy" data-v="${i}">${o.sold ? "Vendu" : o.cost + " or"}</button></div>`).join("")}</div>${merchantSellHTML()}`);
};
// le marchand rachète aussi l'inventaire (prix plein, filtre par qualité)
function merchantSellHTML() {
  const q = UI.mSellQ == null ? -1 : UI.mSellQ, L = S.inv.filter(it => !it.uniq && (q < 0 || it.rar === q)).sort((a, b) => b.rar - a.rar || b.tier - a.tier);
  const qs = [...new Set(S.inv.map(it => it.rar))].sort((a, b) => a - b);
  return `<h3 style="margin-top:14px">${ico("coin", "#e8c060", 14)} Il rachète aussi <span class="tiny dim">(${S.inv.length} objets dans l'inventaire ; les objets uniques de gardien ne se vendent pas)</span></h3>
    <div class="row" style="gap:4px;flex-wrap:wrap;margin-bottom:6px"><button class="btn sm ${q < 0 ? "gold" : "ghost"}" data-a="mSellQ" data-v="-1">Tout</button>${qs.map(r => `<button class="btn sm ${q === r ? "gold" : "ghost"}" data-a="mSellQ" data-v="${r}"><span class="rar${r}">${RARITY[r].n}</span></button>`).join("")}${q >= 0 && L.length ? `<button class="btn sm" data-a="mSellAll" data-v="${q}">Tout vendre (${L.length}) · ${fmt(L.reduce((a, it) => a + sellPrice(it), 0))} or</button>` : ""}</div>
    <div class="col">${L.slice(0, 60).map(it => `<div class="row card" style="cursor:default">${slotHTML(it, "itemInfo", it.id)}<div style="flex:1;min-width:0"><b class="rar${it.rar}">${gearName(it)}</b> <span class="tiny dim">${RARITY[it.rar].n}</span><div class="tiny dim">${itemLine(it)}</div></div><button class="btn sm" data-a="mSell" data-v="${it.id}">Vendre · ${sellPrice(it)} or</button></div>`).join("") || '<div class="empty">Rien à vendre.</div>'}${L.length > 60 ? `<div class="tiny dim">… et ${L.length - 60} autres (filtrez par qualité).</div>` : ""}</div>`;
}
ACT.mSellQ = v => { UI.mSellQ = +v; ACT.merchant(); };
ACT.mSell = id => { const i = S.inv.findIndex(x => x.id === id); if (i < 0) return; const it = S.inv[i]; S.inv.splice(i, 1); S.gold += sellPrice(it); sfx("coin"); save(); renderHud(); ACT.merchant(); };
ACT.mSellAll = q => { const L = S.inv.filter(it => !it.uniq && it.rar === +q); confirmBox(`Vendre ${L.length} objet${L.length > 1 ? "s" : ""} ${RARITY[+q].n.toLowerCase()}${L.length > 1 ? "s" : ""} pour ${fmt(L.reduce((a, it) => a + sellPrice(it), 0))} or ?`, () => { let g = 0; for (const it of L) { const i = S.inv.indexOf(it); if (i >= 0) { S.inv.splice(i, 1); g += sellPrice(it); } } S.gold += g; sfx("coin"); save(); renderHud(); ACT.merchant(); }, { yes: "Vendre" }); };
ACT.merchantBuy = i => { const r = merchantBuy(+i); if (r.err) return toast(r.err, "bad"); sfx("coin"); save(); renderHud(); toast(`Acheté : <span class="rar${r.ok.rar}">${gearName(r.ok)}</span> — dans l'inventaire de la forge.`, "good"); ACT.merchant(); };
// ── Archives : mémorial ──
function memorialHTML() {
  const G = (S.graves || []).slice().reverse();
  return G.length ? `<p class="small dim">Ici reposent ceux qui ne sont pas revenus.</p><div class="grid" style="--min:240px">${G.map(g => `<div class="card" style="cursor:default"><div class="row" style="gap:6px">${ico("skull", "#9a8c7a", 18)}<b>${esc(g.name)}</b></div><div class="tiny dim">${CLASSES[g.cls] ? CLASSES[g.cls].n : ""} · niveau ${g.lvl}${g.title ? " · " + esc(g.title) : ""}</div><div class="tiny">${esc(g.cause || "Tombé au combat")}${g.where ? "" : ""}</div><div class="tiny dim">${g.runs || 0} expéditions · ${g.kills || 0} ennemis abattus</div>${g.last ? `<p class="tiny" style="margin:4px 0 0;color:#e8c8a0">Ses derniers mots : « ${esc(g.last)} »</p>` : ""}<p class="lore tiny" style="margin:4px 0 0">« ${esc(g.epi || "Le Bastion se souvient.")} »</p></div>`).join("")}</div>` : '<p class="small dim">Le cimetière est vide. Pour l\'instant. (En mode Hardi, les héros tombés y reposent.)</p>';
}
// ── Archives : succès cachés ──
// ── Fiche du héros : titre de vétéran et tenue ──
function vetOutfitHTML(h) {
  const t = h.vet ? `<div class="small" style="margin-top:6px">${ico("crown", "#e8c878", 14)} <b class="gold">${esc(h.name.split(" ")[0])} ${esc(vetTitle(h))}</b> <span class="tiny dim">— ${VET_TITLES[h.vet].d}</span></div>` : `<div class="tiny dim" style="margin-top:6px">${ico("crown", "#9a8c7a", 12)} Titre de vétéran après 10 expéditions (${h.runs || 0}/10).</div>`;
  const o = `<div class="row" style="gap:4px;margin-top:6px"><span class="tiny dim">Tenue :</span>${OUTFITS.map(O => { const ok = outfitOk(h, O.k); return `<button class="btn sm ${(h.outfit || "") === O.k ? "gold" : "ghost"} ${ok ? "" : "off"}" data-a="setOutfit" data-v="${h.id}:${O.k}" title="${ok ? "" : `Défi de classe : ${O.need} gardiens vaincus avec un ${CLASSES[h.cls].n}`}">${ok ? "" : ico("lock", "#9a8c7a", 11)}${O.n}</button>`; }).join("")}</div>`;
  return `<div class="panel" style="padding:10px;margin-top:10px">${t}${o}${bondsHTML(h)}</div>`;
}
ACT.setOutfit = v => { const [id, k] = v.split(":"), h = heroById(id); if (!h || !outfitOk(h, k)) return toast("Tenue pas encore débloquée.", "bad"); h.outfit = k || null; save(); refresh(); };

// ── Trophées, primes, liens, météo, dernier souffle (interface) ──
ACT.trophies = () => {
  const T = S.trophies || {}, ks = Object.keys(T).filter(k => MONSTERS[k]), n = Math.min(15, ks.length);
  modal(`<h2>${ico("trophy", "#e8c878")} Salle des trophées</h2><p class="lore">« Chaque crâne accroché ici est une nuit de moins à craindre. »</p>
    <p class="small">Bonus permanent : <b class="gold">+${n} % de dégâts</b> et <b class="gold">+${n * 2} % d'or</b> (1 % et 2 % par trophée, 15 au plus).</p>
    ${Object.keys(S.goldTrophy || {}).length ? `<p class="small">${ico("trophy", "#ffd27a", 14)} <b class="gold">Trophées dorés (gardiens déchaînés) :</b> ${Object.keys(S.goldTrophy).map(r => regionById(r) ? regionById(r).n : r).join(", ")}</p>` : ""}
    <h3>Objets uniques des gardiens <span class="tiny dim">${Object.keys(S.uniqs || {}).length}/${Object.keys(UNIQ).length}</span></h3><div class="row" style="flex-wrap:wrap;gap:4px;margin-bottom:10px">${Object.keys(UNIQ).map(k => (S.uniqs || {})[k] ? `<span class="tag rar4" title="${esc(MONSTERS[k] ? MONSTERS[k].n : k)}">${ico("crown", "#ffd27a", 11)}${esc(UNIQ[k].n)}</span>` : `<span class="tag" style="opacity:.45">???</span>`).join("")}</div>
    ${ks.length ? `<div class="grid" style="--min:150px">${ks.map(k => `<div class="card" style="cursor:pointer;text-align:center" data-a="monSheet" data-v="${k}">${canvasSlot(k, 130, 130)}<b class="small">${MONSTERS[k].n || MONSTERS[k].name}</b></div>`).join("")}</div>` : '<p class="small dim">Aucun trophée pour l\'instant. Chaque gardien vaincu laisse le sien.</p>'}`,
    { wide: 1, mount: m => fillCanvases(m, (c, k) => paintMon(c, k)) });
};
ACT.bounty = () => {
  const b = bountyOf(); if (!b) return; if (!S.daily.bountySeen) { S.daily.bountySeen = 1; save(); if (typeof renderHud === "function") renderHud(); const r = document.querySelector(".hubrail"); if (r) r.outerHTML = hubRailHTML(); }
  modal(`<h2>${ico("skull", "#e05050")} Prime du jour</h2><p class="lore">Une affiche clouée à la porte, encore humide : « Recherché, mort. »</p>
    <div style="text-align:center">${canvasSlot(b.key, 180, 180)}<div><b class="gold" style="font-size:18px">${esc(bountyName(b))}</b><div class="tiny dim">Élite — se montre une fois sur deux dans les salles d'élite, quel que soit le chapitre.</div>
    <div class="small" style="margin-top:6px">Récompense : <b class="gold">${fmt(b.gold)} or</b> · <b style="color:#c8a0ff">${b.shards} éclats</b></div>
    <div class="small ${b.done ? "good" : "dim"}" style="margin-top:4px">${b.done ? "✔ Prime encaissée. Une nouvelle affiche demain." : "Pas encore abattu. La récompense est versée automatiquement quand vous l'abattez en expédition."}</div></div></div>`,
    { mount: m => fillCanvases(m, (c, k) => paintMon(c, k)) });
};
function bondsHTML(h) {
  const L = heroBonds(h);
  return L.length ? `<div class="small" style="margin-top:6px">${L.map(o => `<span class="tag" ${tipAttr(BOND_T[o.t].n, BOND_T[o.t].d)}>${ico(o.t === "ami" ? "heart" : "sword", o.t === "ami" ? "#8ad06a" : "#e05050", 12)}${BOND_T[o.t].n} : ${esc(o.h.name.split(" ")[0])}</span>`).join(" ")}</div>` : `<div class="tiny dim" style="margin-top:6px">Placés côte à côte pendant ${BOND_N} expéditions, deux héros deviennent amis… ou rivaux.</div>`;
}
function weatherTag(run) { const W = run.weather && WEATHERS[run.weather]; return W ? `<span class="tag" ${tipAttr(W.n, W.d)}>${ico(W.ic, "#9ab8d8", 13)}${W.n}</span>` : ""; }
function bondResultsHTML(res) {
  return (res.bonds || []).map(b => `<div class="reward">${ico(b.t === "ami" ? "heart" : "sword", b.t === "ami" ? "#8ad06a" : "#e05050", 22)}<b>${esc(b.a.split(" ")[0])} et ${esc(b.b.split(" ")[0])} : ${BOND_T[b.t].n}</b></div>`).join("")
    + (res.trophies || []).map(t => `<div class="reward" style="color:var(--gold2)">${ico("trophy", "#e8c878", 22)}<b>Nouveau trophée au Bastion : ${esc(t)}${trophyCount() <= 15 ? " (+1 % de dégâts, +2 % d'or)" : ""}</b></div>`).join("")
    + (res.bounty ? rwLine("skull", "#e05050", "Prime encaissée", `${esc(bountyName(res.bounty))} · +${fmt(res.bounty.gold)} or · +${res.bounty.shards} éclats`) : "");
}

ACT.hudOpt = k => { S.opts.hud = S.opts.hud || {}; S.opts.hud[k] = hud(k) ? 0 : 1; save(); };

// ── Bastion : barre d'icônes compacte (le panneau complet s'ouvre à la demande) ──
function hubRailHTML() {
  const ct = (S.daily.contracts || []), ready = ct.filter(c => c.p >= c.goal && !c.claimed).length, b = bountyOf(), A = advNext();
  const dl = S.daily && !S.daily.done;
  const it = (a, ic, col, lbl, badge, extra = "") => `<button class="hrail" data-a="${a}" ${extra} title="${lbl}">${ico(ic, col, 22)}<span>${lbl}</span>${badge ? `<i>${badge}</i>` : ""}</button>`;
  return `<div class="hubrail">
    ${it("hubPanel", "crown", "#e8c878", "Niv. " + A.l, ready || "", 'data-tipn="Niveau d’aventure" data-tipd="Monte avec les combats, les expéditions et les gardiens vaincus."')}
    ${it("merchant", "coin", "#e8c060", "Marchand", "")}
    ${it("bounty", "skull", b && !b.done ? "#e05050" : "#7a6a5a", "Prime", b && !b.done && !S.daily.bountySeen ? "!" : "")}
    ${it("trophies", "trophy", "#e8c878", "Trophées", "")}
    ${dl ? it("dailyRun", "map", "#e8c878", "Expédition du jour", "") : ""}
  </div>`;
}

// ── Bestiaire par chapitre : vignettes, récit en grand dans la fiche ──
function bestiaryGroups() {
  const G = [], used = new Set();
  for (const r of [...REGIONS, ABYSS]) { const ks = [...r.pool, ...(r.elite || []), r.boss, r.boss2].filter(k => k && MONSTERS[k] && !used.has(k)); ks.forEach(k => used.add(k)); if (ks.length) G.push({ n: (r.sub ? r.sub + " — " : "") + r.n, ks }); }
  const rest = Object.keys(MONSTERS).filter(k => !used.has(k)); if (rest.length) G.push({ n: "Gardiens de la menace et autres horreurs", ks: rest });
  return G;
}
function bestiaryHTML() {
  const [seenN, allN] = colCounts().bestiaire;
  return `<p class="small dim">${seenN} créatures rencontrées sur ${allN}, variantes à part. Touchez une créature connue pour lire son histoire.</p>` + bestiaryGroups().map(g => { const n = g.ks.filter(k => S.seen.monsters[k] != null).length;
    return `<h3 style="margin-top:14px">${esc(g.n)} <span class="tiny dim">${n}/${g.ks.length}</span></h3><div class="grid" style="--min:130px">${g.ks.map(k => { const M = MONSTERS[k], seen = S.seen.monsters[k] != null;
      return `<div class="card ${seen ? "" : "lock"}" style="text-align:center;padding:6px;cursor:${seen ? "pointer" : "default"}" ${seen ? `data-a="monSheet" data-v="${k}"` : ""}>${seen ? canvasSlot("mo:" + k, 116, 116) : monSil(k, 116, 116)}<div class="small" style="margin-top:2px"><b>${seen ? M.n : "???"}</b></div><div class="tiny dim">${seen ? (M.boss ? "Gardien" : M.elite ? "Élite" : "Créature") + " · " + (S.seen.monsters[k] || 0) + " vaincus" : ""}</div></div>`; }).join("")}</div>`; }).join("");
}

// ── Bastion vivant : 37_930_court_ui.js ──

// ── Carte du monde : dessin dans 37_380_wmap_ui.js ──
ACT.mapView = () => { UI.listView = !UI.listView; refresh(); };

// ── Fin de l'histoire : cinématique puis proposition d'un nouveau cycle ──
function showFinale() {
  showScene(null, () => {
    triShow("fin", () => cycleModal("Fin de l'histoire", "La Couronne est rassemblée. Mais la Cendre n'oublie jamais.", "cycleGo", ["closeModal", "Plus tard"])); // le lendemain, en trois tableaux
  }, { t: "Épilogue — La Couronne rassemblée", lines: FINALE, bg: artHas("bg_" + lastChapter()) ? lastChapter() : "bastion" });
}
ACT.newCycle = () => cycleModal(`Cycle ${roman(cycleN() + 2)}`, "La Couronne se tait. Sous le Bastion, quelque chose se retourne dans son sommeil.", "cycleGo", ["closeModal", "Plus tard"]);
ACT.cycleGo = () => { startNewCycle(); save(); closeModal(); go("bastion"); }; // le grand titre : 37_991
ACT.showFinale = () => showFinale();

// ── Entrée du gardien : plan cinématique (portrait, nom, titre, réplique) ──
function bossIntro(bs, ov) {
  return new Promise(res => {
    const I = ov ? [ov.title, ov.q] : (typeof BOSS_INFO !== "undefined" && BOSS_INFO[bs.key]) || ["Gardien", ""], el = document.createElement("div"), lp = S.run && !S.run.duel && !ov && lairPic(S.run.region, bs.key); el.id = "bossin"; if (lp) { el.className = "lair"; el.style.setProperty("--bg", `url(${artUrl(lp)})`); }
    el.innerHTML = frTypo(`<div class="bbars t"></div><div class="bbars b"></div><div class="bi-wrap"><div class="bi-fig"><canvas width="720" height="760" data-cv="bi"></canvas></div><div class="bi-txt"><div class="bi-sub">${ov ? ov.sub : bs.hard ? "Gardien déchaîné" : "Gardien"}</div><div class="bi-name">${esc(bs.name)}</div><div class="bi-title">${esc(I[0])}</div><div class="bi-q">${esc(I[1])}</div></div></div>`); // insécables avant » ! ?
    document.body.appendChild(el); try { sfx("bell"); setTimeout(() => sfx("dark"), 400); } catch (e) { }
    fillCanvases(el, c => paintMon(c, bs.key));
    let done = false; const end = () => { if (done) return; done = true; el.classList.add("out"); setTimeout(() => { el.remove(); res(); }, 450); };
    el.addEventListener("click", end); setTimeout(end, S.opts.quick ? 2200 : 3600);
  });
}
// ── Barre de vie du gardien (repère de phase) ──
let BOSSBAR_K = "";
function bossBarTick() {
  const el = $("#cb-boss"), B = CB.B; if (!el) return; const bs = B && B.enemies.find(e => e.boss && alive(e));
  if (!bs) { if (BOSSBAR_K) { el.innerHTML = ""; BOSSBAR_K = ""; } return; }
  // 31 déc. : la barre reste en place d'un coup à l'autre ; la part arrachée s'efface après un temps (.bb-tr)
  const k = bs.uid + ":" + bs.phaseDone + ":" + (B.round <= 1), p = Math.max(0, bs.hp / bs.hpMax) * 100, hp = Math.ceil(bs.hp);
  if (k !== BOSSBAR_K) { BOSSBAR_K = k; const ph = bs.phase && !bs.phaseDone ? bs.phase.at * 100 : null, rit = el.querySelector(".ritg");
    el.innerHTML = `<div class="bb-name">${esc(bs.name)}${bs.hard ? ' <span class="bad">· enragé</span>' : ""}${bs.phaseDone ? ' <span class="gold">· 2e phase</span>' : ""}</div><div class="bb-bar"><u class="bb-tr" style="width:${p}%"></u><i style="width:${p}%"></i>${ph ? `<b style="left:${ph}%" title="Changement de phase"></b>` : ""}<span></span></div>${B.round <= 1 && (BOSS_INFO[bs.key] || [])[0] ? `<div class="bb-sub">${esc(BOSS_INFO[bs.key][0].split(" — ")[0])}</div>` : ""}`; if (rit) el.appendChild(rit); el._hp = null; }
  if (el._hp === hp) return; el._hp = hp; const br = el.querySelector(".bb-bar"); if (!br) return; br.querySelector("i").style.width = br.querySelector(".bb-tr").style.width = p + "%"; br.querySelector("span").innerHTML = `<em>${hpN(hp)}</em><em>${p > 0 && p < 1 ? "< 1" : Math.round(p)}&nbsp;%</em>`;
}
// ── Météo animée pendant les combats (et neige permanente dans les Cimes) ──
const WX = { p: [], k: "" };
function combatWeather(x, t, dt, stH) {
  const run = S.run; if (!run || S.opts.calm) return; const reg = run.region;
  const kind = run.weather === "pluie" ? "rain" : run.weather === "brouillard" ? "fog" : run.weather === "lune" ? "moon" : reg === "cimes" ? "snow" : reg === "marais" || reg === "cite" ? "mist" : reg === "terres" ? "ash" : "";
  if (!kind) return; const W = SC.w, H = stH || SC.h;
  if (WX.k !== kind) { WX.k = kind; WX.p = []; }
  const N = kind === "rain" ? 160 : kind === "snow" ? 110 : kind === "ash" ? 70 : 0;
  while (WX.p.length < N) WX.p.push({ x: Math.random() * W, y: Math.random() * H, v: .5 + Math.random(), s: Math.random() });
  x.save();
  if (kind === "rain") { x.strokeStyle = "rgba(170,190,220,.32)"; x.lineWidth = 1; x.beginPath(); for (const p of WX.p) { p.y += 900 * p.v * dt; p.x -= 120 * p.v * dt; if (p.y > H) { p.y = -10; p.x = Math.random() * W * 1.2; } x.moveTo(p.x, p.y); x.lineTo(p.x + 4, p.y - 14 * p.v); } x.stroke(); x.fillStyle = "rgba(20,30,50,.12)"; x.fillRect(0, 0, W, H); }
  if (kind === "snow" || kind === "ash") { x.fillStyle = kind === "snow" ? "rgba(235,240,255,.75)" : "rgba(255,150,80,.55)"; for (const p of WX.p) { p.y += (kind === "snow" ? 40 : 25) * p.v * dt; p.x += Math.sin(t * .8 + p.s * 9) * 18 * dt + (kind === "snow" ? -10 : 8) * dt; if (p.y > H) { p.y = -5; p.x = Math.random() * W; } x.beginPath(); x.arc(p.x, p.y, (kind === "snow" ? 1.2 : .9) + p.s * 1.6, 0, 7); x.fill(); } }
  if (kind === "fog" || kind === "mist") { // nappes sombres qui dérivent et s'effacent en douceur aux bords (plus de voile blanc qui surgit)
    for (let i = 0; i < 4; i++) { const span = W * 1.5, u = ((t * (8 + i * 5) + i * span / 4) % span) / span, xx = u * span - W * .25, yy = H * (.45 + i * .14), fade = Math.sin(u * Math.PI);
      const a = (kind === "fog" ? .1 : .055) * fade, g = x.createRadialGradient(xx, yy, 0, xx, yy, W * .45); g.addColorStop(0, `rgba(120,130,135,${a})`); g.addColorStop(1, "rgba(120,130,135,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    if (kind === "fog") { x.fillStyle = "rgba(60,66,70,.1)"; x.fillRect(0, 0, W, H); } }
  if (kind === "moon") { x.fillStyle = `rgba(120,10,10,${.1 + .03 * Math.sin(t * 1.3)})`; x.fillRect(0, 0, W, H); }
  x.restore();
}
// ── Répliques de fin de combat ──
const WIN_BARKS = { boss: ["Il est tombé. Je n'y croyais plus.", "Rentrons. Avant qu'il se relève.", "Encore un fragment arraché à la nuit.", "C'est fini ? C'est vraiment fini ?", "Écoutez. Plus rien ne respire.", "On en parlera encore dans cent ans."], fallen: ["Pas lui… pas comme ça.", "On l'enterrera dignement. Plus tard.", "Je porterai son nom.", "On ne laisse personne ici.", "Ne regardez pas. Avancez."], close: ["C'était moins une…", "Encore un coup et c'était nous.", "Je ne sens plus mes bras.", "Ne me demandez pas comment.", "Cinq minutes. Par pitié."], clean: ["Pas une égratignure.", "Trop facile. Méfiance.", "Ils n'ont rien vu venir.", "Proprement. Comme à l'entraînement.", "C'était tout ?"], any: ["Avançons.", "La lueur faiblit, pressons.", "Ramassez ce qui peut servir.", "Essuyez vos lames. Ce n'est pas fini.", "Encore debout. C'est l'essentiel.", "Un pas de plus vers la sortie."] };
function winBark(B) {
  try { const alive_ = B.heroes.filter(alive); if (!alive_.length) return; const u = pick(alive_), v = CB.vis[u.uid]; if (!v) return;
    const k = B.enemies.some(e => e.boss) || (B.dead || []).some(e => e.boss) ? "boss" : B.fallen.length ? "fallen" : alive_.some(h => h.hp / h.hpMax < .25) ? "close" : alive_.every(h => h.hp / h.hpMax > .92) ? "clean" : "any";
    let say = pick(WIN_BARKS[k]); const gd = (B.dead || []).find(e => e.boss); // accord : « Elle est tombée », « Pas elle »
    if (k === "boss" && gd && femU(gd)) say = say.replace("Il est tombé", "Elle est tombée").replace("qu'il se", "qu'elle se"); if (k === "fallen" && B.fallen[0] && CLASS_FEMALE.has(B.fallen[0].cls)) say = say.replace("Pas lui", "Pas elle");
    CB.txt.push({ id: u.uid + "b", x: v.x, y: v.y - 210 * CB.scale, text: "« " + say + " »", col: "#f0e0c0", big: false, t: 0, life: 2.4, bark: 1 });
  } catch (e) { }
}

// ── Gardien déchaîné d'un chapitre déjà vaincu ──
const hardOk = E => E.region !== "abime" && !E.daily && !E.rush && S.prog[E.region] && S.prog[E.region].clears > 0;
function hardToggleHTML(E) {
  if (!hardOk(E)) return ""; const gt = (S.goldTrophy || {})[E.region];
  return `<div class="row" style="margin-top:6px"><button class="btn sm ${E.hard ? "gold" : "ghost"}" data-a="toggleHard">${ico("skull", E.hard ? "#ff6a4a" : "#9a8c7a", 14)}Gardien déchaîné${gt ? " " + ico("trophy", "#ffd27a", 12) : ""}</button><span class="tiny dim">Gardien +${Math.round((HARD_BOSS.hp - 1) * 100)} % PV, +${Math.round((HARD_BOSS.dmg - 1) * 100)} % dégâts, enragé dès le début. ${gt ? "Trophée doré déjà obtenu." : "Victoire : sa statue de la cour devient dorée."}</span></div>`;
}
ACT.toggleHard = () => { UI.expe.hard = !UI.expe.hard; refresh(); };

// ── Élites : choix du nid, récit de première rencontre, nouvelles après combat, codex ──
ACT.nest = v => { const [c, i, on] = v.split(":").map(Number), run = S.run, n = run.map[c][i]; n.nestOn = on; closeModal(); ACT.node(c + ":" + i); };
function eliteIntro(el) { (S.eliteSeen = S.eliteSeen || {})[el.key] = 1; save(); const I = ELITE_INFO[el.key];
  return bossIntro(Object.assign({}, el, { boss: 0 }), { sub: el.named ? "Élite revenue d'ailleurs" : "Élite", title: I[0], q: I[1] }); }
function eliteNews(run) { const o = run.eliteNews; run.eliteNews = null; if (!o) return []; const t = [], by = {}; // lignes de la fenêtre de victoire : [icône, titre, détail]
  for (const m of o.marks) t.push([ico("trophy", "#ffd27a", 20), `Marque de chasse : ${esc(m)}`, "+10 % de dégâts contre cette élite, pour toujours."]);
  for (const g of o.grudges) (by[g.e] = by[g.e] || []).push(g.h.split(" ")[0]);
  for (const e in by) { const L = by[e], who = L.length > 1 ? L.slice(0, -1).join(", ") + " et " + L[L.length - 1] : L[0]; t.push([ico("skull", "#ff9a7a", 20), `Revanche : ${esc(who)}`, `+20 % de dégâts au prochain combat contre ${lowN(esc(e))}.`]); }
  return t; }
function eliteCodexHTML() {
  const ks = Object.keys(MONSTERS).filter(k => MONSTERS[k].elite && !MONSTERS[k].boss);
  return `<p class="small dim">Les élites rencontrées. Après ${FLAW_SEEN} victoires, leur faiblesse est révélée ; après ${HUNT_N}, vous gagnez une marque de chasse (+10 % de dégâts contre elles).</p><div class="grid" style="--min:250px">${ks.map(k => { const M = MONSTERS[k], L = (S.eliteLog || {})[k] || { wins: 0, met: 0, drops: 0 }, I = ELITE_INFO[k] || ["", "", "", ""], seen = L.met > 0 || (S.seen.monsters[k] != null);
    return `<div class="card ${seen ? "" : "lock"}" style="cursor:${seen ? "pointer" : "default"}" ${seen ? `data-a="monSheet" data-v="${k}"` : ""}><div class="row" style="gap:8px">${seen ? canvasSlot("mo:" + k, 92, 110) : monSil(k, 92, 110)}<div style="flex:1;min-width:0"><b style="font-size:17px">${seen ? M.n : "???"}</b>${huntMark(k) ? ` ${ico("trophy", "#ffd27a", 12)}` : ""}<div class="tiny dim">${seen ? I[0] : ""}</div>
      <div class="tiny">${L.wins} victoire${L.wins > 1 ? "s" : ""} · ${Math.min(L.wins, HUNT_N)}/${HUNT_N} vers la marque</div>${seen && I[2] ? `<div class="tiny">Butin favori : <span class="rar3">${esc(I[2])}</span> (${L.drops} obtenu${L.drops > 1 ? "s" : ""})</div>` : ""}
      <div class="tiny ${L.wins >= FLAW_SEEN ? "good" : "dim"}">${L.wins >= FLAW_SEEN ? "Faiblesse : " + esc(eliteFlawText(k)) : `Faiblesse inconnue (${FLAW_SEEN} victoires)`}</div></div>${seen && itAtlasRect("tr_f_" + k) ? `<div class="elfav${L.drops ? "" : " no"}" title="${esc(I[2])}">${albSprite(k, 54, !L.drops, "tr_f_" + k)}</div>` : ""}</div></div>`; }).join("")}</div>`;
}

// ── Récapitulatif avant un gardien : capacités, phase, faiblesses et conseils de composition ──
function bossAdvice(M) {
  const sk = M.sk || [], has = f => sk.some(f), fx = k => has(x => (x.fx || []).some(f => f.k === k));
  const A = [];
  if (has(x => x.t === "ae")) A.push(["heal", "Frappes de zone : un soigneur de groupe (Prêtresse, Sorcière, Médecin) et des boucliers."]);
  if (fx("bleed") || fx("poison") || fx("burn")) A.push(["cleanse", "Saignements, poison ou brûlures : emportez de quoi purifier (Exorciste, Médecin de peste)."]);
  if (fx("stun")) A.push(["stun", "Étourdissements : la résistance et la Hâte limitent les tours perdus."]);
  if (has(x => x.summon) || M.summon) A.push(["boom", "Il appelle des renforts : prévoyez des dégâts de zone pour nettoyer la ligne."]);
  if (has(x => x.heal)) A.push(["blood", "Il se soigne : concentrez les dégâts et gardez l'ultime pour finir."]);
  if ((M.prot || 0) >= .25) A.push(["pierce", "Très protégé : armure brisée, poison et brûlure contournent sa protection."]);
  if ((M.dodge || 0) >= 14) A.push(["aim", "Il esquive beaucoup : marquez-le et misez sur la précision."]);
  if (M.tags.includes("impie")) A.push(["bless", "Impie : les compétences sacrées (Exorciste, Prêtresse, Chasseur de sorcières) le frappent plus fort."]);
  if (!A.length) A.push(["shield", "Un tank au rang 1 et un soigneur suffisent ; gardez les ultimes pour la seconde phase."]);
  return A;
}
// les trois sceaux du gardien (08_640) : pris = plein ; `run` = on s'apprête à le combattre, un sceau déjà hors d'atteinte le dit
function sealRow(reg, run) { const hd = run ? `<h3 class="slh"><span class="gl" ${tipAttr("Trois sceaux", `Un par façon de vaincre ce gardien, en une ou plusieurs fois. Chacun rapporte ${SEAL_SH} éclat ; les trois, ${SEAL_ALL} éclats de plus et ${Math.round(SEAL_GOLD * 100)} % d'or en plus dans ce chapitre, à jamais.`)}>${sealsFull(reg) ? "Chapitre scellé" : "Ses trois sceaux"}</span></h3>` : ""; return sealsFull(reg) && run ? hd : hd + `<div class="slr">${sealsOf(reg).map((k, j) => { const on = sealHas(reg, j), lost = !on && run && k === "clair" && run.light < SEAL_LIGHT; return `<span class="${on ? "on" : lost ? "lost" : ""}">${ico("seal", "#e05a4a", 26)}<b>${SEALS[k].n}</b><small>${on ? "pris" : lost ? `lueur ${Math.round(run.light)} sur ${SEAL_LIGHT}` : SEALS[k].d(reg)}</small></span>`; }).join("")}</div>`; }
function bossBriefing(run, n, v) {
  const enc = genEncounter(run, n), b = enc.find(e => MONSTERS[e.key] && MONSTERS[e.key].boss) || enc[0]; if (!b) { n.briefed = 1; return ACT.node(v); }
  const M = MONSTERS[b.key], adds = enc.filter(e => e !== b).map(e => MONSTERS[e.key].n), P = runParty().filter(h => !run.fallen.includes(h.id));
  const lv = Math.round(P.reduce((a, h) => a + h.lvl, 0) / Math.max(1, P.length)), rec = typeof recLevel === "function" ? recLevel(run.region, run.threat) : null, gap = rec == null ? 0 : lv - rec;
  const rh = relicHooks(run), hurt = P.filter(h => h.hp != null && h.hp < heroStats(h, rh).hp * .6);
  const mood = rec == null ? "" : gap >= 2 ? `<b class="good">Avantage à votre groupe</b>` : gap >= -1 ? `<b class="gold">Combat équilibré</b>` : gap >= -3 ? `<b class="warnc">Combat difficile</b>` : `<b class="bad">Très dangereux</b>`;
  const O = run.order && ORDERS[run.order], tip = bossAdvice(M).slice(0, 2), LR = !run.raid && !run.duel && LAIRS[lairRegion(run, b.key)]; if (LR) tip.splice(1, 1, [LR.ic, `<b>${LR.o}</b>, dans son antre : ${lairText(LR).replace(/^Le gardien /, "il ").replace(/^La compagnie /, "votre compagnie ")}`]);
  modal(`<div class="bbf"><div class="bbart"${lairPic(run.region, b.key) ? ` style="--bg:url(${artUrl(lairPic(run.region, b.key))})"` : ""}>${canvasSlot("bb", 260, 286)}</div><h2>${esc(M.n)}</h2>
    <p class="bbm">${mood}${rec != null ? `<span>groupe niv ${lv} · conseillé ${rec}</span>` : `<span>groupe niv ${lv}</span>`}</p>
    ${hurt.length ? `<p class="small bad" style="text-align:center;margin:4px 0">${ico("heal", "#e86a5a", 14)} ${hurt.length > 1 ? hurt.length + " héros mal en point" : esc(hurt[0].name.split(" ")[0]) + " est mal en point"} : pensez aux potions en combat.</p>` : ""}
    <div class="bbt">${tip.map(([ic, t]) => `<div>${ico(ic, "#e8c878", 18)}<span>${t}</span></div>`).join("")}</div>
    ${firstRunOnly() || !sealRun(run, n) ? "" : sealRow(run.region, run)}
    ${firstRunOnly() ? "" : `<h3>Votre ordre</h3><div class="bbo">${Object.entries(ORDERS).map(([k, o]) => `<button class="btn sm ${run.order === k ? "gold" : "ghost"}" data-a="setOrder" data-v="${k}|${v}">${o.n}</button>`).join("")}</div><p class="tiny dim" style="text-align:center;min-height:1.4em">${O ? O.d : "Facultatif : un bonus pour ce combat."}</p>`}
    <details class="lmore"><summary>Ses coups${adds.length ? " et son escorte" : ""}</summary>${(M.sk || []).map(sk => `<div class="small" style="margin-top:5px"><b>${sk.n}</b> <span class="tiny dim">${skillText(sk, null)}</span></div>`).join("")}
      ${M.phase ? `<div class="small bad" style="margin-top:6px">Sous ${Math.round(M.phase.at * 100)} % de PV : <i>${esc(M.phase.n)}</i></div>` : ""}${adds.length ? `<div class="small" style="margin-top:6px">Escorte : ${adds.map(esc).join(", ")}</div>` : ""}</details></div>
    <div class="row stickgo" style="justify-content:center"><button class="btn ghost" data-a="closeModal">Plus tard</button><button class="btn main" data-a="bossGo" data-v="${v}">${ico("swords")}Affronter</button></div>`,
    { wide: 1, mount: m => fillCanvases(m, c => paintMon(c, b.key)) });
}
ACT.bossGo = v => { const [c, i] = v.split(":").map(Number), n = S.run && S.run.map[c][i]; if (!n) return; n.briefed = 1; closeModal(); ACT.node(v); };

// ── Astuces contextuelles : la première fois qu'une mécanique apparaît, deux lignes d'explication ──
const HINTS = {
  agony2: ["Dernier souffle", "Deuxième agonie de ce combat. À la troisième, plus rien ne le relèvera : soignez-le, ou laissez un autre prendre les coups."],
  named: ["Élite nommée", "Une élite venue d'un autre chapitre, revenue avec un surnom, +10 % de PV et une attaque de plus."],
  corrupt: ["Créature corrompue", "Menace IV–V : plus de PV et de dégâts, mais un butin plus riche."],
  nest: ["Nid d'élites", "Deux élites d'un coup. Dangereux, mais presque deux fois plus d'or, un objet Épique ou mieux et un éclat en plus."],
  night: ["Expédition de nuit", "Une élite peut surgir en chemin, les ennemis sont 15 % plus forts et la lueur part de 60. En échange : +35 % d'or et de plus belles trouvailles."],
  weather: ["Météo", ""],
  stress: ["Stress", "Chaque combat difficile stresse vos héros. À 100, un héros craque… ou se révèle. Le feu de camp et la Taverne l'apaisent."],
  summon: ["Renforts", "Ce gardien appelle des alliés : nettoyez-les vite avec des attaques de zone."],
  riposte: ["Riposte", "Cette unité contre-attaque quand on la frappe au corps à corps. Les attaques à distance l'évitent."],
};
function hintOnce(k) {
  const H = HINTS[k]; if (!H) return; S.hints = S.hints || {}; if (S.hints[k] || (S.opts && S.opts.noHints)) return; S.hints[k] = 1; save();
  { const m = $("#modal"); if (m && !m.hidden) { S.hints[k] = 0; return setTimeout(() => hintOnce(k), 900); } }
  const t = document.createElement("div"); t.className = "toast hint"; t.style.cssText = "max-width:min(360px,90vw);text-align:left";
  t.innerHTML = `${ico("info", "#e8c878", 14)} <b class="gold">${H[0]}</b><div class="small" style="margin-top:2px">${H[1]}</div>`;
  $("#toasts").appendChild(t); setTimeout(() => t.remove(), 7000);
}
function combatHints(B, node) {
  const run = S.run || {}, E = B.enemies;
  const duo = typeof petDuo === "function" ? petDuo(run) : null; if (duo) for (const u of B.heroes) if (duo.cls.includes(u.cls)) u.duo = 1;
  const said = S.run && S.run.bondSaid; if (S.run) S.run.bondSaid = 1; // liens et duo : annoncés une fois par expédition, les icônes le rappellent ensuite
  if (!said && !CB.port) setTimeout(() => { for (const u of B.heroes) { if (u.bond) popText(u.uid, u.bond === "ami" ? "Amis" : "Rivaux", u.bond === "ami" ? "#8ad06a" : "#e05050"); else if (u.duo) popText(u.uid, "Duo", "#e8c878"); } }, 300);
  for (const u of B.heroes) if (u.revenge) setTimeout(() => { if (CB.B !== B) return; popText(u.uid, "Revanche", "#ffb04a"); const v = CB.vis[u.uid]; if (v && (CB.speed || 1) < 4) { CB.lastBark = SC.t; CB.txt.push({ id: u.uid + "b", x: v.x, y: v.y - 210 * CB.scale, text: "« " + pick(["Toi. Je t'ai cherché partout.", "On n'en avait pas fini.", "Cette fois, c'est toi qui tombes."]) + " »", col: "#ffd0a0", t: 0, life: 2.4, bark: 1 }); } }, 700);
  if (E.some(e => e.named)) hintOnce("named");
  if (E.some(e => e.corrupt)) hintOnce("corrupt");
  if (node && node.nestOn) hintOnce("nest");
  if (run.night) hintOnce("night");
  if (run.weather && WEATHERS[run.weather]) { HINTS.weather = [WEATHERS[run.weather].n, WEATHERS[run.weather].d + " Toute l'expédition."]; hintOnce("weather"); }
  if (E.some(e => (MONSTERS[e.key] || {}).sk && MONSTERS[e.key].sk.some(s => s.summon))) hintOnce("summon");
  if (E.some(e => (e.st || []).some(s => s.k === "riposte"))) hintOnce("riposte");
  if (S.heroes.some(h => (h.stress || 0) >= 30)) hintOnce("stress");
}

// ── Atlas : chaque lieu peint, son histoire, ses habitants, ce que vous y avez accompli ──
function atlasHTML() {
  const regs = REGIONS.concat(typeof ABYSS !== "undefined" && !REGIONS.includes(ABYSS) ? [ABYSS] : []);
  const full = REGIONS.filter(r => sealsFull(r.id)).length, nS = sealCount(), nR = REGIONS.filter(r => sealsOf(r.id).length).length * 3;
  return `<p class="small dim">Les terres de la Couronne, telles que vos chroniqueurs les ont peintes. Un lieu se dévoile dès votre première expédition.</p>${regionsCleared() || nS ? `<p class="small">${ico("seal", "#e05a4a", 20)} Sceaux des gardiens : <b class="gold">${nS}</b> sur ${nR}${full ? ` · ${full > 1 ? `${full} chapitres scellés` : "un chapitre scellé"}` : ""}</p>` : ""}<div class="grid" style="--min:300px">${regs.map(r => { const P = S.prog[r.id] || {}, seen = P.clears || (S.stats.regionRuns || {})[r.id] || regionUnlocked(r.id);
    const img = artHas("bg_" + r.id) ? `${artUrl("bg_" + r.id)}` : null, foes = (r.pool || []).filter(k => MONSTERS[k]).slice(0, 6);
    return `<div class="card" style="cursor:default;padding:0;overflow:hidden;${seen ? "" : "opacity:.5"}">${img && seen ? `<img src="${img}" alt="" style="width:100%;aspect-ratio:16/9;object-fit:cover;display:block">` : `<div style="aspect-ratio:16/9;background:#0a0808;display:flex;align-items:center;justify-content:center">${ico("lock", "#5a4a3a", 28)}</div>`}
      <div style="padding:8px 10px"><b class="gold">${seen ? esc(r.n) : "Terre inconnue"}</b> <span class="tiny dim">${r.sub || ""}${r.lvl ? " · niv " + r.lvl : ""}</span>${seen ? `<div class="small lore" style="margin:4px 0">${esc(r.d || "")}</div>
      ${MONSTERS[r.boss] ? `<div class="tiny">${ico("skull", "#e05050", 12)} Gardien : <b>${(S.beaten || {})[r.boss] || P.clears ? MONSTERS[r.boss].n : "???"}</b></div>` : ""}${P.clears ? lairThumb(r.id, `Son antre · ${(LAIRS[r.id] || { o: "" }).o}`) : ""}${P.clears && PLACE_B[r.id] ? lairThumb(r.id + "_b", PLACE_B[r.id]) : ""}
      ${foes.length ? `<div class="tiny dim">${(() => { const kn = foes.filter(k => (S.seen.monsters || {})[k]), r = foes.length - kn.length; return (kn.length ? "Habitants : " + kn.map(k => MONSTERS[k].n).join(", ") : "") + (r ? (kn.length ? " · " : "") + `${r} créature${r > 1 ? "s" : ""} à découvrir` : ""); })()}</div>` : ""}
      ${P.clears && sealsOf(r.id).length ? sealRow(r.id) : ""}
      <div class="tiny" style="margin-top:2px">${P.clears ? `${ico("trophy", "#e8c878", 12)} Vaincu ${P.clears} fois${P.threat ? " · menace " + roman(P.threat) : ""}` : r.id === "abime" ? `Profondeur record : ${S.abyss.best || 0}` : "Pas encore conquis"}</div>` : ""}</div></div>`; }).join("")}</div>`;
}

// ── Héros légendaires : rares, avec une histoire, ils se présentent à la Taverne après certains exploits ──
const clearsOf = r => ((S.prog[r] || {}).clears || 0);
const LEGENDS = [
  { id: "aldric", cls: "templier", name: "Aldric le Briseur de Peste", cond: () => clearsOf("bourg") >= 3, how: "Vaincre trois fois le Bourg pestiféré.", story: "Il a tenu seul la porte de l'hospice pendant que la peste brûlait la ville. Ses mains tremblent encore, son bouclier jamais." },
  { id: "morwenna", cls: "sorciere", name: "Morwenna des Ronces", cond: () => clearsOf("foret") >= 3, how: "Vaincre trois fois la Forêt des Pendus.", story: "Les pendus de la forêt lui murmurent des recettes. Elle les écoute, et elle répond." },
  { id: "osric", cls: "exorciste", name: "Frère Osric de Saint-Morne", cond: () => clearsOf("catacombes") >= 2, how: "Vaincre deux fois les Catacombes.", story: "Seul survivant de l'abbaye. Il a chassé l'Abbé de sa propre crypte, un psaume à la bouche et un pieu à la main." },
  { id: "isaure", cls: "arbaletriere", name: "Isaure la Noyée", cond: () => clearsOf("marais") >= 2, how: "Vaincre deux fois le Marais des Noyés.", story: "Elle s'est noyée une fois. Le marais l'a recrachée avec une arbalète et une très mauvaise humeur." },
  { id: "gaspard", cls: "chasseur_sorcieres", name: "Gaspard Cendrelame", cond: () => clearsOf("citadelle") >= 1, how: "Vaincre le Roi de Cendres.", story: "Il traquait le Roi bien avant vous. Il ne vous pardonnera jamais de l'avoir eu en premier — mais il vous suivra." },
  { id: "bran", cls: "hallebardier", name: "Bran, dernier de la Garde", cond: () => (S.abyss.best || 0) >= 10, how: "Atteindre la profondeur 10 de l'Abîme.", story: "Dernier hallebardier de la garde royale. Il est descendu dans l'Abîme chercher son roi, et n'en est jamais vraiment remonté." },
  { id: "hugues", cls: "revenant", name: "Ser Hugues l'Inhumé", cond: () => clearsOf("catacombes") >= 4, how: "Vaincre quatre fois les Catacombes.", story: "On l'a enterré trois fois. La troisième, il a gardé la pelle." },
  { id: "ysolde", cls: "pretresse", name: "Mère Ysolde de l'Aube", cond: () => REGIONS.reduce((a, r) => a + clearsOf(r.id), 0) >= 8, how: "Remporter huit chapitres au total.", story: "Elle a béni chaque tombe du Bastion, une à une. Elle dit que les morts l'ont remerciée." },
  { id: "lucien", cls: "menestrel", name: "Lucien aux Cordes Noires", cond: () => clearsOf("terres") >= 1, how: "Vaincre les Terres Brûlées.", story: "Son luth a été taillé dans le gibet d'un roi. Chaque note rappelle un nom que l'on voulait oublier." },
  { id: "ulfgar", cls: "berserker", name: "Ulfgar Mange-Cendres", cond: () => (S.stats.kills || 0) >= 400, how: "Abattre 400 monstres.", story: "Il a avalé les braises d'un bûcher pour prouver qu'il ne craignait rien. Depuis, il fume quand il se met en colère." },
  { id: "selene", cls: "ombre", name: "Sélène Sans-Reflet", cond: () => clearsOf("cite") >= 1, how: "Vaincre la Cité Engloutie.", story: "Aucun miroir ne la montre. Les gardes de la Cité ne l'ont jamais vue venir — ni partir." },
  { id: "ignace", cls: "pyromancien", name: "Maître Ignace le Calciné", cond: () => clearsOf("terres") >= 2, how: "Vaincre deux fois les Terres Brûlées.", story: "Il a mis le feu à son ordre, à sa tour et à sa barbe. Il ne regrette que la barbe." },
  { id: "vorlath", cls: "necromancien", name: "Vorlath le Fossoyeur", cond: () => (S.graves || []).length >= 3, how: "Graver trois noms au Mémorial.", story: "Il connaît le nom de chacun de vos morts. Il prétend qu'ils lui parlent de vous." },
  { id: "thorgrim", cls: "gardien_runes", name: "Thorgrim Grave-Pierre", cond: () => clearsOf("cimes") >= 1, how: "Vaincre les Cimes Gelées.", story: "Il a gravé ses runes sur le flanc de la montagne entière. La montagne a fini par l'écouter." },
  { id: "corvin", cls: "medecin_peste", name: "Docteur Corvin au Bec d'Argent", cond: () => clearsOf("marais") >= 3, how: "Vaincre trois fois le Marais des Noyés.", story: "Il a soigné le Docteur Peste lui-même, avant de comprendre ce qu'il avait sauvé. Il répare son erreur, un patient à la fois." },
  { id: "garance", cls: "templier", name: "Garance du Trône Brisé", cond: () => clearsOf("trone") >= 1, how: "Vaincre le Trône Vide.", story: "Elle a porté la couronne une nuit, le temps de la briser sur son genou." },
];
// Don, qualité et équipement de chaque légende tirés au hasard la première fois qu'elle se présente
const LEGEND_BOONS = Object.keys(TRAITS).filter(k => k.startsWith("lg_"));
function legendRoll(id) {
  S.legendRoll = S.legendRoll || {};
  if (!S.legendRoll[id]) { const r = Math.random(); S.legendRoll[id] = { boon: pick(LEGEND_BOONS), rar: r < .12 ? 5 : 4, lvlB: rint(-2, 1) }; }
  return S.legendRoll[id];
}
// Légende errante : chaque semaine, un héros d'une classe au hasard passe par la Taverne (une seule fois)
const LG_EPI = ["le Maudit", "Sans-Nom", "aux Mille Cicatrices", "Pleure-Sang", "le Dernier Debout", "Main-de-Fer", "des Gibets", "l'Écorché", "Cœur-de-Cendre", "le Parjure", "aux Yeux Pâles", "Porte-Deuil"];
const LG_TALE = ["Il dit venir d'un royaume qui n'existe plus.", "On raconte qu'il a vaincu un gardien seul, et qu'il en garde un os en pendentif.", "Sa tête est mise à prix dans trois provinces. Dans la quatrième, on lui a élevé une statue.", "Il ne dort jamais deux nuits sous le même toit.", "Il paie toujours en pièces d'un autre âge.", "Les chiens refusent d'aboyer sur son passage.", "Il porte au cou les clés d'une prison qu'il a vidée.", "Personne ne l'a vu manger ni rire. Tout le monde l'a vu se battre."];
function wanderLegend() {
  if (REGIONS.reduce((a, r) => a + clearsOf(r.id), 0) < 1) return null;
  const wk = Math.floor(Date.now() / 6048e5), id = "errant_" + wk, R = mkRng(wk * 7919 + 13);
  const cls = R.pick(Object.keys(CLASSES)), fem = CLASS_FEMALE.has(cls);
  let nm = R.pick(fem ? NAMES_F : NAMES_M) + " " + R.pick(LG_EPI);
  if (fem) nm = nm.replace("le Maudit", "la Maudite").replace("le Dernier Debout", "la Dernière Debout").replace("le Parjure", "la Parjure").replace("l'Écorché", "l'Écorchée");
  return { id, cls, name: nm, wander: 1, cond: () => true, how: "", story: R.pick(LG_TALE).replace(/^Il /, fem ? "Elle " : "Il ").replace(/ il /g, fem ? " elle " : " il ") + " (Légende errante : partie à la fin de la semaine.)" };
}
let legendById = id => LEGENDS.find(l => l.id === id) || ((w => w && w.id === id ? w : null)(wanderLegend()));
let legendCost = l => { const lv = Math.max(1, ...S.heroes.map(h => h.lvl)); return { gold: Math.round((900 + lv * 60) * (l && l.wander ? 1.3 : 1)), shards: l && l.wander ? 4 : 3 }; };
let legendsHTML = () => ""; // écrit dans 37_050_legends.js

// ── Fin de chapitre : grande illustration plein écran (décor du chapitre + gardien vaincu) ──
function chapterCard(reg) {
  const R = regionById(reg); if (!R || $("#chapcard")) return; const M = MONSTERS[R.boss];
  const el = document.createElement("div"); el.id = "chapcard";
  el.style.cssText = "position:fixed;inset:0;z-index:120;background:#000;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:pointer;opacity:0;transition:opacity 1.2s";
  el.innerHTML = `${lairPic(reg) ? `<img src="${artUrl(lairPic(reg))}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:none;opacity:.55;animation:kb 14s ease-out forwards">` : ""}
    <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,transparent 20%,#000d 80%)"></div>
    ${M && artHas("mon_" + (M.art || R.boss)) ? `<img src="${artUrl("mon_" + (M.art || R.boss))}" alt="" style="position:absolute;bottom:8%;left:50%;transform:translateX(-50%);height:52%;max-width:80%;object-fit:contain;opacity:.85;animation:bossfade 3.5s ease-out forwards">` : ""}
    <div class="cctt" style="position:relative;text-align:center;padding:20px;margin-bottom:38vh"><div style="font-family:var(--f-title);color:#b8a88a;letter-spacing:.3em;font-size:clamp(13px,2.4vw,16px)">${esc(R.sub || "")}</div>
    <div style="font-family:var(--f-title);color:var(--gold2);font-size:clamp(28px,6vw,54px);text-shadow:0 0 22px #ff7a2a88">${esc(R.n)}</div>
    <div style="font-family:var(--f-title);color:#e8d8b8;letter-spacing:.25em;margin-top:6px">LIBÉRÉ${/^Les /.test(R.n) ? "ES" : /^La /.test(R.n) ? "E" : ""}</div>${M ? `<div class="lore" style="margin-top:10px;font-size:15px">${esc(M.n)} n'est plus.</div>` : ""}</div>
    <div class="tiny dim" style="position:absolute;bottom:14px;width:100%;text-align:center">Touchez pour continuer</div>
    <style>@keyframes kb{from{transform:scale(1.12)}to{transform:scale(1)}}@keyframes bossfade{0%{opacity:.95}100%{opacity:.3}}</style>`;
  document.body.appendChild(el); requestAnimationFrame(() => el.style.opacity = 1); sfx("holy");
  const close = () => { el.style.opacity = 0; setTimeout(() => el.remove(), 900); }; el.onclick = close; setTimeout(close, 9000);
}

// ── Rapport de bogue : capture l'état du jeu (et du combat en cours) dans un fichier à envoyer ──
const BUG_ERRS = [];
if (typeof window !== "undefined") { window.addEventListener("error", e => { BUG_ERRS.push(`${e.message} @ ${(e.filename || "").split("/").pop()}:${e.lineno}`); if (BUG_ERRS.length > 20) BUG_ERRS.shift(); });
  window.addEventListener("unhandledrejection", e => { BUG_ERRS.push("promesse : " + (e.reason && e.reason.message || e.reason)); if (BUG_ERRS.length > 20) BUG_ERRS.shift(); }); }
ACT.bugReport = () => {
  const B = typeof CB !== "undefined" && CB.B, U = u => ({ name: u.name, key: u.key || u.cls, hp: u.hp, hpMax: u.hpMax, st: (u.st || []).map(s => s.k + (s.t != null ? ":" + s.t : "")), agony: !!u.agony, dead: !!u.dead, rank: rankOf(B, u) });
  const rep = { quand: new Date().toISOString(), ecran: UI.screen, appareil: navigator.userAgent, taille: innerWidth + "x" + innerHeight, erreurs: BUG_ERRS.slice(),
    combat: B ? { tour: B.round, heros: B.heroes.map(U), ennemis: B.enemies.map(U), tombes: B.fallen.map(U), pet: B.pet && { id: B.pet.id, evo: B.pet.evo }, journal: (CB.log || []).slice(-60).map(l => String(l).replace(/<[^>]+>/g, "")) } : null,
    expedition: S.run ? { region: S.run.region, seed: S.run.seed, floor: S.run.floor, pos: S.run.pos, meteo: S.run.weather, nuit: S.run.night, serments: S.run.oaths } : null, sauvegarde: S };
  const txt = JSON.stringify(rep), name = "rapport-couronne-" + new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-") + ".json";
  try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); } catch (e) { }
  try { navigator.clipboard && navigator.clipboard.writeText(txt).catch(() => { }); } catch (e) { }
  modal(`<h2>${ico("info", "#e8c878")} Rapport de bug</h2><p class="small">Le rapport contient l'état exact du jeu${B ? " et du combat" : ""}. Selon l'appareil, le fichier <b>${name}</b> a été téléchargé ; sinon, copiez le texte ci-dessous et envoyez-le avec une phrase qui décrit ce que vous voyez.</p>
    <textarea id="bugtxt" readonly style="width:100%;height:120px;font-size:10px;background:#0008;color:#c8b8a0;border:1px solid #ffffff22;border-radius:4px">${esc(txt)}</textarea>
    <div class="row" style="gap:8px;margin-top:6px"><button class="btn sm gold" data-a="bugCopy">${ico("scroll")}Copier le rapport</button><span class="tiny dim">${BUG_ERRS.length ? BUG_ERRS.length + " erreur(s) technique(s) enregistrée(s)." : "Aucune erreur technique enregistrée."}</span></div>`);
};
ACT.bugCopy = () => { const t = $("#bugtxt"); if (!t) return; t.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) { } try { navigator.clipboard && navigator.clipboard.writeText(t.value).then(() => toast("Rapport copié.", "good")).catch(() => { if (ok) toast("Rapport copié.", "good"); else toast("Sélectionnez le texte et copiez-le à la main.", "bad"); }); } catch (e) { } };
