// 25 déc. (v0.293) — Salle des maîtres qui enseigne vraiment (rangs montés sur place), Compagnie renforcée d'un geste,
// tomes lus par l'équipe, événements qui montrent ce qu'on a gagné, ressources qui mènent là où elles servent, compagnons classés par force.

// ── tomes : l'équipe principale rattrape son héros le plus aguerri (le plus en retard d'abord) ; do = 0 : compter seulement ──
function tomePlan(go) {
  let n = Math.min(S.tomes || 0, 999), k = 0; const cap = tomeCap(), T = idleParty().map(h => ({ h, l: h.lvl })); if (!n || !T.length) return 0;
  while (n-- > 0) { const x = T.filter(t => t.l < cap && !t.stop).sort((a, b) => a.l - b.l)[0]; if (!x) break;
    if (go) { S.tomes--; giveXp(x.h, Math.max(1, Math.ceil((xpNeed(x.h.lvl) - x.h.xp) / Math.max(.5, 1 + heroPassives(x.h).filter(p => p.k === "xp").reduce((a, p) => a + p.v, 0))))); if (x.h.lvl === x.l) x.stop = 1; x.l = x.h.lvl; } else x.l++;
    k++; }
  return k;
}
ACT.tomesTeam = () => { const L = idleParty().map(h => [h, h.lvl]), n = tomePlan(1); if (!n) return toast("Votre équipe a déjà le niveau de son héros le plus aguerri.", "bad"); sfx("level"); save(); renderHud(); refresh(); if (!$("#modal").hidden) ACT.resPanel(); toast(`${n} tome${n > 1 ? "s lus" : " lu"} : ${L.filter(([h, l]) => h.lvl > l).map(([h, l]) => `${esc(h.name.split(" ")[0])} ${l} → <b>${h.lvl}</b>`).join(" · ")}`, "good"); };

// ── Salle des maîtres : un rang de plus pour chacun, sans passer par les fiches ──
function mastersHTML() {
  const L = S.heroes.map(h => ({ h, R: skRound(h), p: heroPower(h) })).sort((a, b) => !!b.R - !!a.R || b.p - a.p), N = UI.msAll ? L.length : 6, W = L.filter(x => x.R), g = W.reduce((a, x) => a + x.R.gold, 0), e = W.reduce((a, x) => a + x.R.essence, 0);
  const all = W.length > 1 ? `<button class="nearc ${canPay({ gold: g, essence: e }) ? "ok" : ""}" data-a="skEvery">${ico("up", "#8ad06a", 22)}<span class="nct"><b>Un rang de plus pour tous</b><small>${W.length} héros · +10 % d'efficacité, +5 % après le rang V</small></span><span class="ncp">${fmt(g)}&nbsp;${ico("coin", "#e8c060", 14)}${e ? `&nbsp;${fmt(e)}&nbsp;${ico("essence", "#8ab8ff", 14)}` : ""}</span></button>` : "";
  if (!W.length) return `<h3 class="bth">Rang des compétences</h3><p class="small good" style="text-align:center;margin:4px 0">✓ Toutes au rang maximal pour l'instant.</p><p class="tiny dim" style="text-align:center;margin:0 0 8px">Rang suivant : améliorez ce bâtiment, ou gagnez dix niveaux avec un héros.</p>`;
  return `<h3 class="bth">Rang des compétences</h3>${all}
    <div class="fhs">${L.slice(0, N).map(({ h, R }) => { const r = h.skills.map(k => h.skr[k] || 1), lo = Math.min(...r), hi = Math.max(...r), ok = R && canPay({ gold: R.gold, essence: R.essence });
      return `<div class="fh">${canvasSlot("h:" + h.id, 54, 54)}<div class="fhm"><div class="row sp" style="flex-wrap:nowrap"><b>${esc(h.name.split(" ")[0])}</b><span class="tiny">Rang <b class="gold">${lo === hi ? roman(lo) : `${roman(lo)}–${roman(hi)}`}</b> <span class="dim">sur ${roman(skillRankMax(h))}</span></span></div>${R ? `<button class="btn sm ${ok ? "gold" : "ghost off"}" data-a="mastUp" data-v="${h.id}">Rang ${roman(R.r + 1)} · ${fmt(R.gold)} ${ico("coin", "#e8c060", 13)}${R.essence ? ` ${R.essence} ${ico("essence", "#8ab8ff", 13)}` : ""}</button>` : `<div class="tiny dim">Rang maximal à son niveau.</div>`}</div></div>`; }).join("")}</div>
    ${L.length > N ? `<button class="btn ghost sm" style="display:block;margin:8px auto 0" data-a="msAll">Voir les ${L.length} héros</button>` : ""}`;
}
const mastRedo = () => { const y = $("#modal .box").scrollTop; openBuilding("academie"); $("#modal .box").scrollTop = y; };
function skRoundDo(h) { const R = skRound(h); let n = 0; if (R) for (const x of R.T) { if (skillUp(h, x.k).err) break; n++; } return n; }
ACT.mastUp = id => { const h = heroById(id), n = h ? skRoundDo(h) : 0; if (!n) return toast("Il manque de l'or ou de l'essence.", "bad"); sfx("level"); buzz(15); save(); renderHud(); mastRedo(); };
ACT.skEvery = () => { const W = S.heroes.filter(h => skRound(h)).sort((a, b) => heroPower(b) - heroPower(a)); let n = 0; for (const h of W) n += skRoundDo(h); if (!n) return toast("Il manque de l'or ou de l'essence.", "bad"); sfx("level"); buzz([15, 30, 40]); save(); renderHud(); mastRedo(); toast(`${n} compétences montées d'un rang.`, "good"); };
ACT.msAll = () => { UI.msAll = 1; openBuilding("academie"); };
ACT.btreeAuto = () => { const K = ["vigueur", "or", "xp", "potion", "lueur"]; let n = 0; while (btreeFree() > 0 && n < 500) { const k = K.filter(x => btree(x) < BTREE[x].max).sort((a, b) => btree(a) - btree(b))[0]; if (!k || !btreeAdd(k)) break; n++; } if (n) { sfx("level"); save(); renderHud(); mastRedo(); } };
{ const bt = btreeHTML; btreeHTML = function () { const n = btreeFree(), s = bt.apply(this, arguments); // les points se placent d'un geste ; la remise à zéro n'apparaît que s'il y a quelque chose à reprendre
    return s.replace(/<div class="row" style="justify-content:flex-end;margin-top:6px">[\s\S]*?<\/div>(?=<\/div>$)/, `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:8px">${btreeSpentN() ? `<button class="btn ghost sm" data-a="btreeReset">Reprendre les points</button>` : ""}${n > 1 ? `<button class="btn gold sm" data-a="btreeAuto">Répartir les ${n} points</button>` : ""}</div>`); }; }
function btreeSpentN() { return Object.keys(BTREE).reduce((a, k) => a + btree(k), 0); }
{ const ob = openBuilding; openBuilding = function (k) { const r = ob.apply(this, arguments);
    if (k === "academie") try { const box = $("#modal .box"), foot = box && box.querySelector("details.lmore, .bldft"); if (!box || !S.heroes.length) return r;
      for (const p of [...box.querySelectorAll(":scope > p.small, :scope > p.dim")]) if (!p.classList.contains("gfirst")) p.remove(); // l'explication est dans les boutons
      const tree = [...box.querySelectorAll(".panel")].find(p => /Arbre du Bastion/.test(p.textContent)), d = document.createElement("div"); d.innerHTML = frTypo(mastersHTML());
      if (tree) tree.before(d); else if (foot) foot.before(d); else box.appendChild(d);
      const evo = [...box.querySelectorAll(":scope > h3")].find(h => /Prêts à évoluer/.test(h.textContent)); if (evo) { const L = [evo]; let n = evo.nextElementSibling; while (n && n.matches('.card[data-go="hero"]')) { L.push(n); n = n.nextElementSibling; } L.forEach(e => d.before(e)); } // choisir une voie passe avant tout le reste
      fillCanvases(d, (c, id) => { const h = heroById(id.split(":")[1]); if (h) paintHero(c, h); });
    } catch (e) { console.warn("maitres", e); } return r; }; }

// ── Compagnie : un seul bouton pour renforcer tout le monde ──
{ const hh = SCREENS.heroes.html; SCREENS.heroes.html = function () { const h = hh.apply(this, arguments); try { const P = powerPending(); if (!P.n || S.run) return h;
      const t = powTxt(P);
      return h.replace("</div>", `</div><button class="nearc ok hstr" data-a="powerAll">${ico("up", "#8ad06a", 22)}<span class="nct"><b>Renforcer la compagnie</b><small>${t}</small></span><span class="ncp">Un geste</span></button>`); } catch (e) { return h; } }; }

// ── événement : le résultat garde l'image, montre les gains en jetons, l'état des blessés, et l'objet s'équipe sur place ──
const EV_CHIP = [[/^([+-]\d+) or$/, "coin", "#e8c060", "or"], [/^([+-]\d+) ferraille$/, "iron", "#a8a8a8", "ferraille"], [/^([+-]\d+) essence$/, "essence", "#8ab8ff", "essence"], [/^([+-]\d+) lueur$/, "torch", "#ffb050", "lueur"], [/^([+-]\d+) résolution au prochain combat$/, "banner", "#e8c878", "résolution au prochain combat"], [/^([+-]\d+) expérience$/, "star", "#e8c878", "xp par héros"], [/^([+-]\d+) potion$/, "potion", "#e06a5a", "potion"]];
// un héros réagit : `res` = résultat d'événement, ou directement une humeur (« loot », « hurt »…)
function evSayHTML(res) { const r = S.run && evReact(S.run, res); return r ? `<div class="evsay">${canvasSlotHD("xp:" + r[0].id, 58, 58)}<p>« ${esc(r[1])} »<small>${esc(r[0].name.split(" ")[0])}</small></p></div>` : ""; }
function evResultHTML(E, res, ci) {
  const chips = [], T = []; for (const t of res.text) { let ok = 0; for (const [re, ic, c, n] of EV_CHIP) { const m = t.match(re); if (m) { const v = +m[1]; chips.push(`<span class="rchip ${v < 0 ? "rbad" : ""}" style="--d:${chips.length * 70}ms">${ico(ic, c, 20)}<b>${v < 0 ? "−" : "+"}${fmt(Math.abs(v))}</b><small>${n}</small></span>`); ok = 1; break; } } if (!ok && !/^(Relique obtenue|Butin|Bibelot) : /.test(t)) T.push(t); }
  const k = evImg(evTheme(E)), hurt = res.text.some(t => /blessé\.$|Empoisonnés|reprend des forces/.test(t)), it = res.item;
  return `<h2>${ico("quest", "#b48cff")} ${E.n}</h2>${artHas(k) ? `<div class="evart evres" style="background-image:url(${artUrl(k)})"></div>` : ""}${ci == null || !E.ch[ci] ? "" : `<p class="evpick">${evLabel(S.run, E.ch[ci])}</p>`}${T.map(t => `<p class="evt">${t}</p>`).join("")}${chips.length ? `<div class="rchips">${chips.join("")}</div>` : ""}
    ${hurt ? `<div class="evhp">${runParty().map(h => { const mx = heroStats(h, relicHooks(S.run)).hp, dead = S.run.fallen.includes(h.id), hp = dead ? 0 : h.hp == null ? mx : h.hp; return `<div>${canvasSlot("xp:" + h.id, 34, 34)}<div class="bar hp"><i style="width:${100 * hp / mx}%"></i></div></div>`; }).join("")}</div>` : ""}
    ${res.relic ? `<div class="reward"><span class="icbig">${icoOr("rel_" + res.relic, "gem", "#c87aff", 22)}</span><div style="min-width:0"><b class="gold">Relique : ${RELICS[res.relic].n}</b><div class="tiny">${gl(RELICS[res.relic].d)}</div></div></div>` : ""}
    ${it ? `<div class="lootc r${it.rar}${grandCls(it)}"${grandAttr(it)} style="--rc:${RARITY[it.rar].c};--d:200ms">${slotHTML(it, "itemInfo", it.id)}<div style="flex:1;min-width:0">${itemHead(it)}${lootAdviceHTML(it)}</div></div>` : ""}
    ${ci == null ? "" : evSayHTML(res)}
    <div class="row stickgo"><button class="btn main" data-a="closeModal">Continuer</button></div>`;
}
ACT.evChoice = i => {
  const n = UI.evNode, run = S.run, E = EVENTS.find(e => e.id === n.ev), res = resolveEvent(run, n.ev, +i); n.done = 1; save(); renderHud();
  if (res.fight) { closeModal(); toast(res.text.join("<br>"), "bad"); go("combat", { node: { c: n.c, i: n.i, type: "combat", ambush: 1 } }); return; }
  sfx(res.relic || res.item ? "coin" : "click"); modal(evResultHTML(E, res, +i), { close: false, mount: xpPaint, onClose: () => refresh() }); grandReveal($("#modal"));
};

// ── ressources : une ligne mène à l'endroit où la dépenser ──
ACT.resGo = k => { if (S.run && k !== "tomes") return toast("Au retour au Bastion.", "bad"); if (k === "tomes") return ACT.tomesTeam(); if (k === "gems") return openBuilding("forge", "gems"); if (k === "pet") { closeModal(); return ACT.petInfo ? ACT.petInfo(S.pet) : openBuilding("menagerie"); } if (k === "legend") return openBuilding("taverne", "leg"); openBuilding("forge", "hero"); };
{ const rp = ACT.resPanel; ACT.resPanel = function () { const r = rp.apply(this, arguments); try { const box = $("#modal .box"), R = [...box.querySelectorAll(".row.card")], by = re => R.find(e => re.test((e.querySelector("b") || {}).textContent || ""));
      const go = (re, k, d) => { const e = by(re); if (!e) return; e.dataset.a = "resGo"; e.dataset.v = k; e.style.cursor = "pointer"; const s = e.querySelector(".tiny"); if (d && s) s.innerHTML = frTypo(d); e.insertAdjacentHTML("beforeend", `<span class="dim" style="font-size:20px;margin-left:2px">›</span>`); };
      if (S.run) return r; const n = tomePlan(0); go(/Ferraille|^Essence|^Cendre/, "forge"); go(/^Essence/, "forge"); go(/^Cendre/, "forge"); if (gateOpen(GATE_BY["bldTab:forge:gems"])) go(/^Gemmes/, "gems", "À sertir sur les objets Mythiques et mieux : onglet Gemmes de la Forge.");
      const t = by(/^Tomes d/); if (t) { const s = t.querySelector(".tiny"); if (n) { s.innerHTML = frTypo(`Votre équipe peut gagner ${n} niveau${n > 1 ? "x" : ""} tout de suite.`); t.insertAdjacentHTML("beforeend", `<button class="btn gold sm" data-a="tomesTeam">Lire</button>`); } else s.innerHTML = "Un tome, un niveau, pour un héros en retard sur le plus aguerri. À lire depuis sa fiche."; }
      if (S.ptomes) go(/^Tomes de comp/, "pet", "Un tome, un niveau, pour un compagnon en retard. À lire depuis sa fiche.");
    } catch (e) { console.warn("ressources", e); } return r; }; }

// ── Ménagerie : les miens du plus fort au plus faible, le meilleur signalé ──
const petForce = id => petPower(id).dmg * (petEvolved(id) ? 1.25 : 1);
{ const ob = openBuilding; openBuilding = function (k) { const r = ob.apply(this, arguments); if (k === "menagerie") try { const box = $("#modal .box"), g = box && box.querySelector(".petc") && box.querySelector(".petc").parentElement; if (!g) return r;
      const C = [...g.children].filter(e => e.matches(".petc") && S.pets.owned.includes(e.dataset.v)), top = S.pets.owned.slice().sort((a, b) => petForce(b) - petForce(a))[0]; if (C.length < 3) return r;
      C.sort((a, b) => (b.dataset.v === S.pet) - (a.dataset.v === S.pet) || petForce(b.dataset.v) - petForce(a.dataset.v)); C.slice().reverse().forEach(e => g.prepend(e));
      const e = C.find(x => x.dataset.v === top); if (e && top !== S.pet) { const h = e.querySelector("h3"); if (h) h.insertAdjacentHTML("beforebegin", `<div class="recwhy">★ Le plus fort</div>`); }
    } catch (e) { } return r; }; }

// ── Légendes : le nom, la voie et le don d'abord ; le reste se déplie ──
{ const lh = legendsHTML; legendsHTML = function () { return lh.apply(this, arguments).replace(/<div class="tiny lore">([\s\S]*?)<\/div>\s*<div class="tiny">([\s\S]*?)<\/div>\s*<div class="tiny">([\s\S]*?)<\/div>/g, (m, story, leg, don) => `<div class="small lgdon">${don}</div><details class="lmore"><summary>Son histoire</summary><div class="tiny lore">${story}</div><div class="tiny">${leg}</div></details>`); }; }

// ── l'Abîme a sa carte de résumé comme les chapitres : départ, danger, record à battre, prix de la saison ──
const abLvl = f => runLevel({ region: "abime", floor: f, threat: 0, map: [[], []] }, null), abCps = () => { const L = [1]; for (let f = 5; f <= S.abyss.best; f += 5) L.push(f); return L; };
const abAvg = E => { const L = (E.party || []).map(heroById).filter(Boolean); return L.length ? Math.round(L.reduce((a, h) => a + h.lvl, 0) / L.length) : 0; };
ACT.abStep = d => { const E = UI.expe, L = abCps(), i = clamp(Math.max(0, L.indexOf(E.floor)) + +d, 0, L.length - 1); E.floor = L[i]; E.floorSet = 1; refresh(); };
{ const xl = xpLevelHTML; xpLevelHTML = function (E) { if (E.region !== "abime") return xl.apply(this, arguments); try {
      const L = abCps(), av = abAvg(E); if (E.gouffre) E.floor = 1; else if (!E.floorSet || !L.includes(E.floor)) E.floor = L.filter(f => abLvl(f) <= av + 2).pop() || 1; // départ proposé : le plus profond que la compagnie peut tenir
      if (!S.season) seasonCheck(); const Sn = S.season, i = L.indexOf(E.floor), lv = abLvl(E.floor), P = [["trophy", S.abyss.best ? `Record à battre : profondeur ${S.abyss.best}` : "Premier record à poser"]];
      if (Sn && !Sn.claimed) P.push(["gem", `Profondeur 10 : ${TRINKETS[Sn.relic].n} et 3 éclats`]); if (Sn && MONSTERS[Sn.boss]) P.push(["crown", `Gardien de la saison : ${MONSTERS[Sn.boss].name || MONSTERS[Sn.boss].n}`]);
      return frTypo(`<div class="xplvl panel"><div class="row sp" style="align-items:baseline"><b class="gold" style="font-family:var(--f-head);font-size:18px">${E.gouffre ? "Gouffre de la semaine" : "L'Abîme sans fin"}</b><span class="small">Niveau conseillé <b class="${av < lv ? "bad" : "good"}">${lv}</b> · votre compagnie <b>${av}</b></span></div>
        ${L.length > 1 && !E.gouffre ? `<div class="row abdep"><button class="btn sm ghost" data-a="abStep" data-v="-1" ${i <= 0 ? "disabled" : ""}>‹</button><b>Départ : profondeur ${E.floor}</b><button class="btn sm ghost" data-a="abStep" data-v="1" ${i >= L.length - 1 ? "disabled" : ""}>›</button></div>` : ""}
        <div class="xprize"><span class="tiny gold">À gagner</span>${P.map(([k, t]) => `<span>${ico(k, "#ffd27a", 15)}${t}</span>`).join("")}</div></div>`); } catch (e) { console.warn("abime", e); return ""; } }; }
{ const f0 = ACT.abFloor; ACT.abFloor = function () { UI.expe.floorSet = 1; return f0.apply(this, arguments); }; }

// ── volet Compagnie de la Porte : « Renforcer » d'un geste, seulement s'il y a quelque chose à gagner ──
{ const eh = SCREENS.expe.html; SCREENS.expe.html = function () { const h = eh.apply(this, arguments); if (S.run || !UI.expe || xpCur() !== "team") return h; try { const ids = (UI.expe.party || []).filter(heroById), P = ids.length ? powerPending(ids) : { n: 0 };
      return h.replace(/<button class="btn sm ghost" data-a="autoParty">([\s\S]*?)Composition auto<\/button>/, (m, i) => `<button class="btn sm ghost" data-a="autoParty">${i}Meilleure équipe</button>`)
        .replace(/<button class="btn sm ghost" data-a="expeGear">[\s\S]*?<\/button>/, P.n ? `<button class="btn sm gold" data-a="powerAll" data-v="${ids.join()}">${ico("up", "#8ad06a", 15)}Renforcer</button>` : ""); } catch (e) { return h; } }; }

// ── bilan d'une victoire : porter le butin et placer les points sans repasser par le Bastion ──
{ const rh = SCREENS.results.html; SCREENS.results.html = function (res) { const s = rh.apply(this, arguments); if (!res || res.outcome === "wipe" || S.run) return s; try { const P = powerPending(); if (!P.n) return s;
      const t = powTxt(P);
      return s.replace(/(<div class="rchips[^"]*">[\s\S]*?<\/div>)/, (m, c) => `${c}<button class="nearc ok hstr" data-a="powerAll">${ico("up", "#8ad06a", 22)}<span class="nct"><b>Renforcer la compagnie</b><small>${t}</small></span><span class="ncp">Un geste</span></button>`); } catch (e) { return s; } }; }

// ── bandeau d'objectif : « Partir » toujours présent quand l'objectif est une expédition ──
{ const nh = nextGoalHTML; nextGoalHTML = function () { const h = nh.apply(this, arguments); try { const g = h && !S.run && nextGoal(); if (!g || g.a !== "goalGo" || /class="ngq/.test(h)) return h;
      return h.replace('<span class="nga">›</span>', `<span class="ngq" data-a="goalGo" data-v="${esc(String(g.v == null ? "" : g.v))}">${ico("map", "#e8c878", 16)}<b>Partir</b></span><span class="nga">›</span>`); } catch (e) { return h; } }; }

// ── Saison : la prochaine récompense et les coffres d'abord, la liste complète repliée. Constellations : une ligne par étoile. ──
const passIco = R => R.item ? ["chest", "#ffd27a"] : R.gem ? ["gem", "#e06090"] : R.shards ? ["shard", "#c090ff"] : R.tome ? ["book", "#9ad0ff"] : R.ptome ? ["paw", "#c8a070"] : R.essence ? ["essence", "#8ab8ff"] : R.cendre ? ["ember", "#ff8a4a"] : ["coin", "#e8c060"];
const passTxt = R => R.gold ? `${R.n} · ${fmt(R.gold)} or` : R.gems ? `${R.gems} gemmes taillées` : `${R.n}${R.shards || R.tome || R.ptome || R.essence || R.cendre ? ` ×${R.shards || R.tome || R.ptome || R.essence || R.cendre}` : ""}`;
function seasonHTML() {
  passAdd(0); const P = AD().pass, lv = passLvl(), xp = P.xp % PASS_XP, left = Math.max(0, Math.ceil((passSeason() + 1) * 28 - 3 - Date.now() / 864e5)), end = lv >= PASS_LV, all = Array.from({ length: PASS_LV }, (_, i) => i + 1), wait = all.filter(l => l <= lv && !P.got.includes(l));
  const row = l => { const R = passReward(l), got = P.got.includes(l), ok = l <= lv, [i, c] = passIco(R); return `<div class="pasr ${got ? "got" : ok ? "ok" : ""} ${l === lv + 1 ? "nx" : ""}"><i>${l}</i>${ico(i, c, 20)}<span class="${R.item ? "rar" + R.item : ""}">${passTxt(R)}</span>${got ? '<b class="good">✓</b>' : ok ? `<button class="btn sm gold" data-a="passClaim" data-v="${l}">Prendre</button>` : ""}</div>`; };
  const from = Math.max(1, lv + 1), to = Math.min(PASS_LV, Math.max(10, Math.ceil(from / 10) * 10)), R1 = !end && passReward(lv + 1), [i1, c1] = R1 ? passIco(R1) : ["trophy", "#ffd27a"];
  return `<h2>${ico("star", "#e8c878")} Saison</h2><p class="small dim" style="text-align:center;margin:0 0 8px">Encore ${left} jour${left > 1 ? "s" : ""}. Combats, gardiens, défis et expéditions font avancer les paliers.</p>
    <div class="pasn">${ico(i1, c1, 34)}<div class="nct"><small>${end ? "Tous les paliers sont atteints" : `Palier ${lv + 1} sur ${PASS_LV}`}</small><b class="${R1 && R1.item ? "rar" + R1.item : ""}">${end ? "Saison accomplie !" : passTxt(R1)}</b><span class="xpt"><i style="--a:0%;--b:${end ? 100 : xp}%"></i></span></div>${end ? "" : `<span class="tiny dim">${xp} / ${PASS_XP}</span>`}</div>
    <div class="pasc">${[10, 20, 30, 40, 50].map(l => { const R = passReward(l), got = P.got.includes(l); return `<div class="${got ? "got" : l <= lv ? "ok" : ""}">${ico("chest", RARITY[R.item].c, 24)}<b class="rar${R.item}">${RARITY[R.item].n}</b><small>${got ? "Ouvert" : `palier ${l}`}</small></div>`; }).join("")}</div>
    ${wait.length > 1 ? `<div style="text-align:center;margin-bottom:8px"><button class="btn main" data-a="passAll">Tout prendre (${wait.length})</button></div>` : ""}${wait.length ? wait.map(row).join("") : ""}${end ? "" : `<div class="pasl">${all.filter(l => l >= from && l <= to).map(row).join("")}</div>`}
    <details class="lmore"><summary>Voir les ${PASS_LV} paliers</summary><div class="pasl">${all.map(row).join("")}</div></details>`;
}
function starsHTML() {
  const pts = starPoints(), free = pts - starSpent();
  return `<h2>${ico("star", "#e8c878")} Constellations</h2><p class="small dim" style="text-align:center;margin:0 0 8px">Un point tous les 10 niveaux d'aventure, un par gardien Absolu, trois par cycle. Elles veillent sur toute la compagnie.</p>
    <div class="row sp" style="margin-bottom:6px"><b class="${free ? "good" : "dim"}">${free ? `${free} point${free > 1 ? "s" : ""} à placer` : "Aucun point libre"}</b>${free > 1 ? `<button class="btn gold sm" data-a="starAuto">Répartir les ${free} points</button>` : ""}</div>
    <div class="col">${STARS.map(s => { const r = starRank(s.k), now = s.d.replace(/[\d,]+/, m => String(+(parseFloat(m.replace(",", ".")) * r).toFixed(1)).replace(".", ",")); return `<div class="starr ${r ? "on" : ""}"><span class="nct"><b>${s.n}</b><small>${r ? `<span class="good">${now}</span>${r < STAR_MAX ? "" : " (complète)"}` : `${s.d} par rang`}</small><span class="xpt"><i style="--a:0%;--b:${100 * r / STAR_MAX}%"></i></span></span><span class="tiny gold">${r} / ${STAR_MAX}</span><button class="btn sm ${free > 0 && r < STAR_MAX ? "gold" : "ghost off"}" data-a="starBuy" data-v="${s.k}">+1</button></div>`; }).join("")}</div>`;
}
ACT.passAll = () => { const b = S.gold, G = []; for (let l = 1; l <= passLvl(); l++) { const R = passClaim(l); if (R && R.it) G.push(R.it); } sfx("level"); buzz([20, 40, 60]); save(); renderHud(); ACT.carnet("pass"); toast(`Paliers pris${S.gold > b ? ` : +${fmt(S.gold - b)} or` : ""}${G.map(it => ` · <b class="rar${it.rar}">${gearName(it)}</b>`).join("")}`, "good"); };
ACT.starAuto = () => { const K = STARS.map(s => s.k); let n = 0; while (starSpent() < starPoints() && n < 400) { const k = K.filter(x => starRank(x) < STAR_MAX).sort((a, b) => starRank(a) - starRank(b) || K.indexOf(a) - K.indexOf(b))[0]; if (!k || !starBuy(k)) break; n++; } if (!n) return; sfx("level"); buzz(20); save(); ACT.carnet("stars"); };
{ const c0 = ACT.carnet; ACT.carnet = function (tab) { const t = tab || UI.carnetTab || "login"; if (t !== "pass" && t !== "stars") return c0.apply(this, arguments); UI.carnetTab = t; const old = $("#modal .box"), y = old && !$("#modal").hidden && old.dataset.cn === t ? old.scrollTop : 0;
    modal(frTypo(t === "pass" ? seasonHTML() : starsHTML())); const bx = $("#modal .box"); if (bx) { bx.dataset.noat = 1; bx.dataset.cn = t; bx.scrollTop = y; } }; }

// ── Tenues : une galerie, on touche celle qu'on veut porter (la fiche ne garde que la tenue du moment) ──
{ const vo = vetOutfitHTML; vetOutfitHTML = function (h) { const cur = OUTFITS.find(o => o.k === (h.outfit || "")) || OUTFITS[0], n = OUTFITS.filter(o => outfitOk(h, o.k)).length;
    return vo.apply(this, arguments).replace(/<div class="row" style="gap:4px;margin-top:6px"><span class="tiny dim">Tenue :<\/span>[\s\S]*?<\/button><\/div>/, `<div class="row sp" style="gap:8px;margin:8px 0;flex-wrap:nowrap"><span><span class="tiny dim">Tenue</span><br><b>${cur.n}</b></span><button class="btn sm gold" data-a="outfitPreview" data-v="${h.id}">${ico("eye")}Changer (${n} sur ${OUTFITS.length})</button></div>`); }; }
ACT.outfitPreview = id => { const h = heroById(id); if (!h) return; const L = OUTFITS.map((O, i) => ({ O, i, ok: outfitOk(h, O.k) })).sort((a, b) => b.ok - a.ok || a.i - b.i), y = !$("#modal").hidden && $("#modal .box .ofg") ? $("#modal .box").scrollTop : 0, nx = L.find(x => !x.ok && !x.O.trial);
  modal(`<h2>${ico("helm", "#e8c878")} Tenues ${deNom(esc(h.name.split(" ")[0]))}</h2>${nx ? `<p class="small dim" style="text-align:center;margin:0 0 8px">Prochaine : ${nx.O.n}, encore ${nx.O.need - ((S.classWins || {})[h.cls] || 0)} gardiens à vaincre avec cette classe.</p>` : ""}<div class="ofg">${L.map(({ O, ok }) => { const cur = (h.outfit || "") === O.k;
    return `<button class="ofc ${cur ? "sel" : ""} ${ok ? "" : "lock"}" ${ok ? `data-a="setOutfit" data-v="${h.id}:${O.k}"` : "disabled"}>${canvasSlotHD("of:" + O.k, 104, 138, 2.5)}<b>${O.n.replace(/^Tenue (d'|des |de la |de |)/, "").replace(/ \((.*)\)/, "").replace(/^./, c => c.toUpperCase())}</b><small class="${cur ? "good" : ""}">${cur ? "Portée" : ok ? "" : O.trial ? "Épreuve de classe" : `${(S.classWins || {})[h.cls] || 0} / ${O.need}`}</small></button>`; }).join("")}</div>`,
    { wide: 1, mount: m => { m.dataset.noat = 1; const b = $("#modal .box"); if (b) b.dataset.noat = 1; fillCanvases(m, (c, cid) => { const k = cid.slice(3), K = Object.assign({}, heroLook(h)); K.outfit = k || null; K.key = K.key.replace(/^[^|]*/, k || ""); const sp = heroSprite(K, {}, 0, c.height / 200); if (sp && !sp.blank) heroFit(c, sp, K); }); } }); if (y) $("#modal .box").scrollTop = y; };
{ const so = ACT.setOutfit; ACT.setOutfit = function () { const r = so.apply(this, arguments); sfx("click"); return r; }; }
