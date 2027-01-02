/* ═══════════════════════ Héros : caserne et fiche ═══════════════════════ */
const ARMOR_N = { legere: "Armure légère", moyenne: "Armure moyenne", lourde: "Armure lourde", robe: "Robe" };
// dans une liste, le prénom suffit (le nom entier serait coupé), sauf si deux héros le partagent
const heroCall = h => { const f = String(h.name || "").split(" ")[0]; return S.heroes.some(o => o !== h && String(o.name || "").split(" ")[0] === f) ? h.name : f; };
SCREENS.heroes = {
  title: "Les Héros", tab: "heroes",
  scene: () => backdrop("bastion", { dark: .55 }),
  html: () => {
    const tab = ["all", "tank", "soin", "soutien", "dps"].includes(UI.heroTab) ? UI.heroTab : "all";
    const hs = S.heroes.filter(h => tab === "all" || CLASSES[h.cls].role === tab).sort(typeof heroSortFn === "function" ? heroSortFn() : (a, b) => b.lvl - a.lvl || a.cls.localeCompare(b.cls));
    const cnt = r => S.heroes.filter(h => r === "all" || CLASSES[h.cls].role === r).length;
    const tb = (k, n) => `<button class="btn sm ${tab === k ? "gold" : "ghost"}" data-a="heroTab" data-v="${k}">${n} (${cnt(k)})</button>`;
    return `<div class="wrap"><div class="row sp"><h1>La Compagnie</h1><span class="small dim">${S.heroes.length}${rosterMax() === Infinity ? "" : "/" + rosterMax()} héros</span></div>
    <div class="row" style="gap:4px;margin:4px 0 8px;flex-wrap:wrap">${tb("all", "Tous")}${tb("tank", "Tanks")}${tb("soin", "Soigneurs")}${tb("soutien", "Soutiens")}${tb("dps", "Dégâts")}</div>
    <div class="grid" style="--min:250px">${hs.map(h => { const C = CLASSES[h.cls]; return `<div class="card" data-go="hero" data-arg="${h.id}"><div class="row" style="gap:10px;flex-wrap:nowrap">${canvasSlot("h:" + h.id, 84, 84)}<div style="flex:1;min-width:0"><h3 style="margin:0">${esc(heroCall(h))}</h3><div class="small gold">${heroTitle(h)}</div><div class="row" style="gap:4px;margin:3px 0">${roleTag(C.role)}<span class="tag">niv ${h.lvl}</span>${isInjured(h) ? `<span class="tag bad">Blessé${femOf(h) ? "e" : ""}</span>` : ""}${cracked(h) ? `<span class="tag bad">${affName(h.affl, h)}</span>` : ""}${h.lvl >= EVO_LVL && !h.evo ? '<span class="tag gold">Évolution !</span>' : ""}</div><div class="row" style="gap:6px;align-items:center;flex-wrap:nowrap"><span class="tiny dim" style="flex:none;letter-spacing:.06em">XP</span><div class="bar xp" style="flex:1"><i style="width:${h.lvl >= MAX_LVL ? 100 : 100 * h.xp / xpNeed(h.lvl)}%"></i></div></div><div class="row sp" style="margin-top:3px"><span class="tiny dim">Puissance ${heroPower(h)} · ${h.kills} victimes</span>${hubShowBtn(h)}</div></div></div></div>`; }).join("")}</div>
    <div class="row" style="margin-top:12px"><button class="btn" data-a="openInv">${ico("chest")}Inventaire (${S.inv.length})</button><button class="btn ghost" data-a="bld" data-v="taverne">${ico("tavern")}Recruter</button></div></div>`;
  },
  mount: () => fillCanvases($("#view"), (c, id) => paintHero(c, heroById(id.split(":")[1]))),
};
ACT.openInv = () => { UI.bldTab = "inv"; openBuilding("forge", "inv"); };
SCREENS.hero = {
  title: () => "Fiche du héros", tab: "heroes",
  scene: () => backdrop("bastion", { dark: .6 }),
  html: id => {
    const h = heroById(id); if (!h) return '<div class="empty">Héros introuvable.</div>';
    const C = CLASSES[h.cls], st = heroStats(h), pool = heroSkillPool(h), ult = heroUlt(h);
    const evoBlock = h.evo ? `<div class="panel" style="padding:10px;margin-top:10px"><h3>${ico("star", "#e8c878", 14)} ${C.evos[h.evo].n}${h.lvl >= APEX_LVL ? ` — <span class="gold">${APEX[h.evo].n}</span>` : ""}</h3><p class="small lore">${C.evos[h.evo].d}</p><p class="tiny">${pasText(C.evos[h.evo].pas)}</p>${h.lvl >= APEX_LVL ? `<p class="tiny gold">Apogée : ${pasText(APEX[h.evo].pas)}</p>` : `<p class="tiny dim">Apogée au niveau ${APEX_LVL} : ${APEX[h.evo].n} (${pasText(APEX[h.evo].pas)})</p>`}</div>`
      : `<div class="panel" style="padding:10px;margin-top:10px"><h3>${ico("star", "#e8c878", 14)} Évolution ${h.lvl >= EVO_LVL ? "" : `(niveau ${EVO_LVL})`}</h3><div class="grid" style="--min:220px">${Object.entries(C.evos).map(([k, E]) => `<div class="card ${h.lvl < EVO_LVL ? "lock" : ""}" style="cursor:default">${canvasSlot("evo:" + k, 170, 215)}<div class="tiny dim" style="text-align:center">Aspect final avec une armure de palier ${TIER_ROM[evoTopTier(h.cls, k)]}</div><h3 style="text-align:center">${E.n}</h3><p class="small lore">${gl(E.d)}</p><p class="tiny">${pasText(E.pas)}</p><p class="tiny">Compétences : ${Object.values(E.skills).map(s => "<b>" + s.n + "</b>").join(", ")} · Ultime : <b>${E.ult.n}</b></p>${h.lvl >= EVO_LVL ? `<button class="btn gold sm" style="width:100%" data-a="evolve" data-v="${h.id}:${k}">Choisir · 250 or, 2 ess.</button>` : ""}</div>`).join("")}</div></div>`;
    return `<div class="wrap"><div class="herohd">${heroPrevNext(h)}</div>
    <div class="hpro">
      <div class="hstage" data-h="${h.id}" style="--rc:${ROLES[C.role].c}">
        <div class="hart">${canvasSlotHD("full", 304, 380, 2.5)}</div>
        <div class="hslots l">${heroSlotHTML(h, "wpn", "Arme")}${heroSlotHTML(h, "arm", "Armure")}</div><div class="hslots r">${heroSlotHTML(h, "tr1", "Bibelot")}${heroSlotHTML(h, "tr2", "Bibelot")}</div>
        <div class="hid"><h1${h.name.length > 15 ? ' class="lg"' : ""}>${esc(h.name)}<button data-a="rename" data-v="${h.id}" title="Changer son nom" aria-label="Changer son nom">✎</button></h1><p>${ico(ROLES[C.role].ic, ROLES[C.role].c, 17)}<span style="color:${ROLES[C.role].c}">${ROLES[C.role].n}</span> · ${heroTitle(h)}</p>${heroArrows(h)}${h.asc || isInjured(h) || cracked(h) ? `<div class="hbd">${h.asc ? `<span class="tag" style="color:${ASC_COL[(h.asc - 1) % ASC_COL.length]}">${"✦".repeat(Math.min(5, h.asc))} Ascension ${roman(h.asc)}</span>` : ""}${isInjured(h) ? `<span class="tag bad">Blessé${femOf(h) ? "e" : ""}</span>` : ""}${cracked(h) ? `<span class="tag bad" ${tipAttr(affName(h.affl, h), AFFLICTIONS[h.affl].d + " Une nuit à la Taverne y met fin.")}>${affName(h.affl, h)}</span>${!S.run && heroById(h.id) ? `<button class="btn sm gold${S.gold >= calmCost(h) ? "" : " off"}" data-a="heroCalm" data-v="${h.id}">Apaiser ${costIc({ gold: calmCost(h) })}</button>` : ""}` : ""}</div>` : ""}</div>
      </div>
      <div class="hinfo">
        <div class="hlv"><b>${h.lvl}</b><div><span><i>${h.lvl >= MAX_LVL ? "Niveau" : `Vers le niveau ${h.lvl + 1}`}</i>${h.lvl >= MAX_LVL ? "maximal" : `${fmt(h.xp)} / ${fmt(xpNeed(h.lvl))} XP`}</span><div class="bar xp"><i style="width:${h.lvl >= MAX_LVL ? 100 : 100 * h.xp / xpNeed(h.lvl)}%"></i></div></div></div>
        ${heroKeyHTML(st)}
        ${typeof classMech === "function" && classMech(h.cls) ? `<div class="cmech small"><b>${ico("star", "#ffd27a", 14)} ${classMech(h.cls).n}</b> — ${classMech(h.cls).d}</div>` : ""}
        <div class="row small htraits">${typeof scarsOf === "function" ? scarsOf(h).map(z => `<span class="tag scar" ${tipAttr(z.n, "Cicatrice : " + z.d)}>✠ ${z.n}</span>`).join("") : ""}${h.traits.map(t => `<span class="tag ${TRAITS[t].good ? "good" : "bad"}" ${tipAttr(TRAITS[t].n, TRAITS[t].d)}>${TRAITS[t].n}</span>`).join("")}</div>
        <details class="lmore hall" ${UI.heroAll ? "open" : ""} ontoggle="UI.heroAll=this.open"><summary>Toutes les caractéristiques</summary>${heroStatsBlockHTML(h, st)}<p class="tiny dim" style="margin-top:6px">Rangs préférés : ${C.rk.join(", ")} · ${ARMOR_N[C.armor] || "Armure"}</p><p class="lore small">${C.lore}</p></details>
      </div>
    </div>
    <h2 style="margin-top:14px">Compétences <span class="small dim" style="font-family:var(--f-body)">${h.skills.length} sur 4 au combat</span></h2>
    <div class="col">${pool.filter(k => h.skills.includes(k)).concat(pool.filter(k => !h.skills.includes(k))).map((k, ki) => { const sk = skillDef(h, k), on = h.skills.includes(k), r = h.skr[k] || 1, c = skillUpCost(r); return `${ki && !on && ki === h.skills.length ? `<div class="skres">En réserve <small>touchez pour l'emmener au combat</small></div>` : ""}<div class="skl ${on ? "on" : ""}" data-a="toggleSk" data-v="${h.id}:${k}">${ico(sk.ic, on ? "#e8c878" : "#9a8c7a")}<div style="flex:1"><div class="row sp"><b>${sk.n}</b><span>${rankPips(sk.use, sk.t === "e" || sk.t === "ae" ? sk.at : null)}</span></div><div class="tiny">${skillText(Object.assign({ id: k }, sk), h)}</div><div class="row sp tiny" style="margin-top:3px">${r <= 5 ? `<span class="ranks">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= r ? "u" : ""}"></i>`).join("")}</span>` : `<b class="gold">Rang ${roman(r)}</b>`}${r < skillRankMax(h) ? `<button class="btn ghost sm ${canPay(c) ? "" : "off"}" data-a="skUp" data-v="${h.id}:${k}">Rang ${roman(r + 1)} · ${fmt(c.gold)}&nbsp;${ico("coin", "#e8c060", 13)}${c.essence ? `&nbsp;${c.essence}&nbsp;${ico("essence", "#8ab8ff", 13)}` : ""}</button>` : `<span class="gold">${r >= 5 ? "Maîtrisée" : "Rang maximal"}</span>`}</div></div></div>`; }).join("")}${lockedSkillsHTML(h)}</div>
    <div class="skl" style="margin-top:8px;border-color:#a05a2a;cursor:default">${ico(ult.ic, "#ff9a4a")}<div><b>Ultime : ${ult.n}</b><div class="tiny">${skillText(Object.assign({ isUlt: 1 }, ult), h)}</div><div class="tiny dim">La jauge d'ultime se remplit en agissant, en frappant et en encaissant.</div></div></div>
    ${vetOutfitHTML(h)}${questMarkHTML(h)}${tomeHTML(h)}${stressHTML(h)}${talentsHTML(h)}
    ${evoBlock}
    <div class="row" style="margin-top:14px;justify-content:space-between"><span class="tiny dim">${h.runs} expéditions · ${h.kills} victimes</span><button class="btn ghost sm" data-a="dismiss" data-v="${h.id}">Renvoyer</button></div></div>`;
  },
  mount: id => { const h = heroById(id); if (!h) return; UI.heroOpen = id; fillCanvases($("#view"), (c, cid) => { if (cid === "full") paintHero(c, h, true); else if (cid.startsWith("h:")) paintHero(c, h); else if (cid.startsWith("evo:")) { const k = cid.split(":")[1]; const x = c.getContext("2d"); const tt = evoTopTier(h.cls, k), L = Object.assign(heroLook(h), { evo: k, tier: tt, wtier: tt }); const sp = heroSprite(L, {}, 0, c.height / 200); x.drawImage(sp, c.width / 2 - sp.ax, c.height - 4 - sp.ay); } }); heroSwipe(); },
  leave: () => { UI.heroOpen = null; },
};
// case d'équipement de la fiche : l'emplacement est nommé, une flèche signale qu'un meilleur objet attend
function heroSlotHTML(h, k, n) { return `<div class="hslot ${h.gear[k] ? "" : "vide"}">${slotHTML(h.gear[k], "gearSlot", h.id + ":" + k)}<small>${n}</small></div>`; }
// glisser le doigt sur l'illustration : héros suivant ou précédent
function heroSwipe() { const g = $("#view .hstage"); if (!g) return; const d = UI.heroDir || 0; UI.heroDir = 0; if (d) g.classList.add(d > 0 ? "from-r" : "from-l");
  let x = null, y = 0; g.addEventListener("touchstart", e => { x = e.touches.length === 1 ? e.touches[0].clientX : null; y = e.touches[0].clientY; }, { passive: true });
  g.addEventListener("touchend", e => { if (x == null) return; const t = e.changedTouches[0], dx = t.clientX - x, dy = t.clientY - y; x = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) ACT.heroTurn(dx < 0 ? 1 : -1); }, { passive: true }); }
function heroOrder() { return S.heroes.slice().sort(typeof heroSortFn === "function" ? heroSortFn() : (a, b) => b.lvl - a.lvl); }
function heroSide(h, d) { const L = heroOrder(), n = L.length, i = L.findIndex(x => x.id === h.id); return n < 2 || i < 0 ? null : L[(i + d + n) % n]; }
function heroArrows(h) { return S.heroes.length < 2 ? "" : [[-1, "l", "‹", "Héros précédent"], [1, "r", "›", "Héros suivant"]].map(([d, c, t, n]) => `<button class="hnav ${c}" data-a="heroTurn" data-v="${d}" title="${n}" aria-label="${n}">${t}</button>`).join(""); }
ACT.heroTurn = d => { const h = heroById(UI.arg), b = h && heroSide(h, +d); if (!b) return; UI.heroDir = +d; go("hero", b.id); };
function pasText(pas) {
  const N = { dmg: "dégâts", hp: "PV", prot: "protection", spd: "vitesse", crit: "chance de critique", dodge: "esquive", acc: "précision", res: "résistance", healPow: "soins", leech: "vol de vie", critDmg: "dégâts critiques" };
  const H = { guardProt: "protection quand il protège", burnPow: "brûlures", dodgeRiposte: "riposte en esquivant", lowHpDmg: "dégâts sous 50 % PV", overhealShield: "surplus de soin en bouclier", regenPow: "régénération", dotPow: "dégâts sur la durée", buffPow: "renforcements", moralePow: "résolution", debuffPow: "altérations", markDmg: "dégâts contre les marqués", critBleed: "critiques qui font saigner", killMorale: "résolution par victime", critDmg: "dégâts critiques", killStealth: "furtivité après une victime", dodgeBleed: "saignement en esquivant", petDmg: "dégâts du compagnon", aoeDmg: "dégâts de zone", cheatDeath: "survie à un coup fatal", shieldPow: "boucliers", healTaken: "soins reçus", ultGain: "charge de l'ultime", xp: "expérience", gold: "or", execute: "dégâts sur les blessés", thornsP: "renvoi des dégâts" };
  return gl(pas.map(p => { if (p.k === "stat") { const pc = ["dmg", "hp", "prot", "healPow", "leech", "critDmg"].includes(p.s); return `${p.v > 0 ? "+" : ""}${pc ? Math.round(p.v * 100) + " %" : Math.round(p.v) + (p.s === "crit" ? " %" : "")} ${N[p.s]}`; } if (p.k === "cheatDeath") return `survit ${p.v >= 2 ? Math.floor(p.v) + " fois" : "une fois"} à un coup fatal`; if (p.k === "critBleed") return `critiques : saignement de ${Math.round(p.v * 100)} % des dégâts moyens par tour (3 tours)`; if (p.k === "vsTag" || p.k === "tagDmg") return `+${Math.round(p.v * 100)} % contre les ${{ bete: "bêtes", impie: "impies", humain: "humains" }[p.tag] || p.tag + "s"}`; if (p.k === "bleedTaken") return `saignements subis : +${p.v} tour${p.v > 1 ? "s" : ""}`; if (p.k === "ultCrit") return `+${p.v} % de critique sur l'ultime`; if (p.k === "killMorale") return `+${Math.round(p.v)} de résolution par victime`; return `+${p.v < 2 ? Math.round(p.v * 100) + " %" : p.v} ${H[p.k] || p.k}`; }).join(" · "));
}
// quatre au combat : en choisir une cinquième demande laquelle elle remplace
function skSwapAsk(h, k) { const sk = skillDef(h, k); modal(`<h2>${esc(sk.n)}</h2><div class="reward learned" style="border:0">${ico(sk.ic || "star", "#ffd27a", 34)}<div style="min-width:0;flex:1"><div class="tiny lrnd">${skillText(Object.assign({ id: k }, sk), h)}</div><div class="tiny lrnt">Quatre vont au combat. Elle remplace :</div><div class="lrnsl">${h.skills.map((o, i) => { const d = skillDef(h, o); return d ? `<button class="btn sm" data-a="skSwap" data-v="${h.id}:${k}:${i}">${ico(d.ic || "star", "#d8b878", 20)}${esc(d.n)}</button>` : ""; }).join("")}</div></div></div>`); }
ACT.skSwap = v => { const [id, k, i] = v.split(":"), h = heroById(id); if (!h || h.skills.includes(k)) return; const o = skillDef(h, h.skills[+i]); h.skills[+i] = k; save(); closeModal(); sfx("level"); refresh(); toast(`${skillDef(h, k).n} remplace ${o ? o.n : "l'ancienne"}.`, "good"); };
// en-tête des onglets Compétences, Talents et Plus : de qui il s'agit, et passer au héros suivant sans changer d'onglet
function heroPrevNext(h) { const n = S.heroes.length > 1; return `${n ? `<button class="hnav" data-a="heroTurn" data-v="-1" aria-label="Héros précédent">‹</button>` : ""}<span class="hwho">${canvasSlotHD("h:" + h.id, 46, 46, 3)}<span><b>${esc(h.name)}</b><small>${heroTitle(h)} · niveau ${h.lvl}</small></span></span>${n ? `<button class="hnav" data-a="heroTurn" data-v="1" aria-label="Héros suivant">›</button>` : ""}`; }
ACT.toggleSk = (v, el, e) => { if (e && e.target.closest("[data-a=skUp]")) return; const [id, k] = v.split(":"); const h = heroById(id); if (h.skills.includes(k)) { if (h.skills.length <= 1) return; h.skills = h.skills.filter(x => x !== k); } else { if (h.skills.length >= 4) return skSwapAsk(h, k); h.skills.push(k); } save(); refresh(); };
ACT.skUp = (v, el, e) => { e && e.stopPropagation(); const [id, k] = v.split(":"); const h = heroById(id); const r = skillUp(h, k); if (r.err) return toast(r.err, "bad"); sfx("level"); save(); renderHud(); refresh(); };
ACT.evolve = v => { const [id, k] = v.split(":"); const h = heroById(id); const E = CLASSES[h.cls].evos[k]; confirmBox(`${esc(h.name)} deviendra <b>${E.n}</b>. Ce choix est définitif.`, () => { const r = evolve(h, k); if (r.err) return toast(r.err, "bad"); sfx("ult"); toast(`${esc(h.name)} devient ${E.n} !`, "epic"); save(); renderHud(); refresh(); }, { yes: "Évoluer", pic: "hero:" + h.id }); };
ACT.dismiss = id => { const h = heroById(id); confirmBox(`<b>${esc(h.name)}</b> quittera la compagnie pour de bon. Son équipement rejoindra l'inventaire.${h.hi ? `<br><br><i>Ses premiers mots ici : « ${esc(h.hi)} »</i>` : ""}`, () => { if (dismiss(id)) { save(); go("heroes"); } }, { title: (femOf(h) ? "La" : "Le") + " renvoyer ?", yes: "Renvoyer", no: "Garder", pic: "hero:" + h.id }); };
ACT.rename = id => { const h = heroById(id); const n = prompt("Nouveau nom", h.name); if (n && n.trim()) { h.name = n.trim().slice(0, 28); save(); refresh(); } };
ACT.unequip = v => { const [id, slot] = v.split(":"); unequip(heroById(id), slot); save(); closeModal(); refresh(); };
// ── fiches de consultation : héros à recruter ou à choisir, compagnons ──
function heroSheetHTML(h, foot = "") {
  const C = CLASSES[h.cls], st = heroStats(h), ult = heroUlt(h);
  const skl = (k, sk, on) => `<div class="skl ${on ? "on" : ""}" style="cursor:default">${ico(sk.ic, on ? "#e8c878" : "#9a8c7a")}<div style="flex:1;min-width:0"><div class="row sp"><b>${sk.n}</b><span>${rankPips(sk.use, sk.t === "e" || sk.t === "ae" ? sk.at : null)}</span></div><div class="tiny">${skillText(Object.assign({ id: k }, sk), h)}</div></div></div>`;
  return `<div class="hsheet"><div class="hstage sheet" style="--rc:${ROLES[C.role].c}"><div class="hart">${canvasSlotHD("sheet", 288, 360, 2.5)}</div><div class="hid"><h2>${esc(h.name)}</h2><p>${ico(ROLES[C.role].ic, ROLES[C.role].c, 17)}<span style="color:${ROLES[C.role].c}">${ROLES[C.role].n}</span> · ${heroTitle(h)} · niveau ${h.lvl}</p></div></div><div class="hsd">
    ${heroKeyHTML(st)}
    ${typeof classMech === "function" && classMech(h.cls) ? `<div class="cmech small"><b>${ico("star", "#ffd27a", 14)} ${classMech(h.cls).n}</b> — ${classMech(h.cls).d}</div>` : ""}
    ${traitsHTML(h)}
    <details class="lmore hall"><summary>Toutes les caractéristiques</summary>${heroStatsBlockHTML(h, st)}<p class="tiny dim" style="margin:6px 0 0">Rangs préférés : ${C.rk.join(", ")} · ${ARMOR_N[C.armor] || "Armure"}</p><p class="lore small">${C.lore}</p></details>
    ${questMarkHTML(h)}
    <h3 style="margin-top:12px">Compétences <span class="tiny dim" style="font-family:var(--f-body)">— en doré, les 4 équipées au départ</span></h3>
    <div class="col">${heroSkillPool(h).map(k => skl(k, skillDef(h, k), h.skills.includes(k))).join("")}${lockedSkillsHTML(h)}</div>
    <div class="skl" style="margin-top:6px;border-color:#a05a2a;cursor:default">${ico(ult.ic, "#ff9a4a")}<div><b>Ultime : ${ult.n}</b><div class="tiny">${skillText(Object.assign({ isUlt: 1 }, ult), h)}</div></div></div>
    ${h.evo ? "" : `<h3 style="margin-top:12px">Évolutions au niveau ${EVO_LVL}</h3><div class="grid" style="--min:220px">${Object.values(C.evos).map(E => `<div class="card" style="cursor:default"><b class="gold">${E.n}</b><p class="tiny lore" style="margin:2px 0">${gl(E.d)}</p><div class="tiny">${pasText(E.pas)}</div><div class="tiny dim" style="margin-top:3px">Compétences : ${Object.values(E.skills).map(s => s.n).join(", ")} · Ultime : ${E.ult.n}</div></div>`).join("")}</div>`}
    ${typeof heroProgressHTML === "function" ? heroProgressHTML(h) : ""}</div></div>
    ${foot}`;
}
// les quatre caractéristiques qui comptent, lisibles d'un coup d'œil
function heroKeyHTML(st) { return `<div class="hkey">${[["heart", "#ff8a7a", Math.round(st.hp), "PV"], ["sword", "#ff7a5a", `${Math.round(st.dmgLo)}–${Math.round(st.dmgHi)}`, "Dégâts"], ["shield", "#8aa0b8", Math.round(st.prot * 100) + " %", "Protection"], ["speed", "#e8c878", Math.round(st.spd), "Vitesse"]].map(([i, c, v, n]) => `<div>${ico(i, c, 24)}<b>${v}</b><small>${n}</small></div>`).join("")}</div>`; }
// traits d'un héros : les trois premiers, le reste replié
function traitsHTML(h) { const L = h.traits.filter(t => TRAITS[t]).map(t => `<div class="tiny"><b class="${TRAITS[t].good ? "good" : "bad"}">${TRAITS[t].n}</b> — ${gl(TRAITS[t].d)}</div>`), n = L.length > 4 ? 3 : 4;
  return L.length ? `<div class="col" style="gap:3px;margin-top:8px">${L.slice(0, n).join("")}${L.length > n ? `<details class="lmore"><summary>${L.length - n} autres traits</summary><div class="col" style="gap:3px;margin-top:4px">${L.slice(n).join("")}</div></details>` : ""}</div>` : ""; }
function heroSheet(h, foot) { modal(heroSheetHTML(h, foot), { wide: 1, onClose: bldBack(), mount: m => fillCanvases(m, c => paintHero(c, h, true)) }); }
function petSkillText(s, id) {
  const out = [], t = s.t || "e";
  const one = s.tgt === "high" ? "l'ennemi le plus robuste" : "l'ennemi le plus blessé";
  const tg = { low: "l'allié le plus blessé", aa: "tout le groupe", e: one, ae: "tous les ennemis à portée" }[t] || "";
  const ranks = s.at && (t === "e" || t === "ae") && s.at.length < 4 ? ` (${s.at.length > 1 ? "rangs" : "rang"} ${s.at.join("-")})` : "";
  const pw = id && typeof petPower === "function" ? petPower(id) : null;
  if (s.m) { const lo = pw ? Math.max(1, Math.round(pw.dmg * .8 * s.m)) : 0, hi = pw ? Math.round(pw.dmg * 1.2 * s.m) : 0; out.push(`Dégâts ${Math.round(s.m * 100)} %${pw ? ` (<b class="num">${lo === hi ? lo : lo + "–" + hi}</b>)` : ""}${s.hits > 1 ? " × " + s.hits + " coups" : ""} sur ${tg}${ranks}`); }
  else if (t === "e" || t === "ae") out.push(`Vise ${tg}${ranks}`);
  if (s.exec) out.push("Dégâts doublés sur une cible sous 35 % PV");
  if (s.cr) out.push(`+${s.cr} % de critique`);
  if (s.heal) out.push(`Soigne ${tg} de ${Math.round(s.heal * 100)} % de ses PV max`);
  if (s.regen) out.push(`Régénération ${Math.round(s.regen * 100)} % (2 t.) sur ${tg}`);
  if (s.shield) out.push(`Bouclier ${Math.round(s.shield * 100)} % des PV (2 t.) sur ${tg}`);
  if (s.leechLow) out.push(`Rend ${Math.round(s.leechLow * 100)} % des dégâts infligés à l'allié le plus blessé`);
  if (s.cleanse1) out.push("Purge une altération de l'allié le plus blessé");
  const fxs = (arr, pre) => { if (!arr || !arr.length) return; const tx = skillText({ t: "s", fx: arr.map(f => Object.assign({ ch: f.ch == null ? 1 : f.ch }, f)) }).replace(/<[^>]+>/g, ""); if (tx) out.push(pre + tx); };
  fxs(s.fx, t === "e" ? "Sur la cible : " : t === "ae" ? "Sur les cibles : " : "");
  fxs(s.afx, "Tout le groupe : ");
  fxs(s.lowfx, "Allié le plus blessé : ");
  if (s.morale) out.push(`+${s.morale} résolution`);
  if (s.ult) out.push(`+${s.ult} jauge d'ultime pour chaque héros`);
  if (s.light) out.push(`+${s.light} lueur`);
  return gl(out.join(" · ") + (s.every ? ` · tous les ${s.every} tours` : s.base ? " · les autres tours" : " · chaque tour"));
}
let petSheet = () => { }; // fiche d'un compagnon : voir 37_770_petsheet_ui.js
ACT.recruitInfo = (i, el, e) => { e && e.stopPropagation(); const h = S.recruits[+i]; if (!h) return; const c = recruitPrice(+i); heroSheet(h, `<div class="row" style="justify-content:flex-end;gap:6px;margin-top:12px"><button class="btn main" data-a="recruit" data-v="${i}">Recruter ${c === 0 ? "· gratuit" : costIc({ gold: c })}</button></div>`); };

ACT.heroTab = t => { UI.heroTab = t; refresh(); };

// compétences pas encore débloquées : grisées, avec le niveau requis
function lockedSkillsHTML(h) { return heroSkillLocked(h).map(([k, l]) => { const sk = skillDef(h, k) || (CLASSES[h.cls].evos[h.evo] || {}).skills[k]; if (!sk) return ""; return `<div class="skl" style="cursor:default;opacity:.5">${ico(sk.ic, "#6a5e52")}<div style="flex:1"><div class="row sp"><b>🔒 ${sk.n}</b><span class="tag">Niveau ${l}</span></div><div class="tiny">${skillText(Object.assign({ id: k }, sk), h)}</div></div></div>`; }).join(""); }
