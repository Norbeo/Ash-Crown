// ===== Tous les écrans simplifiés (24 déc. 2026) =====
// 1 Forge par héros · 2 fiche du héros : un bouton qui le rend plus fort · 3 Taverne et Ménagerie compactes
// 4 Compagnie sans filtres inutiles · 5 Porte : l'équipe et ce qu'il y a à gagner · 6 Options repliées

// gain de puissance affiché sur place : « +12 »
function powPop(el, a, b) { if (!el || b <= a) return; const d = document.createElement("span"); d.className = "powpop"; d.textContent = "+" + fmt(b - a); el.appendChild(d); setTimeout(() => d.remove(), 1200); }
// prochaine amélioration d'un héros : la moins chère entre son arme et son armure
function heroNextUp(h) { return ["wpn", "arm"].map(k => h.gear[k]).filter(it => it && it.up < upCap()).map(it => ({ it, c: upCost(it) })).sort((a, b) => a.c.gold - b.c.gold)[0] || null; }
function heroUpBtn(h) {
  const u = gateOpen(GATE_BY["bldTab:forge:up"]) ? heroNextUp(h) : null; if (!u) return "";
  return `<button class="btn sm ${canPay(u.c) ? "gold" : "ghost off"}" data-a="heroUp" data-v="${h.id}">${u.it.kind === "wpn" ? "Arme" : "Armure"} +${u.it.up + 1} · ${fmt(u.c.gold)} ${ico("coin", "#e8c060", 13)}</button>`;
}
ACT.heroUp = id => {
  const h = heroById(id), u = h && heroNextUp(h); if (!u) return toast("Équipement au maximum de votre Forge.", "bad"); const a = heroPower(h), r = upgradeItem(u.it); if (!r || r.err) return toast((r && r.err) || "Impossible.", "bad");
  sfx("forge"); buzz(15); save(); renderHud(); const b = heroPower(h);
  if (!$("#modal").hidden && UI.bldOpen === "forge") { const y = $("#modal .box").scrollTop; openBuilding("forge", "hero"); $("#modal .box").scrollTop = y; } else refresh();
  requestAnimationFrame(() => powPop(document.querySelector(`[data-pow="${id}"]`), a, b));
};

// ── 1 · Forge : on arrive sur ses héros ; forger, inventaire et atelier restent à un toucher ──
function forgeHeroesHTML() {
  const P = powerPending(), L = S.heroes.slice().sort((a, b) => heroPower(b) - heroPower(a)), N = UI.fhAll ? L.length : 6;
  return `${P.gear ? `<button class="nearc ok" data-a="powerAll">${ico("up", "#8ad06a", 22)}<span class="nct"><b>Renforcer la compagnie</b><small>${P.gear} meilleur${P.gear > 1 ? "s" : ""} objet${P.gear > 1 ? "s" : ""} à porter</small></span><span class="ncp">Un geste</span></button>` : `<p class="small good" style="text-align:center;margin:4px 0 8px">✓ Vos héros portent leur meilleur équipement.</p>`}
    <div class="fhs">${L.slice(0, N).map(h => `<div class="fh">${canvasSlot("h:" + h.id, 54, 54)}<div class="fhm"><div class="row sp" style="flex-wrap:nowrap"><b>${esc(h.name.split(" ")[0])}</b><span class="tiny pow" data-pow="${h.id}">Puissance <b>${fmt(heroPower(h))}</b></span></div><div class="fhg">${["wpn", "arm", "tr1", "tr2"].map(s => slotHTML(h.gear[s], "gearSlot", h.id + ":" + s)).join("")}</div>${heroUpBtn(h)}</div></div>`).join("")}</div>
    ${L.length > N ? `<button class="btn ghost sm" style="display:block;margin:8px auto 0" data-a="fhAll">Voir les ${L.length} héros</button>` : ""}`;
}
ACT.fhAll = () => { UI.fhAll = 1; openBuilding("forge", "hero"); };
{ const ob = openBuilding; openBuilding = function (k, tab) {
    if (k !== "forge") return ob.apply(this, arguments);
    const eff = tab || (UI._bldLast === k ? UI.bldTab : "") || "hero", hero = eff === "hero", r = ob.call(this, k, hero ? "craft" : eff);
    try { const box = $("#modal .box"), bar = box && [...box.querySelectorAll(".tabs")].find(t => t.querySelector('[data-v="forge:craft"]')); if (!bar) return r;
      const up = [...bar.querySelectorAll("button")].find(b => /^forge:(up|tr|sets|gems)$/.test(b.dataset.v)); if (up) up.innerHTML = `${ico("gem")}Atelier`;
      const inv = bar.querySelector('[data-v="forge:inv"]'); if (inv) inv.innerHTML = `${ico("chest")}Objets`;
      bar.insertAdjacentHTML("afterbegin", `<button class="btn sm ${hero ? "on" : ""}" data-a="bldTab" data-v="forge:hero">${ico("helm")}Héros</button>`);
      const foot = box.querySelector("details.lmore, .bldft");
      if (hero) { UI.bldTab = "hero"; if (typeof MNAV !== "undefined" && MNAV.cur) MNAV.cur.bld = { k, tab: "hero" }; const c = bar.querySelector('[data-v="forge:craft"]'); c.classList.remove("on", "chip-on");
        let n = bar.nextElementSibling; while (n && n !== foot && !n.classList.contains("gfirst")) { const x = n.nextElementSibling; n.remove(); n = x; } if (n && n.classList.contains("gfirst")) { let m = n.nextElementSibling; while (m && m !== foot) { const x = m.nextElementSibling; m.remove(); m = x; } }
        const d = document.createElement("div"); d.innerHTML = frTypo(forgeHeroesHTML()); if (foot) foot.before(d); else box.appendChild(d); fillCanvases(d, (c2, id) => { const h = heroById(id.split(":")[1]); if (h) paintHero(c2, h); }); }
      else if (eff === "craft") { // le meilleur palier portable d'abord, les anciens repliés
        const cls = UI.forgeCls && S.heroes.some(h => h.cls === UI.forgeCls) ? UI.forgeCls : (S.heroes[0] || {}).cls, lv = Math.max(1, ...S.heroes.filter(h => h.cls === cls).map(h => h.lvl)), top = Math.min(S.bld.forge, Math.max(1, TIER_LVL.filter(l => l <= lv).length - 1));
        const z = box.querySelector('[data-a="tierZoom"]'), grid = z && z.closest(".grid"); if (grid) { const cards = [...grid.children].filter(c => c.querySelector('[data-a="tierZoom"]')), tOf = c => +c.querySelector('[data-a="tierZoom"]').dataset.v.split(":")[1];
          const best = cards.find(c => tOf(c) === top), low = cards.filter(c => tOf(c) < top); if (best) { best.classList.add("sel"); const h3 = best.querySelector("h3"); if (h3) h3.insertAdjacentHTML("beforeend", ` <span class="tag good">Conseillé</span>`); grid.prepend(best); }
          if (low.length) { const d = document.createElement("details"); d.className = "lmore"; d.innerHTML = `<summary>Paliers inférieurs (${low.length})</summary><div class="grid" style="--min:250px"></div>`; low.forEach(c => d.lastChild.appendChild(c)); grid.after(d); } } }
    } catch (e) { console.warn("forge", e); } return r; }; }
{ const b0 = ACT.bld; ACT.bld = function (k) { if (k === "forge") { sfx("open"); return openBuilding("forge", "hero"); } return b0.apply(this, arguments); }; }

// ── 2 · fiche du héros : le prochain pas en haut, un geste par onglet ──
function heroStepHTML(h) {
  const P = powerPending([h.id]), G = nextGain(h), n = P.n;
  return `<div class="hstep"><div class="row sp" style="flex-wrap:nowrap"><span class="pow" data-pow="${h.id}">Puissance <b>${fmt(heroPower(h))}</b></span>${G ? `<span class="tiny dim" style="text-align:right">Niveau ${G.lvl} : <b class="gold">${G.t}</b></span>` : ""}</div>
    <div class="row" style="gap:8px;margin-top:8px;justify-content:center">${n ? `<button class="btn main" data-a="powerAll" data-v="${h.id}">${ico("up", "#8ad06a", 15)}Renforcer</button>` : ""}${heroUpBtn(h)}</div>${n ? `<div class="tiny dim" style="text-align:center;margin-top:5px">${powTxt(P)}</div>` : ""}</div>`;
}
function skRound(h) { const L = h.skills.map(k => ({ k, r: h.skr[k] || 1 })).filter(x => x.r < skillRankMax(h)), lo = Math.min(...L.map(x => x.r)), T = L.filter(x => x.r === lo), c = skillUpCost(lo || 1); return T.length ? { T, r: lo, gold: c.gold * T.length, essence: c.essence * T.length } : null; }
ACT.skAll = id => { const h = heroById(id), R = h && skRound(h); if (!R) return; const a = heroPower(h); let n = 0; for (const x of R.T) { const r = skillUp(h, x.k); if (r.err) { if (!n) toast(r.err, "bad"); break; } n++; } if (!n) return; sfx("level"); save(); renderHud(); refresh(); toast(`${n} compétence${n > 1 ? "s" : ""} au rang ${roman(R.r + 1)}`, "good"); };
{ const hm = SCREENS.hero.mount; SCREENS.hero.mount = function (id) { const r = hm.apply(this, arguments);
    try { const h = heroById(id), w = $("#view .wrap"); if (!h || !w) return r; const lv = w.querySelector(".hlv"); if (lv) lv.insertAdjacentHTML("afterend", frTypo(heroStepHTML(h)));
      const h2 = [...w.children].find(e => e.tagName === "H2" && /Compétences/.test(e.textContent)), R = skRound(h);
      if (h2 && R) { const d = document.createElement("div"); d.className = "hgo"; const ok = canPay({ gold: R.gold, essence: R.essence }); d.innerHTML = `<button class="btn ${ok ? "main" : "ghost off"}" data-a="skAll" data-v="${h.id}"><span>${R.T.length > 1 ? "Tout" : "La dernière"} au rang ${roman(R.r + 1)}</span> · ${fmt(R.gold)}&nbsp;${ico("coin", "#e8c060", 14)}${R.essence ? ` ${R.essence} ${ico("essence", "#7ad0ff", 14)}` : ""}</button>`; if (h2.nextElementSibling) h2.nextElementSibling.prepend(d); }
      const tp = w.querySelector('[data-a="talentAdd"]'), pan = tp && tp.closest(".panel"); if (pan && talentPoints(h) > talentSpent(h)) { const g = pan.querySelector(".grid"); g.insertAdjacentHTML("beforebegin", `<div class="hgo"><button class="btn main" data-a="talAuto" data-v="${h.id}">Répartir pour moi</button></div>`); }
      const lock = [...w.querySelectorAll('[data-a="setOutfit"].off')]; if (lock.length > 2) { const d = document.createElement("details"); d.className = "lmore"; d.style.width = "100%"; d.innerHTML = `<summary>Tenues à débloquer (${lock.length})</summary><div class="row" style="gap:4px;flex-wrap:wrap"></div>`; const row = lock[0].parentElement; lock.forEach(b => d.lastChild.appendChild(b)); row.appendChild(d); }
      const ds = w.querySelector('[data-a="dismiss"]'); if (ds) ds.insertAdjacentHTML("beforebegin", hubShowBtn(h));
    } catch (e) { console.warn("fiche", e); } return r; }; }
ACT.talAuto = id => { const h = heroById(id); if (!h) return; const W = TAL_ROLE[CLASSES[h.cls].role] || TAL_ROLE.dps, a = heroPower(h); let n = talentSpent(h), g = 0; while (talentPoints(h) > talentSpent(h) && g++ < 2000) if (!talentAdd(h, W[n++ % W.length])) break; sfx("level"); save(); refresh(); toast(`Talents répartis : puissance ${fmt(a)} → ${fmt(heroPower(h))}`, "good"); };

// ── 3 · Taverne : la recrue qui manque au groupe est signalée et placée en tête ──
function recruitBest() {
  const roles = new Set(S.heroes.map(h => CLASSES[h.cls].role)), cls = new Set(S.heroes.map(h => h.cls)), miss = ["tank", "soin", "dps", "soutien"].filter(r => !roles.has(r)); let b = null;
  S.recruits.forEach((h, i) => { const r = CLASSES[h.cls].role, sc = (miss.includes(r) ? 1000 - miss.indexOf(r) * 100 : 0) + (cls.has(h.cls) ? 0 : 40) + h.lvl + (S.gold >= recruitPrice(i) ? 20 : 0); if (!b || sc > b.sc) b = { i, sc, why: miss.includes(r) ? `Il vous manque un ${ROLES[r].n.toLowerCase().replace("dégâts", "attaquant")}` : cls.has(h.cls) ? "La plus forte" : "Nouvelle classe" }; });
  return b;
}
{ const ob = openBuilding; openBuilding = function (k) { const r = ob.apply(this, arguments);
    try { const box = $("#modal .box"); if (!box) return r;
      if (k === "taverne" && UI.tavTab === "rec" && S.recruits.length > 1) { const B = recruitBest(), btn = B && box.querySelector(`[data-a="recruit"][data-v="${B.i}"]`), c = btn && btn.closest(".reccard"); if (c) { c.classList.add("sel"); btn.classList.add("main"); (c.querySelector("canvas") || c.firstChild).insertAdjacentHTML("afterend", `<div class="recwhy">★ ${B.why}</div>`); c.parentElement.prepend(c); } }
      const mo = k === "taverne" && box.querySelector("[data-month]"), tb = mo && mo.nextElementSibling; if (tb && tb.classList.contains("tabs")) tb.after(mo); // les onglets restent en haut
      if (k === "menagerie") box.classList.add("petbox"); else box.classList.remove("petbox");
    } catch (e) { console.warn("taverne", e); } return r; }; }

// ── 4 · Compagnie : filtres et tris seulement quand il y a du monde ──
{ const hh = SCREENS.heroes.html; SCREENS.heroes.html = function () { if (S.heroes.length <= 8) { UI.heroTab = "all"; } let h = hh.apply(this, arguments);
    h = h.replace('<div class="wrap">', `<div class="wrap heroeslist${S.heroes.length <= 8 ? " few" : ""}">`);
    return h.replace(/(data-go="hero" data-arg="([^"]+)"[\s\S]*?)<span class="tiny dim">Puissance ([\d\s\u00a0\u202f]+) · [^<]*<\/span>/g, (m, a, id, p) => { const P = powerPending([id]); return `${a}<span class="tiny">Puissance <b class="gold">${p}</b>${P.gear + P.tal ? ` ${ico("up", "#8ad06a", 13)}` : ""}</span>`; }); }; }

// ── 5 · la Porte : ce que cette victoire rapporte, et l'équipe sous les yeux ──
function xpPrizes(E) {
  if (E.region === "abime") return []; const i = REGIONS.findIndex(r => r.id === E.region), p = S.prog[E.region], t = E.threat || 0, done = p && p.clears && t <= (p.threat || 0), L = [];
  if (done) { const m = sealsOf(E.region).map((k, j) => sealHas(E.region, j) ? null : ["seal", `Sceau « ${SEALS[k].n} » : ${SEALS[k].d(E.region)}`]).filter(Boolean); if (m.length) return m; }
  if (done) return [["seal", `Chapitre scellé : +${Math.round(SEAL_GOLD * 100)} % d'or ici`], ["gem", `Légendaire assuré ${sureLeft() === 1 ? "au prochain gardien" : `dans ${sureLeft()} gardiens au plus`}`]];
  if (!t && REGIONS[i + 1]) { L.push(["map", `Chapitre suivant : ${REGIONS[i + 1].n}`]); const Q = qualNext(i); if (Q) L.push(["gem", `<i style="font-style:normal">Et le butin <b style="color:${Q.c}">${Q.n}</b> commence à tomber</i>`]); }
  const pet = PET_IDS.find(id => PETS[id].unl && PETS[id].unl[0] === i && PETS[id].unl[1] === t + 1 && !S.pets.owned.includes(id)); if (pet) L.push(["paw", `Compagnon : ${PETS[pet].n}`]);
  if (t < 4) L.push(["skull", `Menace ${THREAT_N[t + 1]}, butin plus riche`]); if (!t) L.push(["shard", "3 éclats et de l'or en plus"]);
  return L.slice(0, 3);
}
{ const xl = xpLevelHTML; xpLevelHTML = function (E) { const h = xl.apply(this, arguments); try { const L = xpPrizes(E); if (!h || !L.length) return h;
      return h.replace(/<div class="tiny dim" style="text-align:center;margin-top:4px">Les menaces[^<]*<\/div>/, "").replace(/<\/div>$/, `<div class="xprize"><span class="tiny gold">À gagner</span>${L.map(([i, t]) => `<span>${ico(i, "#ffd27a", 15)}${t}</span>`).join("")}</div></div>`); } catch (e) { return h; } }; }
{ const eh = SCREENS.expe.html; SCREENS.expe.html = function () { const h = eh.apply(this, arguments); if (S.run || !UI.expe || xpCur() !== "map") return h; const E = UI.expe, st = AD().streak || 0;
    const mini = `<button class="xpmini" data-a="xp3" data-v="team" title="Changer la compagnie">${[3, 2, 1, 0].map(i => { const x = heroById(E.party[i]); return x ? `<span class="${isInjured(x) ? "hurt" : ""}">${canvasSlot("ro:" + x.id, 42, 42)}<i>${x.lvl}</i></span>` : `<span class="none">+</span>`; }).join("")}</button>`;
    return h.replace('<div class="stickybar">', () => `<div class="stickybar xpbar">${mini}${st > 1 ? `<span class="small gold xpst">Série de ${st} : ⁠+${Math.round(streakMul() * 100)} % d'or</span>` : ""}`); }; }

// ── 6 · Options : le son et le jeu ouverts, le reste replié ──
{ const om = SCREENS.options.mount; SCREENS.options.mount = function () { const r = om && om.apply(this, arguments);
    try { const H = [...document.querySelectorAll("#view .optsect")]; UI.optOpen = UI.optOpen || {};
      H.forEach((h, i) => { const n = h.textContent.trim(), L = []; let e = h.nextElementSibling; while (e && !e.classList.contains("optsect") && !e.classList.contains("sep")) { L.push(e); e = e.nextElementSibling; }
        const set = () => { const on = UI.optOpen[n] != null ? UI.optOpen[n] : i < 2; h.classList.toggle("shut", !on); L.forEach(x => x.classList.toggle("athid", !on)); }; h.setAttribute("role", "button"); h.tabIndex = 0; h.onclick = () => { UI.optOpen[n] = h.classList.contains("shut"); set(); }; set(); }); } catch (e) { } return r; }; }
