/* ═══════════════════════ Le Bastion : bâtiments et gestion ═══════════════════════ */
const HUBF = { f: 1 }; // portrait : la cour se resserre pour que le feu reste au-dessus du bandeau du chapitre (petits téléphones), mesuré dans 37_930
function hubLayout(w, h) {
  const port = w < h * .9, f = port ? HUBF.f : 1, s = (port ? Math.min(w / 4.2, h / 8) : Math.min(w / 8.5, h / 5.2)) * f;
  const P = (k, fx, fy, k2 = 1) => ({ k, x: fx * w, y: fy * h * f, s: s * k2 });
  // portrait : tout le monde au sol de la cour, en trois rangées (fond → devant)
  return port ? [P("academie", .22, .412, .85), P("menagerie", .78, .412, .85), P("chapelle", .18, .6, .86), P("fonderie", .82, .6, .86), P("porte", .5, .685, 1), P("taverne", .25, .795, .94), P("forge", .75, .795, .94)]
    : [P("academie", .33, .6, .78), P("menagerie", .67, .6, .78), P("chapelle", .1, .8), P("taverne", .27, .82), P("porte", .5, .78, 1.15), P("forge", .73, .82), P("fonderie", .9, .8)];
}
// ménagerie : d'abord les compagnons possédés (l'actif en tête), puis ceux qu'on peut acheter, enfin ceux à débloquer plus tard
function petOrder() {
  const rank = id => id === S.pet ? 0 : S.pets.owned.includes(id) ? 1 : petUnlocked(id) ? 2 : 3;
  const uk = id => PETS[id].legendary ? 1e6 : (PETS[id].unl || [0, 0])[0] * 5 + (PETS[id].unl || [0, 0])[1]; // familiers légendaires : toujours en bas de leur groupe
  return PET_IDS.slice().sort((a, b) => rank(a) - rank(b) || uk(a) - uk(b) || (PETS[a].cost || 0) - (PETS[b].cost || 0));
}
const BLD_CACHE = {};
// nom selon le niveau (la Chapelle en ruine devient Chapelle restaurée puis Cathédrale)
function bldName(k) { const B = BUILDINGS[k], l = (S.bld || {})[k] || 1; return ((B.nl || []).find(([n]) => l >= n) || [0, B.n])[1]; }
function bldTinted(im, lvl, k) { // niveau 1 : bâtiment délabré, assombri ; puis il s'éclaire à chaque amélioration
  const key = k + "|" + lvl + "|" + im.width; if (BLD_CACHE[key]) return BLD_CACHE[key];
  const c = mkCanvas(im.width, im.height), x = c.getContext("2d"); x.drawImage(im, 0, 0);
  const dark = Math.max(0, .2 - (lvl - 1) * .06); if (dark > 0) { x.globalCompositeOperation = "source-atop"; x.fillStyle = `rgba(12,8,14,${dark})`; x.fillRect(0, 0, c.width, c.height); }
  if (lvl >= 4) { x.globalCompositeOperation = "source-atop"; const g = x.createLinearGradient(0, 0, 0, c.height * .5); g.addColorStop(0, `rgba(255,200,110,${Math.min(.06, .02 * (lvl - 3))})`); g.addColorStop(1, "rgba(255,140,60,0)"); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); } // lueur discrète en haut : ne recolore plus l'illustration
  return BLD_CACHE[key] = c;
}
// illustration évolutive : bld_<k>_2 dès le niveau 3, bld_<k>_3 dès le niveau 5 (si peintes)
const bldScale = k => (SC.w < SC.h * .9 ? 1.15 : 1.35) * (k === "porte" ? .85 : 1); // bâtiments agrandis par rapport au décor de la cour (moins en portrait)
// la Porte évolue avec l'histoire : chapitres vaincus 2 / 4 / 6 → bld_porte_2 / _3 / _4 (si peintes)
const porteStage = () => { const n = typeof regionsCleared === "function" && S ? regionsCleared() : 0; return n >= 20 ? 7 : n >= 15 ? 6 : n >= 10 ? 5 : n >= 6 ? 4 : n >= 4 ? 3 : n >= 2 ? 2 : 1; };
function bldArtName(k, lvl) { if (k === "porte") { for (let v = porteStage(); v >= 2; v--) if (artHas("bld_porte_" + v)) return "bld_porte_" + v; return "bld_porte"; } if (k !== "porte") for (const [n, v] of [[10, 5], [8, 4], [5, 3], [3, 2]]) if (lvl >= n && artHas("bld_" + k + "_" + v)) return "bld_" + k + "_" + v; return "bld_" + k; }
// taille affichée d'un bâtiment (sert au dessin et à la zone cliquable / étiquette)
function bldDims(k, s, lvl) {
  const nm = bldArtName(k, lvl), im = artImg(nm) || artImg("bld_" + k); if (!im) return null;
  const grow = k === "porte" ? 1 : .86 + Math.min(lvl, 8) * .035;
  const hh = s * grow * bldScale(k) * (k === "porte" ? 1.62 : k === "academie" ? 2.0 : k === "chapelle" ? 1.9 : 1.3), sc = Math.min(hh / im.height, s * grow * bldScale(k) * (k === "porte" ? 1.5 : k === "chapelle" ? 1.55 : 1.9) / im.width); // la Porte évoluée est plus large : largeur bornée pour ne pas couvrir ses voisins
  return { im, nm, w: im.width * sc, h: im.height * sc };
}
// halo derrière la silhouette : même une ruine se détache du décor ; peint avant tout le monde, sinon il délave les héros qui passent derrière
function bldHalo(x, k, bx, by, s, lvl, t) { const D = k !== "porte" && bldDims(k, s, lvl); if (!D) return; const { w, h } = D; glow(x, bx, by - h * .4, w * (.8 + lvl * .04), "#ff9a4a", .16 + Math.min(lvl, 8) * .02 + Math.sin(t * 2 + bx) * .015); glow(x, bx, by, w * .75, "#ffb060", .1); }
// 31 déc. : chaque bâtiment est réduit une fois pour toutes à sa taille affichée (avant : une image de 1 000 px réduite à chaque image d'animation, et gardée entière en mémoire)
const BLD_FIT = {};
function bldFit(key, w, h, make) {
  const R = SC.dpr || 1, W = Math.max(1, Math.round(w * R)), H = Math.max(1, Math.round(h * R)), e = BLD_FIT[key]; if (e && e.width === W && e.height === H) return e;
  const src = make(), c = mkCanvas(W, H), q = c.getContext("2d"); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = "high"; let s = src, sw = src.width, sh = src.height;
  while (sw > W * 2.2) { const t = mkCanvas(Math.round(sw / 2), Math.round(sh / 2)), y = t.getContext("2d"); y.imageSmoothingQuality = "high"; y.drawImage(s, 0, 0, t.width, t.height); if (s !== src) cvFree(s); s = t; sw = t.width; sh = t.height; } // par moitiés : net, sans scintillement
  q.drawImage(s, 0, 0, W, H); if (s !== src) cvFree(s); for (const z in BLD_CACHE) if (BLD_CACHE[z] === src) { cvFree(src); delete BLD_CACHE[z]; } if (e) cvFree(e); return BLD_FIT[key] = c;
}
function drawBuilding(x, k, bx, by, s, lvl, t) { // bâtiment peint : grandit, s'éclaire et se pare de bannières et de braseros à chaque niveau
  const D = bldDims(k, s, lvl); if (!D) return; const { im, nm, w, h } = D;
  const R = SC.dpr || 1, c = bldFit(k + "|" + nm + "|" + lvl + "|" + im.width + "|" + (typeof prestigeRank === "function" ? prestigeRank() : 0), w, h, () => k === "porte" ? im : bldTinted(im, lvl, nm));
  x.drawImage(c, Math.round((bx - w / 2) * R) / R, Math.round((by - h + s * .04) * R) / R, c.width / R, c.height / R);
}
SCREENS.bastion = {
  title: "Le Bastion", tab: "bastion",
  scene: () => (x, t, dt) => {
    const portBg = SC.w < SC.h * .9 && artHas("bg_bastion_port"); backdrop(artHas("bg_bastion2") ? "bastion2" : "bastion", { align: .9, img: portBg ? "bg_bastion_port" : null, portShift: SC.w < SC.h * .9 && !portBg ? .16 : 0, grade: skyImg, amb: SKIES[skyId()].amb })(x, t, dt);
    const L = hubLayout(SC.w, SC.h);
    // sol de la cour
    x.fillStyle = lgrad(x, 0, SC.h * .5, 0, SC.h, [[0, "rgba(10,8,10,0)"], [1, "rgba(10,8,10,.4)"]]); x.fillRect(0, SC.h * .5, SC.w, SC.h);
    courtDraw(x, L, t, dt); // bâtiments, héros, compagnon, statue et feu, triés par profondeur
    skyOver(x, t, dt);
  },
  html: () => {
    const L = hubLayout(SC.w || innerWidth, SC.h || innerHeight);
    const names = { porte: "La Porte", ...Object.fromEntries(Object.keys(BUILDINGS).map(k => [k, bldName(k)])) };
    const note = k => (k === "taverne" && S.heroes.length < 4) || (k === "fonderie" && (idleBank() >= fonderieRate() || S.fondDay !== dayKey())) || (k === "academie" && S.heroes.some(h => h.lvl >= EVO_LVL && !h.evo)) || (k === "chapelle" && S.heroes.some(isInjured)) || (typeof bldNote === "function" && bldNote(k));
    const ct = S.daily.contracts || [];
    const off = $("#view") ? $("#view").getBoundingClientRect().top : 0;
    return `${typeof pausedRunHTML === "function" ? pausedRunHTML() : ""}${L.map(b => { const D = bldDims(b.k, b.s, b.k === "porte" ? 1 : S.bld[b.k]), hh = D ? D.h * .97 : b.s * bldScale(b.k) * 1.3, ww = D ? Math.max(D.w * .8, b.s) : b.s * 1.3; return `<button class="hot" style="left:${b.x}px;top:${b.y - off - hh}px;width:${ww}px;height:${hh}px" data-a="bld" data-v="${b.k}"><span class="lbl">${note(b.k) ? '<i class="dotn"></i>' : ""}<span class="ln">${names[b.k]}</span>${b.k !== "porte" ? ` <b>${TIER_ROM[S.bld[b.k]]}</b>` : ""}</span></button>`; }).join("")}
    ${UI.hubOpen ? `<div class="panel" style="position:absolute;left:10px;top:6px;width:min(300px,calc(100vw - 20px));padding:10px 12px;max-height:calc(100% - 20px);overflow:auto" id="dailyp">
      <div class="row sp" style="margin-bottom:6px"><b class="small gold">Aventure</b><button class="btn sm ghost" data-a="hubPanel" title="Réduire">${ico("close", "#c8b8a0", 12)}Réduire</button></div>
      ${(() => { const A = advNext(); return `<div class="small" data-tipn="Niveau d'aventure" data-tipd="Monte avec les combats gagnés, les expéditions, les gardiens vaincus et la profondeur de l'Abîme. Il conditionne l'amélioration des bâtiments."><b class="gold">${ico("crown", "#e8c878", 14)} Niveau d'aventure ${A.l}</b><div class="bar xp" style="margin:3px 0 8px"><i style="width:${100 * A.cur / A.need}%"></i></div></div>`; })()}<p class="tiny dim" style="margin:0">Défis du jour et objectifs : bouton Objectifs. Expédition du jour et défi de la semaine : onglet Expédition.</p>

    </div>` : hubRailHTML()}`;
  },
  mount: () => { tutoHint("bastion", "Voici votre Bastion. La <b>Taverne</b> recrute, la <b>Forge</b> arme vos héros, <b>la Porte</b> repart à l'aventure."); },
  resize: () => refresh(),
};
ACT.hubPanel = () => { UI.hubOpen = !UI.hubOpen; try { localStorage.setItem("cc-hubOpen", UI.hubOpen ? "1" : ""); } catch (e) {} refresh(); };
ACT.claimCt = i => { const c = S.daily.contracts[+i]; if (!c || c.claimed || c.p < c.goal) return; c.claimed = 1; S.gold += c.gold; sfx("coin"); toast(`+${c.gold} or`, "good"); save(); refresh(); };
ACT.weekRun = () => { if (!S.week || S.week.done) return; UI.expe = { region: S.week.region, week: 1 }; go("expe"); };
ACT.dailyRun = () => { if (S.daily.done) return; closeModal(); const d = dailyRun(); UI.expe = { region: d.region, daily: d }; go("expe"); };
function tutoHint(k, text) { if (S.tuto[k]) return; S.tuto[k] = 1; const sc = UI.screen, go2 = () => { if (!S || !S.tuto) return; if (UI.screen !== sc) { S.tuto[k] = 0; return; } /* déjà parti ailleurs : ce sera pour la prochaine fois */ const m = $("#modal"); if (m && !m.hidden) return setTimeout(go2, 900); toast(`${ico("info", "#e8c878")} ${text}`, "hint"); }; setTimeout(go2, 700); }
ACT.bld = k => { if (k === "porte") { sfx("door"); go("expe"); return; } sfx("open"); openBuilding(k); };
function advBonusText(k) { const A = advA(); if (!A) return "Gagnez des niveaux d'aventure pour renforcer ce bâtiment.";
  return { taverne: `+${Math.floor(A / 10)} recrue${Math.floor(A / 10) > 1 ? "s" : ""} · recrues +${Math.floor(A / 3)} niveaux`, forge: `meilleures qualités à la fabrication · améliorations −${Math.round(Math.min(.3, .01 * A) * 100)} %`, chapelle: `+${Math.floor(A / 12)} potion${Math.floor(A / 12) > 1 ? "s" : ""} · soins −${Math.round(Math.min(.4, .01 * A) * 100)} %`, academie: `rang de compétence +${Math.floor(A / 15)}`, menagerie: `expérience des compagnons +${3 * A} %`, fonderie: `production +${8 * A} % (et ×${fondHeroMul().toFixed(1)} selon le meilleur héros) · réserve +${Math.floor(A / 5)} h · dîme ×${(1 + A / 10).toFixed(1)}` }[k] || ""; }
function bldFooter(k) {
  const B = BUILDINGS[k], c = bldCost(k), l = S.bld[k];
  const adv = `<div class="tiny" style="margin-top:6px">${ico("star", "#e8c878", 12)} <b>Bonus d'aventure</b> (niveau ${advLevel()}) : <span class="gold">${advBonusText(k)}</span></div>`;
  const next = { taverne: `Caserne : ${capTxt(ROSTER_CAP[Math.min(5, l + 1)])} héros · ${3 + l} recrues mieux aguerries`, forge: `Palier d'armure ${l + 1} · amélioration jusqu'à +${(l + 1) * 2}`, chapelle: `${3 + l} potions par expédition · soins moins chers`, academie: `Rang de compétence maximal ${l + 1}`, menagerie: `${capTxt(PET_CAP[Math.min(5, l + 1)])} compagnons`, fonderie: `${fmt(fonderieRateAt(l + 1))} or/h, réserve ${FOND_CAP[Math.min(10, l + 1)] + Math.floor(advA() / 5)} h, dîme : ${(t => `${t.shards} éclats, ${t.essence} ess., ${t.fer} fer, ${t.cendre} cendre`)(fondTithe(l + 1))}` }[k];
  return adv + `<div class="sep"></div><div class="row sp"><div><b>${bldName(k)}</b> <span class="gold">niveau ${l}</span>${c ? `<div class="small dim">Niveau ${l + 1} : ${next}</div><div class="tiny ${bldAdvOk(k) ? "good" : "bad"}">Niveau d'aventure ${bldAdvReq(k)} requis (actuel : ${advLevel()})${k === "forge" ? ` — ou un héros de niveau ${TIER_LVL[l + 1] || "—"}${forgeHeroOk() ? " ✓" : ""}` : ""}</div>` : '<div class="small good">Niveau maximal</div>'}</div>${c ? `<button class="btn gold sm ${canPay(c) && bldAdvOk(k) ? "" : "off"}" data-a="upBld" data-v="${k}">${ico("up")}${c.gold} ${ico("coin", "#e8c060")}${c.shards ? ` ${c.shards} ${ico("shard", "#c090ff")}` : ""}</button>` : ""}</div>`;
}
ACT.upBld = k => { const r = upgradeBld(k); if (r.err) return toast(r.err, "bad"); sfx("forge"); toast(`${bldName(k)} : niveau ${S.bld[k]} !`, "good"); save(); renderHud(); if (UI.screen === "bastion") refresh(); /* étiquettes du Bastion à jour */ const L = (BLD_SCENES[k] || {})[S.bld[k]]; if (L) showLines(`${typeof bldName === "function" ? bldName(k) : BUILDINGS[k].n} — niveau ${S.bld[k]}`, L, () => openBuilding(k)); else openBuilding(k); };
function openBuilding(k, tab) {
  const B = BUILDINGS[k]; let body = "";
  UI.bldTab = tab || (UI._bldLast === k ? UI.bldTab : "") || ""; UI._bldLast = k; // un autre bâtiment repart sur son onglet par défaut
  if (k === "taverne") {
    const tb = ["rec", "leg", "quest"].includes(UI.bldTab) ? UI.bldTab : "rec"; UI.tavTab = tb;
    const head = `<div class="tabs"><button class="btn sm ${tb === "rec" ? "on" : ""}" data-a="bldTab" data-v="taverne:rec">${ico("helm")}Recrues (${S.recruits.length})</button><button class="btn sm ${tb === "leg" ? "on" : ""}" data-a="bldTab" data-v="taverne:leg">${ico("crown")}Légendes</button><button class="btn sm ${tb === "quest" ? "on" : ""}" data-a="bldTab" data-v="taverne:quest">${ico("scroll")}Contrats & quêtes</button></div>`;
    if (tb === "leg") body = head + `<p class="lore">Au fond de la salle, les tables des héros dont on chante encore le nom.</p>${typeof legendsHTML === "function" ? legendsHTML() : ""}`;
    else if (tb === "quest") body = head + `<p class="lore">Le tableau des contrats, cloué près du comptoir. Chaque tâche remplie se paie comptant.</p>`;
    else body = head + `<p class="lore">Une odeur de bière tiède et de sang séché. Des âmes perdues attendent un capitaine.</p>${S.heroes.some(cracked) ? tavernCalmHTML() : ""}<p class="small" style="margin-top:12px">Caserne : <b>${S.heroes.length}${rosterMax() === Infinity ? "" : "/" + rosterMax()}</b> héros.</p>
    <div class="grid" style="--min:170px">${S.recruits.map((h, i) => { const C = CLASSES[h.cls], c = recruitPrice(i); return `<div class="card reccard" data-a="recruitInfo" data-v="${i}" title="Voir la fiche" style="text-align:center">${canvasSlot("r:" + i, 150, 188)}<span class="cardi">${ico("info", "#c8a868", 15)}</span><h3 style="margin:2px 0">${esc(h.name)}</h3><div class="petl"><b style="color:${ROLES[C.role].c}">${ROLES[C.role].n}</b> · ${h.evo ? CLASSES[h.cls].evos[h.evo].n : C.n} · niv&nbsp;${h.lvl}</div><p class="tiny" style="min-height:30px;margin-bottom:2px">${h.traits.map(t => `<span class="${TRAITS[t].good ? "good" : "bad"}" ${tipAttr(TRAITS[t].n, TRAITS[t].d)}>${TRAITS[t].n}</span>`).join(" · ")}</p><div class="tiny dim" style="margin-bottom:6px">${h.skills.map(k => skillDef(h, k).n).join(" · ")}</div><div class="row" style="justify-content:center;gap:4px"><button class="btn sm" data-a="recruit" data-v="${i}">${c === 0 ? "Recruter · gratuit" : "Recruter · " + fmt(c) + " " + ico("coin", "#e8c060")}</button></div></div>`; }).join("") || '<div class="empty">Plus personne. Revenez après une expédition.</div>'}</div>
    <div class="row" style="margin-top:10px"><button class="btn ghost sm" data-a="reroll">${ico("dice")}Nouvelles recrues ${costIc({ gold: 40 + S.bld.taverne * 20 })}</button><span class="small dim">La liste change aussi après chaque expédition.${CLASS_IDS.every(classUnlocked) ? "" : ` Classes débloquées : ${CLASS_IDS.filter(classUnlocked).length} sur ${CLASS_IDS.length}.`}</span></div>${S.heroes.some(cracked) ? "" : tavernCalmHTML()}`; // un héros à bout passe avant les recrues
  }
  if (k === "forge") {
    const tabs = ["craft", "inv", "tr", "up", "sets", "gems"]; const tb = tabs.includes(UI.bldTab) ? UI.bldTab : "craft";
    const head = `<div class="tabs"><button class="btn sm ${tb === "craft" ? "on" : ""}" data-a="bldTab" data-v="forge:craft">${ico("anvil")}Forger</button><button class="btn sm ${tb === "inv" ? "on" : ""}" data-a="bldTab" data-v="forge:inv">${ico("chest")}Inventaire (${S.inv.length})</button><button class="btn sm ${tb === "tr" ? "on" : ""}" data-a="bldTab" data-v="forge:tr">${ico("ring")}Bibelots (${S.inv.filter(it => it.kind === "tr").length})</button><button class="btn sm ${tb === "up" ? "on" : ""}" data-a="bldTab" data-v="forge:up">${ico("up")}Améliorer</button><button class="btn sm ${tb === "sets" ? "on" : ""}" data-a="bldTab" data-v="forge:sets">${ico("link")}Panoplies</button><button class="btn sm ${tb === "gems" ? "on" : ""}" data-a="bldTab" data-v="forge:gems">${ico("gem")}Gemmes (${Object.values(S.gems || {}).reduce((x, y) => x + y, 0)})</button></div>`;
    if (tb === "craft") {
      const cls = UI.forgeCls && S.heroes.some(h => h.cls === UI.forgeCls) ? UI.forgeCls : (S.heroes[0] || {}).cls;
      const owned = [...new Set(S.heroes.map(h => h.cls))];
      body = head + `<p class="lore">L'enclume chante. Plus la forge est grande, plus l'acier est noble, et plus vos héros sont redoutables.</p>
      <div class="row">${owned.map(c => `<button class="btn sm ${c === cls ? "on gold" : "ghost"}" data-a="forgeCls" data-v="${c}">${CLASSES[c].n}</button>`).join("")}</div>
      <div class="grid" style="--min:330px;margin-top:10px">${Array.from({ length: TIER_MAX }, (_, i) => i + 1).filter(t => UI.forgeAll || t <= S.bld.forge + 1).map(t => { const c = craftCost(t), lock = t > S.bld.forge; return `<div class="card ${lock ? "lock" : ""}" style="cursor:default"><div class="row">${t >= 6 ? Object.keys(CLASSES[cls].evos).map(k => `<span data-a="tierZoom" data-v="${cls}:${t}:${k}" style="cursor:zoom-in">${canvasSlotHD("tier:" + cls + ":" + t + ":" + k, 60, 95)}</span>`).join("") : `<span data-a="tierZoom" data-v="${cls}:${t}" style="cursor:zoom-in">${canvasSlotHD("tier:" + cls + ":" + t, 76, 95)}</span>`}<div style="flex:1"><h3>${TIER_N[t]} ${lock ? ico("lock", "#9a8c7a", 14) : ""}</h3><div class="tiny gold">Héros niveau ${TIER_LVL[t]}+</div><div class="tiny dim">${t >= 6 ? GEAR_NAMES[cls].wpn[4] : GEAR_NAMES[cls].wpn[t - 1] + " · " + GEAR_NAMES[cls].arm[t - 1]}</div><div class="tiny" style="margin-top:4px">${costIc(c)}</div></div></div>${lock ? `<p class="tiny dim">Forge niveau ${t} requise</p>` : `<div class="row" style="margin-top:6px"><button class="btn sm ${canPay(c) ? "" : "off"}" data-a="craft" data-v="${cls}:wpn:${t}">${ico("weapon")}Arme</button>${t >= 6 ? Object.entries(CLASSES[cls].evos).map(([k, E]) => `<button class="btn sm ${canPay(c) && S.heroes.some(h => h.cls === cls && h.evo === k) ? "" : "off"}" data-a="craft" data-v="${cls}:arm:${t}:${k}" ${S.heroes.some(h => h.cls === cls && h.evo === k) ? "" : 'title="Faites d\'abord évoluer un héros dans cette voie"'}>${ico("armor")}<span>Armure<small class="btnsub">${E.n}</small></span></button>`).join("") : `<button class="btn sm ${canPay(c) ? "" : "off"}" data-a="craft" data-v="${cls}:arm:${t}">${ico("armor")}Armure</button>`}</div>`}</div>`; }).join("")}</div>${TIER_MAX > S.bld.forge + 1 ? `<button class="btn ghost sm" style="margin-top:8px;width:100%" data-a="forgeAll">${UI.forgeAll ? "▾ Masquer les paliers à venir" : `▸ Paliers à venir (${TIER_MAX - S.bld.forge - 1})`}</button>` : ""}`;
    } else if (tb === "tr") { body = head + trTabHTML(); } else if (tb === "up") { body = head + `<p class="lore">Tout ce qui rend un objet plus fort : enchantement de l'effet unique, amélioration de l'équipement porté, transfert.</p>` + (typeof enchantBarHTML === "function" ? enchantBarHTML() : ""); } else if (tb === "gems") { body = head + gemsTabHTML(); } else if (tb === "sets") { body = head + setsTabHTML(); } else {
      const junk = S.inv.filter(it => !itemUseful(it) && !itemFuture(it));
      body = head + (S.inv.length ? `<div class="invtop"><button class="btn sm" data-a="autoEquip">${ico("armor")}Équiper au mieux</button><button class="btn sm ${junk.length ? "gold" : "ghost"}" data-a="salvAll">${ico("iron")}Recycler${junk.length ? ` (${junk.length})` : ""}</button></div>` : "") + invList();
    }
  }
  if (k === "chapelle") {
    const inj = S.heroes.filter(isInjured);
    body = `<p class="lore">Les cierges ne s'éteignent jamais ici. Les blessés reprennent des forces, lentement.</p><p class="small">Potions par expédition : <b>${potionMax()}</b>. Les blessés guérissent seuls avec le temps ; ils peuvent aussi partir blessés, à 50 % de leurs PV.</p>
    ${inj.length ? inj.map(h => { const c = Math.round(healCost(h) * (1 - Math.min(.6, (S.bld.chapelle - 1) * .1)) * (1 - Math.min(.4, .01 * advA()))); const m = Math.ceil((h.injured - Date.now()) / 60000); return `<div class="row sp card" style="cursor:default">${canvasSlot("h:" + h.id, 56, 56)}<div style="flex:1"><b>${esc(h.name)}</b> <span class="small dim">· ${heroTitle(h)} niv ${h.lvl}</span><div class="small bad">Blessé · guéri dans ${m} min</div></div><button class="btn sm" data-a="heal" data-v="${h.id}">${ico("heal")}${costIc({ gold: c })}</button></div>`; }).join("") : '<p class="lore small" style="text-align:center">Aucun blessé. Que la lumière vous garde.</p>'}${chapelMarksHTML()}`;
  }
  if (k === "academie") {
    const evo = S.heroes.filter(h => h.lvl >= EVO_LVL && !h.evo);
    body = `<p class="lore">Des livres, des maîtres d'armes fatigués, et des leçons écrites dans le sang.</p><p class="small">Rang maximal des compétences : <b>${skillRankMax()}</b>, +1 tous les 10 niveaux du héros (chaque rang : +10 % d'efficacité, +5 % après le rang V). Améliorez les compétences depuis la fiche de chaque héros.</p>
    ${evo.length ? `<h3>Prêts à évoluer</h3>${evo.map(h => `<div class="row sp card" data-go="hero" data-arg="${h.id}">${canvasSlot("h:" + h.id, 56, 56)}<div style="flex:1"><b>${esc(h.name)}</b> <span class="small dim">· ${CLASSES[h.cls].n} niv ${h.lvl}</span><div class="small gold">Peut devenir ${Object.values(CLASSES[h.cls].evos).map(e => e.n).join(" ou ")}</div></div>${ico("up", "#e8c878")}</div>`).join("")}` : `<p class="small dim">Au niveau ${EVO_LVL}, chaque héros choisit une voie : deux évolutions par classe, chacune avec ses compétences, son ultime et son apparence. Au niveau ${APEX_LVL}, il atteint son apogée.</p>`}`;
  }
  if (k === "menagerie") {
    { const tab = ["mine", "dps", "soutien", "tank", "soin", "all"].includes(UI.bldTab) ? UI.bldTab : "mine", card = id => { const P = PETS[id], own = S.pets.owned.includes(id), un = petUnlocked(id), ev = petEvolved(id), l = petLvl(id); const act = S.pet === id, evo = own && !ev && (typeof LEGEND_PET_DEF !== "undefined" && LEGEND_PET_DEF[id] ? lpDone(LEGEND_PET_DEF[id].ev()) : l >= PET_EVO_LVL);
      return `<div class="card petc ${act ? "sel" : ""} ${!un ? "lock" : ""}" data-a="petInfo" data-v="${id}" title="Voir ses compétences">${canvasSlot("p:" + id + ":" + (ev ? 1 : 0), 170, 120)}<span class="cardi">${ico("info", "#c8a868", 15)}</span><h3>${petName(id)}</h3><div class="petl"><b style="color:${ROLES[P.role].c}">${ROLES[P.role].n}</b>${own ? ` · niv ${l}` : un ? ` · arrive niv ${Math.max(1, Math.round(petLvl(S.pet || id) * .6))}` : ""}</div><p class="tiny dim">${ev ? P.evo.d : P.d}</p>${own ? `<div class="bar xp"><i style="width:${100 * (S.pets.xp[id] || 0) / petXpNeed(l)}%"></i></div>` : ""}<div class="peta">${own ? (act ? '<span class="gold">Vous accompagne</span>' : `<button class="btn sm" data-a="setPet" data-v="${id}">Emmener</button>`) + (evo ? `<button class="btn gold sm" data-a="evoPet" data-v="${id}">Évoluer</button>` : "") : un ? `<button class="btn sm" data-a="adopt" data-v="${id}">Adopter · ${fmt(P.cost)} ${ico("coin", "#e8c060", 13)}</button>` : `<span class="tiny dim">${ico("lock", "#9a8c7a", 12)} ${petUnlockText(id) || "À découvrir"}</span>`}</div></div>`; };
      const list = petOrder().filter(id => tab === "all" ? true : tab === "mine" ? S.pets.owned.includes(id) : PETS[id].role === tab);
      const tb = (k2, n) => `<button class="btn sm ${tab === k2 ? "gold" : "ghost"}" data-a="petTab" data-v="${k2}">${n}</button>`;
      body = `<p class="lore">Grognements, plumes et yeux luisants dans le noir. Un seul compagnon vous suit en expédition.</p><div class="row" style="gap:4px;flex-wrap:wrap;margin-bottom:8px">${tb("mine", "Les miens " + S.pets.owned.length + (petCap() > 900 ? "" : "/" + petCap()))}${["dps", "soutien", "tank", "soin"].map(r => tb(r, ROLES[r].n + " " + petOrder().filter(id => PETS[id].role === r && S.pets.owned.includes(id)).length + "/" + petOrder().filter(id => PETS[id].role === r).length)).join("")}${tb("all", "Tous")}</div><div class="grid" style="--min:200px">${list.map(card).join("") || `<div class="empty">Aucun compagnon ici.</div>`}</div><p class="small dim">Évolution au niveau ${PET_EVO_LVL} : 600 or, 4 essences, 1 éclat. Capacité : ${capTxt(petCap())} compagnons (illimitée au niveau maximal). Les compagnons montent de niveau sans limite : chaque niveau renforce dégâts, soins, boucliers et bonus.</p>`; }
  }
  if (k === "fonderie") {
    const b = idleBank();
    body = `<p class="lore">Les âmes des morts brûlent ici, et leur chaleur se change en or. Elle travaille même quand vous dormez.</p><div class="row sp card" style="cursor:default"><div><div class="small dim">Réserve</div><div style="font-size:28px;font-family:var(--f-head)" class="gold">${fmt(b)} or</div><div class="small dim">${fmt(fonderieRate())} or par heure · réserve pleine en ${fonderieCap()} h</div></div><button class="btn ${b >= fonderieRate() / 2 ? "main glow" : b > 0 ? "" : "off"}" data-a="fondCollect">${ico("coin")}Récolter</button></div>${(() => { const t = fondTithe(), got = S.fondDay === dayKey(); return `<div class="row sp card" style="cursor:default;margin-top:6px"><div><div class="small"><b>Dîme du jour</b></div><div class="tiny dim">${t.shards} éclats · ${t.essence} essence · ${t.fer} fer · ${t.cendre} cendre — grandit avec la Fonderie et le niveau d'aventure</div></div><button class="btn sm ${got ? "off" : "gold glow"}" data-a="tithe">${got ? "Reçue" : "Recevoir"}</button></div>`; })()}`;
  }
  modal(`<h2>${ico(B.ic, "#e8c878")} ${bldName(k)}</h2>${body}${bldFooter(k)}`, { wide: 1, mount: m => fillCanvases(m, (c, id) => { const p = id.split(":"); if (p[0] === "r") paintHero(c, S.recruits[+p[1]], true); if (p[0] === "lg") { const L = legendById(p[1]); if (L) paintHero(c, legendAs(L), true); } if (p[0] === "h") paintHero(c, heroById(p[1])); if (p[0] === "p") paintPet(c, p[1], p[2] === "1"); if (p[0] === "tier") { const x = c.getContext("2d"); const LL = { cls: p[1], tier: +p[2], wtier: +p[2], evo: p[3] || null, skin: SKINS[1], hair: 1, hairCol: HAIRCOL[1], beard: 0 }, sp = heroSprite(LL, {}, 0, c.width / 230 * 1.2); if (!sp.blank) heroFit(c, sp, LL); /* cadré sur le corps (29 nov.) */ } if (p[0] === "it") paintItem(c, findItem(p[1])); }) });
  UI.bldOpen = k; UI.inBld = true;
  { const sv = UI.bldScroll, bx = $("#modal .box"); if (sv && sv.k === k && bx && Date.now() - sv.at < 600000) { bx.scrollTop = sv.top; requestAnimationFrame(() => { bx.scrollTop = sv.top; }); } UI.bldScroll = null; }
}
ACT.forgeAll = () => { UI.forgeAll = !UI.forgeAll; openBuilding("forge", "craft"); };
ACT.bldTab = v => { const [k, t] = v.split(":"); UI.bldTab = t; openBuilding(k, t); };
// Forge : l'aperçu du palier en grand, pour voir le détail de l'armure
ACT.tierZoom = v => { const [cls, t, evo] = v.split(":"), back = bldBack(), W = Math.min(innerWidth - 60, 420), H = Math.round(W * 1.25);
  modal(`<h2>${CLASSES[cls].n} — ${TIER_N[+t]}${evo ? " : " + CLASSES[cls].evos[evo].n : ""}</h2><div style="text-align:center">${canvasSlot("zoom", W, H)}</div><p class="tiny dim" style="text-align:center">${GEAR_NAMES[cls].arm[Math.min(4, +t - 1)]} · héros niveau ${TIER_LVL[+t]}+</p>`,
    { onClose: back, mount: m => fillCanvases(m, c => { const x = c.getContext("2d"); const LL = { cls, tier: +t, wtier: +t, evo: evo || null, skin: SKINS[1], hair: 1, hairCol: HAIRCOL[1], beard: 0 }, sp = heroSprite(LL, {}, 0, c.width / 230 * 1.05); if (!sp.blank) heroFit(c, sp, LL); }) }); };
ACT.forgeCls = c => { UI.forgeCls = c; openBuilding("forge", "craft"); };
ACT.craft = v => { const [c, kind, t, evo] = v.split(":"); const r = craft(c, kind, +t, evo); if (r.err) return toast(r.err, "bad"); sfx("forge"); const it = r.ok, h = S.heroes.find(h => h.cls === c && canEquip(h, it) && h.gear[kind] && h.gear[kind].tier < it.tier); if (h) equip(h, it); save(); renderHud(); if (forgeScene(it, h, () => openBuilding("forge", "craft"))) return;
  toast(`Forgé : <span class="rar${it.rar}">${gearName(it)}</span> (${RARITY[it.rar].n})`, it.rar >= 3 ? "epic" : "good"); if (h) toast(`${esc(h.name)} s'en équipe.`); openBuilding("forge", "craft"); if (it.rar >= 2) setTimeout(() => { if (findItem(it.id)) ACT.itemInfo(it.id); }, 900); };
ACT.recruit = i => { const r = recruit(+i); if (r.err) return toast(r.err, "bad"); sfx("coin"); save(); renderHud(); if (!hireScene(r.ok, () => openBuilding("taverne"))) { toast(`${esc(r.ok.name)} rejoint le Bastion.`, "good"); openBuilding("taverne"); } };
ACT.reroll = () => { if (!rerollRecruits()) return toast("Pas assez d'or.", "bad"); save(); renderHud(); openBuilding("taverne"); };
ACT.heal = id => { if (!healInjured(id)) return toast("Pas assez d'or.", "bad"); sfx("heal"); save(); renderHud(); openBuilding("chapelle"); };
ACT.tithe = () => { if (S.fondDay === dayKey()) return toast("Dîme déjà reçue aujourd'hui.", "bad"); const t = fondTithe(); S.fondDay = dayKey(); S.shards = (S.shards || 0) + t.shards; S.mats.essence += t.essence; S.mats.fer += t.fer; S.mats.cendre += t.cendre; sfx("coin"); save(); renderHud(); toast(`Dîme : +${t.shards} éclats, +${t.essence} essence, +${t.fer} fer, +${t.cendre} cendre`, "good"); openBuilding("fonderie"); };
ACT.fondCollect = ACT.collect = () => { const v = collectBank(); if (v <= 0) return; sfx("coin"); toast(`+${v} or`, "good"); save(); renderHud(); openBuilding("fonderie"); };
ACT.setPet = id => { S.pet = id; if (UI.expe) UI.expe.pet = id; save(); openBuilding("menagerie"); };
ACT.adopt = id => { const r = adoptPet(id); if (r.err) return toast(r.err, "bad"); sfx("level"); save(); renderHud(); if (!adoptScene(id, () => openBuilding("menagerie"))) { toast(`${PETS[id].n} vous rejoint !`, "good"); openBuilding("menagerie"); } };
ACT.evoPet = id => { const r = evolvePet(id); if (r.err) return toast(r.err, "bad"); sfx("ult"); toast(`${PETS[id].n} devient ${PETS[id].evo.n} !`, "epic"); save(); renderHud(); openBuilding("menagerie"); };
// inventaire
function findItem(id) { return S.inv.find(i => i.id === id) || S.heroes.flatMap(h => Object.values(h.gear)).find(i => i && i.id === id) || (S.run ? S.run.loot.find(i => i.id === id) : null); }
// ── comparaison d'équipement : ce que l'objet change pour ce héros ──
function gearSlotFor(h, it) { return it.kind === "tr" ? (!h.gear.tr1 ? "tr1" : !h.gear.tr2 ? "tr2" : "tr1") : it.kind; }
function gearDelta(h, it, relicH = {}) {
  const slot = gearSlotFor(h, it), old = h.gear[slot];
  const a = heroStats(h, relicH); h.gear[slot] = it; const b = heroStats(h, relicH); h.gear[slot] = old;
  const out = [], add = (n, d, fmt, k = 1) => { if (Math.abs(d) >= (fmt === "pct" ? .005 : .5)) out.push({ n, d, txt: (d > 0 ? "+" : "−") + (fmt === "pct" ? Math.round(Math.abs(d) * 100) + " %" : Math.round(Math.abs(d))), w: d * k }); };
  add("Dégâts", (b.dmgLo + b.dmgHi - a.dmgLo - a.dmgHi) / 2, "n", 3); add("PV", b.hp - a.hp, "n", .6); add("Protection", b.prot - a.prot, "pct", 120);
  add("Critique", b.crit - a.crit, "n", 1.2); add("Vitesse", b.spd - a.spd, "n", 3); add("Esquive", b.dodge - a.dodge, "n", .8); add("Précision", b.acc - a.acc, "n", .6);
  add("Résistance", b.res - a.res, "n", .3); add("Soins", b.healPow - a.healPow, "pct", 60); add("Vol de vie", b.leech - a.leech, "pct", 80);
  // estimations globales : dégâts par tour (dégâts moyens × chance de critique × vitesse) et survie (PV effectifs × esquive)
  if (it.mod && (!old || old.mod !== it.mod) && ITEM_MODS[it.mod]) out.push({ n: "✦ " + ITEM_MODS[it.mod].n, d: 1, txt: "", w: 6 });
  if (old && old.mod && old.mod !== it.mod && ITEM_MODS[old.mod]) out.push({ n: "✦ " + ITEM_MODS[old.mod].n + " perdu", d: -1, txt: "", w: -6 });
  const dps = x => (x.dmgLo + x.dmgHi) / 2 * (1 + Math.min(.6, x.crit / 100) * .5) * (1 + x.spd / 40), surv = x => x.hp / Math.max(.1, 1 - x.prot) / Math.max(.4, 1 - x.dodge / 150);
  const dD = dps(b) / Math.max(.01, dps(a)) - 1, dS = surv(b) / Math.max(.01, surv(a)) - 1;
  return { slot, old, list: out, dps: dD, surv: dS, score: out.reduce((s, x) => s + x.w, 0) + (it.kind === "tr" && !old ? 5 : 0) };
}
function deltaChips(D) {
  if (!D.list.length) return `<span class="tiny dim">${D.old ? "Aucun changement de caractéristiques" : "Effet spécial du bibelot"}</span>`;
  const est = (n, v) => Math.abs(v) >= .01 ? `<span class="chip ${v > 0 ? "up" : "down"}" style="font-weight:700" title="Estimation globale">${n} ${v > 0 ? "+" : "−"}${Math.round(Math.abs(v) * 100)} %</span>` : "";
  return est("Dégâts/tour", D.dps || 0) + est("Survie", D.surv || 0) + D.list.map(x => `<span class="chip ${x.d > 0 ? "up" : "down"}">${x.n} ${x.txt}</span>`).join("");
}
function heroLabel(h) { return `<b>${esc(h.name.split(" ")[0])}</b> <span class="tag" style="color:${ROLES[CLASSES[h.cls].role].c}">${ico(ROLES[CLASSES[h.cls].role].ic, ROLES[CLASSES[h.cls].role].c, 12)}${heroTitle(h)}</span> <span class="tiny dim">niv ${h.lvl}</span>`; }
// une ligne de choix : qui, ce qui est remplacé, les écarts, et le bouton
function equipRow(h, it, act, v, relicH = {}) {
  const D = gearDelta(h, it, relicH), good = D.score > 0;
  return `<div class="eqrow ${good ? "better" : ""}"><div class="eqtop"><span class="eqwho">${heroLabel(h)}</span><button class="btn sm ${good ? "gold" : "ghost"}" data-a="${act}" data-v="${v}">${ico(good ? "up" : "swap", good ? "#8ad06a" : "#9a8c7a", 12)}Équiper</button></div>
    <div class="eqcmp"><span class="tiny dim">${it.kind === "tr" && h.gear.tr1 && h.gear.tr2 ? `Remplacera au choix : ${["tr1", "tr2"].map(s => `<span class="rar${h.gear[s].rar}">${gearName(h.gear[s])}</span> <i>(${itemLine(h.gear[s])})</i>`).join(" ou ")}` : D.old ? `Remplace <span class="rar${D.old.rar}">${gearName(D.old)}</span>${it.kind === "tr" ? ` <i>(${itemLine(D.old)})</i>` : ""}` : "Emplacement libre"}</span><span class="chips">${deltaChips(D)}</span></div></div>`;
}
// ── icônes d'équipement peintes : l'arme réelle, l'armure portée sur un mannequin, les bibelots en médaillon ciselé ──
const ITEM_ART = {}, ITEM_WAIT = Object.assign(new Map(), { n: 0 });
function cropDraw(src, W, pad) { // recadre au plus juste puis centre dans un carré W×W
  const w = src.width, h = src.height, d = src.getContext("2d").getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const out = document.createElement("canvas"); out.width = out.height = W; const o = out.getContext("2d");
  if (x1 <= x0) return out;
  const bw = x1 - x0 + 2, bh = y1 - y0 + 2, sc = Math.min((W - pad * 2) / bw, (W - pad * 2) / bh);
  o.imageSmoothingQuality = "high";
  o.drawImage(src, x0, y0, bw, bh, (W - bw * sc) / 2, (W - bh * sc) / 2, bw * sc, bh * sc);
  return out;
}
// 31 déc. : une page pleine d'objets s'ouvre tout de suite ; passé 24 ms de dessin d'icônes, les suivantes arrivent par petits paquets (l'icône simple tient la place)
const ITB = { ms: 0, on: 0, q: 0 };
function itemArtNow(it) { const t = performance.now(), u = itemArt(it, 1); ITB.ms += performance.now() - t; if (!ITB.on) { ITB.on = 1; setTimeout(() => { ITB.on = 0; ITB.ms = 0; }, 0); } return u; }
// planche d'objets décodée à part (hors du fil principal) avant d'y découper : 0,2 s de gel en moins à la première ouverture
const sheetWarm = f => { const A = PIC.img[f]; return !A || !A.ok || (A.dec && performance.now() - A.dec < 20000); };
const sheetCold = n => n && itAtlasRect(n) && !(PIC.img[n] && PIC.img[n].ok) && !sheetWarm(itAtlasFile(n));
// le navigateur ne garde pas toujours une planche décodée : on la lit à part en ImageBitmap, rendue dès que les icônes sont faites
const sheetBitmap = (f, A) => typeof createImageBitmap !== "function" ? Promise.resolve() : fetch(artUrl(f)).then(r => r.blob()).then(b => createImageBitmap(b)).then(bm => { if (bm.width !== A.im.naturalWidth) return bm.close(); A.bm = bm; setTimeout(() => { if (A.bm === bm) { A.bm = null; A.dec = 0; bm.close(); } }, 8000); }).catch(() => { });
const sheetsWarm = () => { const cold = ["it_atlas", "it_rare"].filter(f => !sheetWarm(f)); return Promise.all(cold.map(f => { const A = PIC.img[f]; return sheetBitmap(f, A).then(() => { A.dec = performance.now(); }); })); };
function itemLater() { if (ITB.q) return; ITB.q = 1; const step = () => { const t0 = performance.now(), L = document.querySelectorAll("span.itw[data-late]"); for (const sp of L) { if (performance.now() - t0 > 9) return requestAnimationFrame(step); const it = ITEM_WAIT.get(sp.dataset.iw), u = it && itemArt(it); delete sp.dataset.late; if (u) { ITEM_WAIT.delete(sp.dataset.iw); sp.outerHTML = `<img class="itimg" src="${u}" alt="">`; } } ITB.q = 0; }; sheetsWarm().then(() => requestAnimationFrame(() => requestAnimationFrame(step))); }
function itemArt(it, peek) {
  if (!HASWIN || !it) return "";
  if (peek && it.kind !== "arm" && sheetCold(it.kind === "wpn" ? wpnArt(CLASSES[it.cls].wpn, it.tier) : favArt(it) || "tr_" + trArtKey(it.key))) return null;
  const uq = it.uniq && it.kind !== "tr" ? "uq_" + (typeof bossBase === "function" ? bossBase(it.uniq) : it.uniq) : null, uim = uq && (itAtlasRect(uq) || ART_SET.has(uq)) ? artImg(uq) : null; // arme ou armure unique d'un gardien : sa propre image
  const bust = it.kind === "arm" && !uim ? heroArt({ cls: it.cls, tier: it.tier, evo: it.evo }) : null;
  const wim = it.kind === "wpn" && !uim ? artImg(wpnArt(CLASSES[it.cls].wpn, it.tier)) : null, tim = uim || (it.kind === "tr" ? artImg(favArt(it) || "tr_" + trArtKey(it.key)) : null);
  const key = (it.kind === "tr" ? "tr|" + (favArt(it) || it.key) + "|" + it.rar : [it.kind, it.cls, it.tier, it.rar, it.evo || "", uq || ""].join("|")) + (bust || wim || tim ? "|i" : "");
  if (ITEM_ART[key]) return ITEM_ART[key];
  if (peek && ITB.ms > 24) return null; // trop d'icônes à dessiner d'un coup : voir itemLater
  const W = 208; // 24 déc. : 58 px affichés × 3 de densité + marge
  let cv;
  try {
    if (wim) { // arme peinte : posée en diagonale, patine selon le palier, lueur selon la rareté
      const s = 300 / wim.height, src0 = mkCanvas(Math.ceil(wim.width * s), 300), x0 = src0.getContext("2d");
      x0.drawImage(wim, 0, 0, src0.width, 300);
      const pat = ["rgba(70,45,25,.32)", "rgba(70,45,25,.14)", null, "rgba(255,210,140,.10)", "rgba(255,200,90,.18)"][/_[acd]$/.test(wpnArt(CLASSES[it.cls].wpn, it.tier)) ? 2 : clamp(it.tier || 1, 1, 5) - 1] || null;
      if (pat) { x0.globalCompositeOperation = it.tier >= 4 ? "lighter" : "source-atop"; if (it.tier >= 4) { x0.save(); x0.globalCompositeOperation = "source-atop"; x0.fillStyle = pat; x0.fillRect(0, 0, src0.width, 300); x0.restore(); } else { x0.fillStyle = pat; x0.fillRect(0, 0, src0.width, 300); } x0.globalCompositeOperation = "source-over"; }
      const ang = src0.width / src0.height > .8 ? -.15 : .45;
      const src = rotatedCopy(src0, ang);
      cv = cropDraw(src, W, 6);
      if (it.rar >= 3) { const o = document.createElement("canvas"), ox = ((o.width = o.height = W), o.getContext("2d")), r = W / 2; /* vrai <canvas> : mkCanvas rend un OffscreenCanvas sans toDataURL */
        const gr = ox.createRadialGradient(r, r, 3, r, r, r); gr.addColorStop(0, it.rar >= 4 ? "rgba(255,120,40,.55)" : "rgba(170,110,255,.42)"); gr.addColorStop(1, "rgba(0,0,0,0)");
        ox.fillStyle = gr; ox.fillRect(0, 0, W, W); ox.drawImage(cv, 0, 0); cv = o; }
    } else if (tim) { // bibelot peint, halo selon la rareté
      const t0 = mkCanvas(tim.width, tim.height); t0.getContext("2d").drawImage(tim, 0, 0);
      cv = cropDraw(t0, W, 10);
    } else if (it.kind === "arm" && bust) { // armure : buste de l'illustration du héros portant ce palier
      const bh = Math.round(bust.height * .52), full = mkCanvas(bust.width, bust.height); full.getContext("2d").drawImage(bust, 0, 0);
      const nb = bodyBox(full, { x: 0, y: 0, w: bust.width, h: bust.height }, .62), bw = Math.min(bust.width, nb.w); // buste centré sur le corps (29 nov.)
      const src = mkCanvas(bw, bh), x = src.getContext("2d");
      x.drawImage(bust, nb.x, 0, bw, bh, 0, 0, bw, bh);
      const fade = x.createLinearGradient(0, bh * .8, 0, bh); fade.addColorStop(0, "rgba(0,0,0,1)"); fade.addColorStop(1, "rgba(0,0,0,0)");
      x.globalCompositeOperation = "destination-in"; x.fillStyle = fade; x.fillRect(0, 0, bust.width, bh); x.globalCompositeOperation = "source-over";
      cv = cropDraw(src, W, 4);
    } else return ""; // illustration pas encore chargée : slotHTML met l'icône en attendant
    // éclat de rareté discret
    if (it.rar >= 1) { const x = cv.getContext("2d"); x.save(); x.globalCompositeOperation = "destination-over"; const g = x.createRadialGradient(W / 2, W / 2, 4, W / 2, W / 2, W / 2); g.addColorStop(0, RARITY[it.rar].c + "50"); g.addColorStop(1, "#0000"); x.fillStyle = g; x.fillRect(0, 0, W, W); x.restore(); }
    const url = ITEM_ART[key] = (typeof crisp === "function" ? crisp(cv, .3) : cv).toDataURL();
    return url;
  } catch (e) { return ITEM_ART[key] = ""; }
}
function favArt(it) { const n = it.fav && "tr_f_" + it.fav; return n && (itAtlasRect(n) || ART_SET.has(n)) ? n : null; } // trophée d'une élite : sa propre image
function trArtKey(k) { const T = TRINKETS[k]; if (!T) return k; if (itAtlasRect("tr_" + k) || ART_SET.has("tr_" + k)) return k; if (k.startsWith("u_") && typeof bossBase === "function") { const b = "u_" + bossBase(k.slice(2)); if (b !== k && (itAtlasRect("tr_" + b) || ART_SET.has("tr_" + b))) return b; } if (T.art) return T.art; return (typeof TR_ART_BY_IC !== "undefined" && TR_ART_BY_IC[T.ic]) || k; }
// allure de l'arme selon son palier : I–II fruste (_a), III–V l'image de base, VI–VIII enchantée (_c), IX–X divine (_d) ; repli sur l'allure la plus proche déjà peinte
function wpnArt(w, tier) { const b = "wpn_" + w, has = n => itAtlasRect(n) || ART_SET.has(n), L = tier <= 2 ? ["_a"] : tier <= 5 ? [] : tier <= 8 ? ["_c"] : ["_d", "_c"]; for (const x of L) if (has(b + x)) return b + x; return b; }
function itemIcon(it) { return it.kind === "wpn" ? wpnArt(CLASSES[it.cls].wpn, it.tier) : it.kind === "arm" ? "armor" : TRINKETS[it.key].ic; }
function paintItem(c, it) { if (!it) return; const x = c.getContext("2d"); const g = x.createRadialGradient(c.width / 2, c.height / 2, 2, c.width / 2, c.height / 2, c.width / 2); g.addColorStop(0, RARITY[it.rar].c + "55"); g.addColorStop(1, "#0000"); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); }
// effets du bibelot avec le bonus de qualité déjà appliqué (+20 % par cran au-dessus de sa qualité de base)
function trinketText(it) {
  const T = TRINKETS[it.key]; if (!T) return ""; const up = Math.max(0, (it.rar || 0) - T.r), m = 1 + .2 * up;
  if (!T.pas || !T.pas.length) return T.d;
  const sc = T.pas.map(p => typeof p.v !== "number" || p.k === "cheatDeath" ? p : Object.assign({}, p, { v: p.v * m }));
  return pasText(sc) + (T.h ? " · " + T.d : "") + (up && T.pas.some(p => typeof p.v === "number" && p.k !== "cheatDeath") ? ` <span class="tiny good">(qualité : +${up * 20} % inclus)</span>` : "");
}
function itemLine(it) {
  if (!it) return "";
  const stats = [];
  if (it.kind === "wpn") stats.push(`+${Math.round((WPN_DMG[it.tier] * (1 + .07 * it.up) + it.up * .03) * 100)} % dégâts`);
  if (it.kind === "arm") stats.push(`+${Math.round((ARM_HP[it.tier] * (1 + .07 * it.up) + it.up * .025) * 100)} % PV`, `+${Math.round(ARM_PROT[it.tier] * 100)} % protection`);
  if (it.kind === "tr") stats.push(trinketText(it));
  if (it.mod && ITEM_MODS[it.mod]) stats.push(`<b style="color:#ffb848">✦ ${ITEM_MODS[it.mod].n}</b> : ${ITEM_MODS[it.mod].d}`);
  if (it.set && SETS[it.set]) stats.push(`<b style="color:${SETS[it.set].c}">❖ ${SETS[it.set].n}</b> (2 : ${SETS[it.set].b2.d} ; 3 : ${SETS[it.set].b3.d}${SETS[it.set].b4 ? " ; 4 : " + SETS[it.set].b4.d : ""})`);
  for (const f of it.aff || []) { const A = AFFIXES[f.k]; stats.push(`+${A.fmt === "pct" ? Math.round(f.v * 100) + " %" : f.v} ${A.n}`); }
  const req = it.kind !== "tr" && TIER_LVL[it.tier] > 1 ? ` · <span class="tiny dim">niv ${TIER_LVL[it.tier]}+</span>` : "";
  return (gl(stats.filter(t => !/^\+0 %/.test(t)).join(" · ")) || "Équipement de base") + req;
}
function slotHTML(it, act, v, extra = "") { if (!it) return `<div class="slot" data-a="${act}" data-v="${v}">${ico("plus", "#5a4a3a")}</div>`; return `<div class="slot r${it.rar}" data-a="${act}" data-v="${v}" title="${esc(gearName(it))}">${(() => { const a = itemArtNow(it); if (a) return `<img class="itimg" src="${a}" alt="">`; const id = "w" + (++ITEM_WAIT.n); if (ITEM_WAIT.size > 400) ITEM_WAIT.clear(); ITEM_WAIT.set(id, it); if (a === null) itemLater(); return `<span class="itw" data-iw="${id}"${a === null ? " data-late" : ""}>${a === null ? "" : ico(itemIcon(it), RARITY[it.rar].c)}</span>`; })()}${it.kind !== "tr" ? `<span class="tier">${TIER_ROM[it.tier]}</span>` : ""}${it.up ? `<span class="up">+${it.up}</span>` : ""}${it.lock ? `<span class="lk" title="Verrouillé">🔒</span>` : ""}${extra}</div>`; }
function invList(filter) {
  const items = S.inv.filter(filter || (() => true)).sort((a, b) => b.rar - a.rar || b.tier - a.tier);
  if (!items.length) return '<div class="empty">Inventaire vide. Explorez pour trouver du butin, ou forgez.</div>';
  return `<div class="invg">${items.map(it => `<div class="invc" data-a="itemInfo" data-v="${it.id}">${slotHTML(it, "itemInfo", it.id)}<span>${it.kind === "tr" ? TRINKETS[it.key].n : CLASSES[it.cls].n}</span></div>`).join("")}</div>`;
}
ACT.salv = id => { const it = findItem(id); if (!it) return; const go2 = () => { const r = salvageItem(it); sfx("forge"); toast(`Recyclé : +${r.fer} fer${r.essence ? `, +${r.essence} ess.` : ""}${r.cendre ? ", +1 cendre" : ""}, +${r.gold} or`); save(); renderHud(); openBuilding("forge", "inv"); }; const pv = salvage(it); if (it.rar >= 2 || it.up) confirmBox(`Recycler <b class="rar${it.rar}">${gearName(it)}</b> ?${pv.refund ? `<br><span class="small">Améliorations remboursées à ${Math.round(UP_REFUND * 100)} % : <b class="gold">+${fmt(pv.refund)} or</b> (total ${fmt(pv.gold)} or).</span>` : ""}`, go2, { yes: "Recycler" }); else go2(); };
// un objet sert encore s'il améliore au moins un héros de la caserne capable de le porter (quelle que soit sa qualité)
function itemUseful(it) {
  return S.heroes.some(h => {
    if (!canEquip(h, it)) return false;
    if (it.kind === "tr") { const t = [h.gear.tr1, h.gear.tr2]; if (t.some(x => x && x.key === it.key)) return false; if (!t[0] || !t[1]) return true; return it.rar > Math.min(t[0].rar, t[1].rar); }
    return gearDelta(h, it).score > 0;
  });
}
// objet gardé pour plus tard : un héros de la classe existe mais n'a pas encore le niveau pour ce palier
function itemFuture(it) { if (it.kind === "tr") return false; const hs = S.heroes.filter(h => h.cls === it.cls); return hs.length > 0 && hs.every(h => h.lvl < TIER_LVL[it.tier]) && hs.some(h => !h.gear[it.kind] || h.gear[it.kind].tier < it.tier); }
function salvCandidates(rars, keepUseful, all) { return S.inv.filter(it => rars.includes(it.rar) && (all || !(keepUseful && itemUseful(it)))); } // all : tout par qualité, objets uniques de gardien compris (seuls les objets verrouillés sont épargnés)
ACT.salvAll = () => {
  UI.salv = UI.salv || { rars: [0, 1], keep: 1 }; UI.salv.kinds = UI.salv.kinds || ["wpn", "arm", "tr"];
  const pickK = R => salvCandidates(R.rars, R.keep, R.all).filter(it => R.kinds.includes(it.kind));
  const draw = () => {
    const R = UI.salv, list = pickK(R), tot = { fer: 0, essence: 0, cendre: 0, gold: 0 }; for (const it of list) { const r = salvage(it); for (const k in tot) tot[k] += r[k]; }
    const fut = S.inv.filter(itemFuture).length;
    modal(`<h2>${ico("iron", "#c8c8c8")} Recycler</h2><p class="small">Choisissez les types d'objets et les qualités à recycler.</p>
      <div class="row" style="gap:6px;margin-bottom:8px;flex-wrap:wrap">${[["wpn", "Armes", "sword"], ["arm", "Armures", "shield"], ["tr", "Bibelots", "gem"]].map(([k, n, ic]) => { const c = S.inv.filter(it => it.kind === k).length; return `<label class="card row" style="cursor:pointer;padding:6px 10px;gap:6px;flex:1;min-width:96px">${ico(ic, "#e8c878", 14)}<b class="small">${n}</b><span class="tiny dim">${c}</span><input type="checkbox" data-salvk="${k}" ${R.kinds.includes(k) ? "checked" : ""}></label>`; }).join("")}</div>
      <div class="col" style="gap:4px">${RARITY.map((Q, q) => { const n = S.inv.filter(it => it.rar === q && R.kinds.includes(it.kind)).length; return n ? `<label class="row sp card" style="cursor:pointer;padding:6px 10px"><span class="rar${q}"><b>${Q.n}</b></span><span class="tiny dim">${n} objet${n > 1 ? "s" : ""}</span><input type="checkbox" data-salvq="${q}" ${R.rars.includes(q) ? "checked" : ""}></label>` : ""; }).join("")}</div>
      <label class="row sp" style="margin-top:8px;flex-wrap:nowrap;gap:10px"><span class="small" style="flex:1">Tout recycler par qualité <span class="tiny dim">— tous les objets des qualités cochées partent, objets uniques de gardien compris</span></span><input type="checkbox" id="salvall" ${R.all ? "checked" : ""}></label>
      ${R.all ? "" : `<label class="row sp" style="margin-top:4px;flex-wrap:nowrap;gap:10px"><span class="small" style="flex:1">Épargner les améliorations <span class="tiny dim">— un objet est gardé s'il ferait mieux que ce que porte un de vos héros capable de l'équiper</span></span><input type="checkbox" id="salvkeep" ${R.keep ? "checked" : ""}></label>`}
      <p class="tiny dim">${R.all ? "Seuls les objets verrouillés 🔒 sont épargnés." : R.keep ? "Sont épargnés : les objets verrouillés 🔒 et les améliorations pour vos héros." : "Seuls les objets verrouillés 🔒 sont épargnés."}</p>
      <div class="row sp" style="margin-top:10px"><span class="small">${list.length} objet${list.length > 1 ? "s" : ""} · +${tot.gold} or, +${tot.fer} fer${tot.essence ? `, +${tot.essence} ess.` : ""}${tot.cendre ? `, +${tot.cendre} cendre` : ""}</span><button class="btn main ${list.length ? "" : "off"}" data-a="salvGo">Recycler</button></div>`,
      { onClose: () => setTimeout(() => { if ($("#modal").hidden && UI.screen === "bastion") openBuilding("forge", "inv"); }, 0), mount: m => { m.querySelectorAll("[data-salvk]").forEach(c => c.onchange = () => { const k = c.dataset.salvk; R.kinds = c.checked ? [...new Set([...R.kinds, k])] : R.kinds.filter(x => x !== k); draw(); }); m.querySelectorAll("[data-salvq]").forEach(c => c.onchange = () => { const q = +c.dataset.salvq; R.rars = c.checked ? [...new Set([...R.rars, q])] : R.rars.filter(x => x !== q); draw(); }); const k = m.querySelector("#salvkeep"); if (k) k.onchange = () => { R.keep = k.checked ? 1 : 0; draw(); }; const a = m.querySelector("#salvall"); if (a) a.onchange = () => { R.all = a.checked ? 1 : 0; draw(); }; } });
  };
  ACT.salvGo = () => { const list = pickK(UI.salv); if (!list.length) return; let g = 0; for (const it of list) g += salvageItem(it).gold || 0; sfx("forge"); toast(`${list.length} objet${list.length > 1 ? "s" : ""} recyclé${list.length > 1 ? "s" : ""}.`, "good"); save(); renderHud(); UI.modalClose = null; openBuilding("forge", "inv"); };
  draw();
};
// bibelot : si les deux emplacements sont pris, on choisit lequel remplacer
function askTrSlot(h, it, cb) {
  if (it.kind !== "tr" || !h.gear.tr1 || !h.gear.tr2) return cb(null);
  const back = UI.screen === "hero" ? null : bldBack();
  modal(`<h2>${ico("gem", "#e8c878")} Quel bibelot remplacer ?</h2><p class="small">${esc(h.name)} porte déjà deux bibelots. <b class="rar${it.rar}">${gearName(it)}</b> <span class="tiny dim">(${itemLine(it)})</span> prendra la place de :</p>
    ${["tr1", "tr2"].map(s => { const o = h.gear[s]; return `<div class="row card" data-a="trSlotPick" data-v="${s}">${slotHTML(o, "", "")}<div style="flex:1;min-width:0"><b class="rar${o.rar}">${gearName(o)}</b><div class="tiny dim">${itemLine(o)}</div></div><button class="btn sm">${ico("swap")}Remplacer</button></div>`; }).join("")}`, { onClose: back });
  ACT.trSlotPick = s => { UI.modalClose = null; closeModal(); cb(s); };
}
ACT.equipTo = v => { const [iid, hid, sl] = v.split(":"); const it = findItem(iid), h = heroById(hid); if (it && h && it.kind === "tr" && !sl && h.gear.tr1 && h.gear.tr2) return askTrSlot(h, it, s => ACT.equipTo(iid + ":" + hid + ":" + s)); if (!equip(h, it, sl || undefined)) return toast("Impossible (deux fois le même bibelot ?).", "bad"); sfx("forge"); toast(`${esc(h.name)} : ${gearName(it)}`, "good"); save(); closeModal(); if (UI.screen === "hero") refresh(); else openBuilding("forge", "inv"); };
