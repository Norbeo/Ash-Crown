// ===== Bastion simplifié (24 déc. 2026) =====
// 1 un seul bouton « Butin » à la place des menus · 2 tout prendre d'un geste, avec révélation · 3 bâtiments sans fenêtre d'explication
// 4 objectif lisible en entier · 5 la suite logique au bilan · 6 prochain déblocage annoncé

// ── 6 · ce que le prochain niveau d'un héros apporte ──
function nextGain(h) {
  const L = []; try { for (const [id, l] of heroSkillLocked(h)) if (l > h.lvl) L.push([l, `compétence « ${skillDef(h, id).n} »`]); } catch (e) { }
  if (h.lvl < EVO_LVL) L.push([EVO_LVL, "choix de sa voie"]); if (h.lvl < APEX_LVL) L.push([APEX_LVL, "apogée"]);
  const t = TIER_LVL.findIndex((l, i) => i > 0 && l > h.lvl); if (t > 0) L.push([TIER_LVL[t], `équipement de palier ${TIER_ROM[t] || roman(t)}`]);
  L.sort((a, b) => a[0] - b[0]); return L[0] ? { lvl: L[0][0], t: L[0][1] } : null;
}
{ const ng = nearGoals; nearGoals = function (max = 3) { return ng.call(this, max + 3).filter(o => !["chestOpen", "wheel", "visitor"].includes(o.a)).slice(0, max).map(o => { if (o.g !== "xp") return o; const h = heroById(o.v), G = h && nextGain(h); return G && G.lvl - h.lvl <= 3 ? Object.assign({}, o, { d: `${G.lvl === h.lvl + 1 ? "Débloque" : `Niveau ${G.lvl}`} : ${G.t}` }) : o; }); }; }
const sureHTML = () => { const l = sureLeft(); return `<div class="sureb"><span>${ico("gem", RARITY[4].c, 18)}<span><b class="rar4">Légendaire assuré</b> ${l === 1 ? "au prochain gardien" : `dans ${l} gardiens au plus`}</span></span><span class="surep">${Array.from({ length: SURE_N }, (_, i) => `<i class="${i < SURE_N - l ? "on" : ""}"></i>`).join("")}</span></div>`; };
{ const nh = nearHTML; nearHTML = function () { const h = nh.apply(this, arguments), n = Object.values(S.prog || {}).some(p => p && p.clears); return h + (n ? sureHTML() : ""); }; }

// ── 1 · la feuille « Butin » : ce qui est prêt, les défis du jour, puis les visites ──
function butinReady() { // récompenses gratuites qui attendent un geste
  const L = [], can = a => { const G = GATE_BY[a]; return !G || gateOpen(G); };
  try { if (can("chestOpen") && chestReady()) L.push({ k: "chest", ic: "chest", n: "Coffre du gardien" }); } catch (e) { }
  try { loginTick(); const A = AD(); if (A.login.claimed !== A.login.last) L.push({ k: "login", ic: "coin", n: "Récompense du jour" }); } catch (e) { }
  try { const n = Array.from({ length: passLvl() }, (_, i) => i + 1).filter(l => !AD().pass.got.includes(l)).length; if (n) L.push({ k: "pass", ic: "star", n: `Saison ×${n}` }); } catch (e) { }
  try { if (huntDone() && !AD().hunt.chest) L.push({ k: "hunt", ic: "skull", n: "Coffre du chasseur" }); } catch (e) { }
  try { const G = goalsAll().filter(g => g.st === "ready" && g.cat === "day" && /^(Défi du jour|Contrat de la Taverne|Quête de la semaine|Dîme)/.test(g.t)); if (G.length) L.push({ k: "day", ic: "scroll", n: G.length > 1 ? `Défis et contrats ×${G.length}` : G[0].t.split(" : ")[0] }); } catch (e) { }
  try { const n = Object.keys(COL_N).reduce((a, c) => a + colClaimable(c).length, 0); if (n) L.push({ k: "col", ic: "book", n: `Collections ×${n}` }); } catch (e) { }
  return L;
}
function butinWheel() { try { return gateOpen(GATE_BY.carnet) && wheelReady(); } catch (e) { return false; } }
const butinCount = () => butinReady().length + (butinWheel() ? 1 : 0) + (powerPending().n ? 1 : 0);
const BUTIN_TILE = { goals: "Objectifs", dailyRun: "Expédition du jour", bounty: "Prime", merchant: "Marchand", visitor: "Visiteur", carnet: "Carnet", trophies: "Trophées" };
function butinTiles() {
  try { hubRailHTML(); } catch (e) { } const out = [], seen = new Set();
  for (const k in RAIL_STORE) for (const b of RAIL_STORE[k]) { const a = (b.match(/data-a="([^"]*)"/) || [])[1]; if (!a || seen.has(a) || ["hubPanel", "chestOpen", "railGrp", "railMore"].includes(a)) continue; seen.add(a);
    const G = GATE_BY[a]; if (G && !gateOpen(G)) continue; if (a === "dailyRun" && S.daily.done) continue;
    const ic = (b.match(/<button[^>]*>([\s\S]*?)<span>/) || [])[1] || "", v = (b.match(/data-v="([^"]*)"/) || [])[1], n = BUTIN_TILE[a] || (b.match(/<span>([^<]*)<\/span>/) || [])[1] || a;
    out.push(`<button class="btile" data-a="${a}"${v != null ? ` data-v="${v}"` : ""}>${ic}<span>${n}</span></button>`); }
  return out.join("");
}
ACT.butin = () => {
  const R = butinReady(), W = butinWheel(), P = powerPending(), all = goalsAll();
  const day = all.filter(g => g.cat === "day" && g.st === "todo" && g.n && g.n[1] > 0 && /^(Défi|Contrat|Quête)/.test(g.t)).sort((a, b) => b.n[0] / b.n[1] - a.n[0] / a.n[1]).slice(0, 3);
  let next = ""; try { if (gateOpen(GATE_BY.chestOpen) && !chestReady()) next = `Prochain coffre dans ${hmTxt(chestLeft())}.`; } catch (e) { }
  modal(`<h2>${ico("chest", "#e8c878")} Butin</h2>
    ${R.length ? `<div class="btake"><div class="btl">${R.map(x => `<span>${ico(x.ic, "#ffd27a", 17)}${x.n}</span>`).join("")}</div><button class="btn main" data-a="butinTake">Tout prendre</button></div>` : `<p class="small dim btnone">${next || "Tout est pris pour l'instant."}</p>`}
    ${W ? `<button class="nearc ok" data-a="wheel">${ico("dice", "#ffb848", 22)}<span class="nct"><b>Roue de la Taverne</b><small>Votre tirage gratuit du jour.</small></span><span class="ncp">Tourner</span></button>` : ""}
    ${P.n ? `<button class="nearc ok" data-a="powerAll">${ico("up", "#8ad06a", 22)}<span class="nct"><b>Renforcer la compagnie</b><small>${[P.gear ? `${P.gear} meilleur${P.gear > 1 ? "s" : ""} objet${P.gear > 1 ? "s" : ""} à porter` : "", P.tal ? `${P.tal} point${P.tal > 1 ? "s" : ""} de talent` : "", P.tree ? `${P.tree} point${P.tree > 1 ? "s" : ""} de Bastion` : ""].filter(Boolean).join(" · ")}</small></span><span class="ncp">Un geste</span></button>` : ""}
    ${day.length ? `<h3 class="bth">Défis en cours</h3><div class="near">${day.map(g => `<div class="nearc" style="cursor:default">${ico(g.ic, "#ffd27a", 20)}<span class="nct"><b>${g.t.replace(/^[^:]*:\s*/, "")}</b><span class="xpt"><i style="--a:0%;--b:${Math.round(100 * g.n[0] / g.n[1])}%"></i></span></span><span class="ncp">${fmt(g.n[0])} / ${fmt(g.n[1])}</span></div>`).join("")}</div><p class="tiny dim" style="margin:5px 0 0;text-align:center">Payés d'office à votre retour au Bastion.</p>` : ""}
    ${Object.values(S.prog || {}).some(p => p && p.clears) ? sureHTML() : ""}
    <h3 class="bth">À visiter</h3><div class="btiles">${butinTiles()}</div>`);
};
ACT.immLamp = ACT.butin; ACT.goalDaily = ACT.butin;

// ── 2 · tout prendre : chaque gain est additionné, les objets se dévoilent du plus humble au plus beau ──
function butinTakeAll() {
  const b0 = { gold: S.gold, shards: S.shards || 0, tomes: S.tomes || 0, ptomes: S.ptomes || 0, mats: Object.assign({}, S.mats), gems: Object.values(S.gems || {}).reduce((a, b) => a + b, 0) }, had = new Set(S.inv.map(i => i.id)), auto = S.opts.autoClaim;
  let chest = null; try { const G = GATE_BY.chestOpen; if ((!G || gateOpen(G)) && chestReady()) chest = chestOpen(); } catch (e) { }
  S.opts.autoClaim = 1; try { autoClaimAll(); carnetClaimAll(); } finally { if (auto === undefined) delete S.opts.autoClaim; else S.opts.autoClaim = auto; }
  const d = (a, b) => Math.max(0, Math.round((a || 0) - (b || 0)));
  return { gold: d(S.gold, b0.gold), shards: d(S.shards, b0.shards), tomes: d(S.tomes, b0.tomes), ptomes: d(S.ptomes, b0.ptomes), fer: d(S.mats.fer, b0.mats.fer), essence: d(S.mats.essence, b0.mats.essence), cendre: d(S.mats.cendre, b0.mats.cendre),
    gems: d(Object.values(S.gems || {}).reduce((a, b) => a + b, 0), b0.gems), items: S.inv.filter(i => !had.has(i.id)).sort((a, b) => a.rar - b.rar), chest };
}
ACT.butinTake = () => {
  const R = butinTakeAll(); save(); renderHud(); butinBadge(); const chips = [], chip = (ic, c, v, n) => { if (v) chips.push(`<span class="rchip" style="--d:${chips.length * 70}ms">${ico(ic, c, 20)}<b data-count="${v}">+${fmt(v)}</b><small>${n}</small></span>`); };
  chip("coin", "#e8c060", R.gold, "or"); chip("shard", "#c090ff", R.shards, R.shards > 1 ? "éclats" : "éclat"); chip("book", "#9ad0ff", R.tomes, R.tomes > 1 ? "tomes" : "tome"); chip("paw", "#c8a070", R.ptomes, "tomes de compagnon"); chip("gem", "#ff9ab0", R.gems, R.gems > 1 ? "gemmes" : "gemme"); chip("iron", "#a8a8a8", R.fer, "ferraille"); chip("essence", "#8ab8ff", R.essence, "essence"); chip("ember", "#ff8a4a", R.cendre, "cendre");
  const slow = S.opts.quick ? 0 : 1, best = {}; // meilleur porteur de chaque objet
  for (const it of R.items) { const L = S.heroes.filter(h => canEquip(h, it)).map(h => ({ h, D: gearDelta(h, it) })).sort((a, b) => b.D.score - a.D.score)[0]; if (L && L.D.score > 0) best[it.id] = L.h; }
  modal(`<h2>${ico("chest", "#e8c878")} ${R.chest && R.chest.tenth ? "Dixième coffre !" : "Votre butin"}</h2>${chips.length ? `<div class="rchips">${chips.join("")}</div>` : ""}
    ${R.items.map((i, k) => { const D = slow * (450 + k * 380), h = best[i.id]; return `<div class="lootc rev r${i.rar}" style="--rc:${RARITY[i.rar].c};--d:${D}ms">${slotHTML(i, "itemInfo", i.id)}<div style="flex:1;min-width:0"><b class="rar${i.rar}">${gearName(i)}</b><div class="tiny dim">${RARITY[i.rar].n}${i.cls ? " · " + CLASSES[i.cls].n : ""} — ${itemLine(i)}</div>${h ? `<div style="margin-top:6px"><button class="btn sm gold" data-a="butinEquip" data-v="${i.id}:${h.id}">${ico("up", "#8ad06a", 12)}Équiper ${esc(h.name.split(" ")[0])}</button></div>` : ""}</div></div>`; }).join("")}
    <div class="row stickgo"><button class="btn main" data-a="closeModal">Continuer</button></div>`, { close: false });
  countUp($("#modal")); sfx("open"); if (R.gold) setTimeout(() => sfx("coin"), 260);
  R.items.forEach((i, k) => { if (i.rar >= 3) setTimeout(() => { if (!$("#modal").hidden) { sfx(i.rar >= 5 ? "level" : "win"); buzz(i.rar >= 5 ? [30, 40, 80] : [20]); } }, slow * (450 + k * 380) + 120); });
};
ACT.butinEquip = (v, el) => { const [iid, hid] = v.split(":"), it = S.inv.find(i => i.id === iid), h = heroById(hid); if (!it || !h || !canEquip(h, it)) return; let sl; if (it.kind === "tr" && h.gear.tr1 && h.gear.tr2) sl = h.gear.tr1.rar <= h.gear.tr2.rar ? "tr1" : "tr2"; const old = h.gear[sl || it.kind]; if (old && old.lock) return toast("L'objet porté est verrouillé.", "bad"); if (equip(h, it, sl) === false) return toast("Ce héros porte déjà ce bibelot.", "bad"); sfx("forge"); save(); const b = document.querySelector(`#modal [data-a="butinEquip"][data-v="${v}"]`); if (b) b.outerHTML = `<span class="small good">✓ Équipé sur ${esc(h.name.split(" ")[0])}</span>`; };
// le bouton lui-même : un coffre, un nombre quand quelque chose attend
function butinBadge() { const b = document.querySelector(".immlamp"); if (!b) return; const n = butinCount(); b.classList.toggle("has", n > 0); let i = b.querySelector("em"); if (n && !i) { i = document.createElement("em"); b.appendChild(i); } if (i) { if (n) i.textContent = n; else i.remove(); } }
{ const bh = SCREENS.bastion.html; SCREENS.bastion.html = function () { if (immersOn()) UI.hubOpen = false; return bh.apply(this, arguments).replace(/<button class="immlamp"[\s\S]*?<\/button>/, () => S.stats && S.stats.runs ? `<button class="immlamp" data-a="butin" title="Butin et défis du jour">${ico("chest", "#ffcf6a", 30)}<small>Butin</small></button>` : ""); }; }
{ const bm = SCREENS.bastion.mount; SCREENS.bastion.mount = function () { const r = bm && bm.apply(this, arguments); try { butinBadge(); clearInterval(UI._butT); UI._butT = setInterval(() => { if (UI.screen === "bastion") butinBadge(); else clearInterval(UI._butT); }, 30000); } catch (e) { } return r; }; }
{ const cm = closeModal; closeModal = function () { const r = cm.apply(this, arguments); if (UI.screen === "bastion") setTimeout(() => { try { butinBadge(); } catch (e) { } }, 0); return r; }; }

// ── 2 bis · « Renforcer la compagnie » : équipement, talents et arbre du Bastion en un geste, puis la puissance avant → après ──
const TAL_ROLE = { tank: ["def", "def", "off", "vol"], soin: ["mas", "mas", "def", "vol"], soutien: ["vol", "mas", "off", "def"], dps: ["off", "off", "omb", "def"] };
// meilleur objet de l'inventaire pour ce héros : mieux adapté à son rôle ET puissance jamais en baisse
function gearBetter(h, kind) {
  const free = (kind === "tr" ? ["tr1", "tr2"] : [kind]).filter(s => !(h.gear[s] && h.gear[s].lock)); if (!free.length) return null;
  const L = S.inv.filter(it => it.kind === kind && canEquip(h, it) && !(kind === "tr" && [h.gear.tr1, h.gear.tr2].some(x => x && x.key === it.key))).sort((a, b) => (b.rar + b.tier * 2 + b.up * .5) - (a.rar + a.tier * 2 + a.up * .5)).slice(0, 14);
  const p0 = heroPower(h); let best = null;
  for (const slot of free) { const old = h.gear[slot]; for (const it of L) { h.gear[slot] = it; const p = heroPower(h); h.gear[slot] = old; if (p <= p0) continue; const sc = (kind === "tr" ? 0 : bestScore(h, it)); if (kind !== "tr" && sc <= 1) continue; const v = sc + (p - p0); if (!best || v > best.v) best = { it, slot, v }; }
    if (!old) for (const it of L) { const v = 1e4 + it.rar; if (!best || v > best.v) best = { it, slot, v }; } } // emplacement vide : toujours rempli
  return best;
}
function gearBest(h) { let n = 0, g = 0; for (const kind of ["wpn", "arm", "tr"]) { let b; while (g++ < 12 && (b = gearBetter(h, kind))) { if (!equip(h, b.it, b.slot)) break; n++; } } return n; }
function powerPending(only) {
  let gear = 0, tal = 0, tree = 0;
  for (const h of only ? S.heroes.filter(x => only.includes(x.id)) : S.heroes) { tal += Math.max(0, talentPoints(h) - talentSpent(h)); for (const kind of ["wpn", "arm", "tr"]) if (gearBetter(h, kind)) gear++; }
  try { if (!only && gateOpen(GATE_BY.btreeAdd)) tree = btreeFree(); } catch (e) { }
  return { gear, tal, tree, n: gear + tal + tree };
}
function powerAll(only) {
  const T = only ? S.heroes.filter(x => only.includes(x.id)) : S.heroes, P0 = T.map(h => [h, heroPower(h)]);
  for (const h of T) { const W = TAL_ROLE[CLASSES[h.cls].role] || TAL_ROLE.dps; let n = talentSpent(h), g = 0; while (talentPoints(h) > talentSpent(h) && g++ < 2000) if (!talentAdd(h, W[n++ % W.length])) break; }
  try { if (!only && gateOpen(GATE_BY.btreeAdd)) { const K = ["vigueur", "or", "xp", "potion", "lueur"]; let g = 0; while (btreeFree() > 0 && g++ < 500) { const k = K.filter(x => btree(x) < BTREE[x].max).sort((a, b) => btree(a) - btree(b))[0]; if (!k || !btreeAdd(k)) break; } } } catch (e) { }
  const E = T.slice().sort((a, b) => heroPower(b) - heroPower(a)).reduce((a, h) => a + gearBest(h), 0);
  return { items: E, L: P0.map(([h, a]) => ({ h, a, b: heroPower(h) })).filter(x => x.b !== x.a).sort((x, y) => (y.b - y.a) - (x.b - x.a)) };
}
ACT.powerAll = v => {
  const R = powerAll(v ? String(v).split(",") : null); save(); renderHud(); const mx = Math.max(1, ...R.L.map(x => x.b));
  modal(`<h2>${ico("up", "#8ad06a")} Compagnie renforcée</h2>${R.L.length ? `<div class="xprs one">${R.L.slice(0, 12).map(({ h, a, b }) => `<div class="xpr">${canvasSlot("xp:" + h.id, 40, 40)}<div class="xpb"><div class="row sp" style="flex-wrap:nowrap"><b>${esc(h.name.split(" ")[0])}</b><span class="tiny">Puissance ${fmt(a)} → <b class="${b >= a ? "good" : "bad"}">${fmt(b)}</b></span></div><div class="xpt"><i style="--a:${(100 * a / mx).toFixed(1)}%;--b:${(100 * b / mx).toFixed(1)}%"></i></div></div></div>`).join("")}</div>` : `<p class="small dim">Vos héros sont déjà au mieux.</p>`}
    <p class="tiny dim" style="text-align:center">Meilleur équipement porté (objets verrouillés gardés), talents répartis selon le rôle de chacun.</p>
    <div class="row stickgo"><button class="btn main" data-a="closeModal">Continuer</button></div>`, { close: false, mount: xpPaint });
  sfx("level"); buzz([20, 40, 60]);
};

// ── 3 · bâtiments : l'explication tient dans la page à la première visite, l'amélioration sur une ligne ──
guideShow = () => false;
function bldFooterLine(k) {
  const c = bldCost(k), l = S.bld[k]; if (!c) return `<div class="bldft"><b>${bldName(k)}</b><span class="small good">Niveau maximal</span></div>`;
  const adv = bldAdvOk(k), pay = canPay(c), gain = { taverne: "plus de recrues, mieux aguerries", forge: `palier ${roman(l + 1)}, améliorations jusqu'à +${(l + 1) * 2}`, chapelle: "une potion de plus par expédition", academie: `compétences jusqu'au rang ${l + 1}`, menagerie: "plus de compagnons", fonderie: `${fmt(fonderieRateAt(l + 1))} or par heure` }[k] || "";
  const need = !adv ? `Niveau d'aventure ${bldAdvReq(k)} requis` : !pay ? (S.gold < c.gold ? `Il manque ${fmt(c.gold - S.gold)} or` : `Il manque ${c.shards - (S.shards || 0)} éclats`) : "";
  return `<div class="bldft ${adv && pay ? "ok" : ""}"><div class="bft"><b>Niveau ${l} → ${l + 1}</b><small>${gain}</small>${need ? `<small class="bfn">${need}</small>` : ""}</div><button class="btn sm ${adv && pay ? "gold" : "ghost off"}" data-a="upBld" data-v="${k}">${fmt(c.gold)} ${ico("coin", "#e8c060", 14)}${c.shards ? ` ${c.shards} ${ico("shard", "#c090ff", 14)}` : ""}</button></div>`;
}
{ const bf = bldFooter; bldFooter = function (k) { let s = ""; try { s = bf.apply(this, arguments).replace(/<div class="sep"><\/div><div class="row sp"><div><b>[\s\S]*$/, ""); } catch (e) { }
    return `${s.trim() ? `<details class="lmore"><summary>Bonus du bâtiment</summary>${s}</details>` : ""}${bldFooterLine(k)}`; }; }
{ const ob = openBuilding; openBuilding = function (k) { const r = ob.apply(this, arguments);
    try { const box = $("#modal .box"); if (!box || $("#modal").hidden || UI.bldOpen !== k) return r; const lore = box.querySelector("p.lore"); S.guideSeen = S.guideSeen || {};
      const tb = [...box.querySelectorAll(".tabs .on,.tabs .gold,.chips .on,.chips .gold")].map(e => e.textContent.replace(/[\d\s()/]/g, "")).join(); // le mot d'accueil ne suit pas d'un onglet à l'autre
      if (GUIDE_FIRST[k] && lore && (!S.guideSeen[k] || UI._gFirst === k && UI._gTab === tb)) { S.guideSeen[k] = 1; UI._gFirst = k; UI._gTab = tb; lore.className = "small gfirst"; lore.innerHTML = frTypo(GUIDE_FIRST[k].join(" ")); } else if (lore) lore.classList.add("bldlore");
      const foot = box.querySelector(".bldft"), det = foot && foot.previousElementSibling && foot.previousElementSibling.matches("details.lmore") ? foot.previousElementSibling : foot;
      const fold = (el, t) => { if (!el || !det) return; const d = document.createElement("details"); d.className = "lmore bfold"; d.innerHTML = `<summary>${t}</summary>`; el.before(d); d.appendChild(el); det.before(d); };
      const panel = re => [...box.querySelectorAll(".panel")].find(p => p.querySelector("h3") && re.test(p.querySelector("h3").textContent));
      if (k === "fonderie") fold(panel(/Marché des éclats/), "Marché des éclats");
      if (k === "menagerie") { const c = box.querySelector("[data-pcoll]"); if (c && det) det.before(c); }
      if (k === "taverne") { // la roue se tourne depuis « Butin »
        const b = box.querySelector('[data-a="wheel"]'), c = b && b.closest(".card"); if (c) c.remove(); }
    } catch (e) { console.warn("bâtiment", e); } return r; }; }
{ const g0 = go; go = function () { UI._gFirst = null; return g0.apply(this, arguments); }; }

// ── 4 · objectif : le lieu en grand, la force du groupe en dessous, « Partir » en vrai bouton ──
{ const nh = nextGoalHTML; nextGoalHTML = function () { let h = nh.apply(this, arguments); if (!h || /nextgoal first/.test(h)) return h;
    try { const g = nextGoal(); if (g && g.a === "goalGo" && g.hot) { const R = regionById(g.v), rl = recLevel(R.id, 0), T = S.heroes.map(x => x.lvl).sort((a, b) => b - a).slice(0, 4), av = Math.round(T.reduce((a, b) => a + b, 0) / Math.max(1, T.length)), ok = av >= rl;
        h = h.replace(/<i>[^<]*<\/i><b>[\s\S]*?<\/b>(<small>[\s\S]*?<\/small>)?/, () => `<i>${R.sub || "Prochain objectif"}</i><b>${R.n}</b><small class="${ok ? "good" : ""}">${ok ? "Gardien à votre portée" : `Vos héros : niv. ${av} · conseillé ${rl}`}</small>`); } } catch (e) { }
    return h; }; }

// ── 5 · bilan : le bouton principal est la suite logique ──
{ const rh = SCREENS.results.html; SCREENS.results.html = function (res) { let s = rh.apply(this, arguments);
    try { s = s.replace(/(data-a="quickStart"[^>]*>[\s\S]*?Repartir)[^<]*(<\/button>)/, "$1$2"); if (!res || res.outcome === "wipe" || UI._wasFlash || S.run) return s; const T = S.heroes.map(x => x.lvl).sort((a, b) => b - a).slice(0, 4), av = T.reduce((a, b) => a + b, 0) / Math.max(1, T.length);
      const nx = REGIONS.find(r => r.id !== "abime" && regionUnlocked(r.id) && !(S.prog[r.id] && S.prog[r.id].clears)); let b = "";
      if (res.outcome === "victory" && nx && nx.id !== res.region && av >= recLevel(nx.id, 0) - 2) b = `<button class="btn main" data-a="goalGo" data-v="${nx.id}">${ico("map")}Chapitre suivant</button>`;
      else if (res.outcome === "victory" && res.threatUp && av >= recLevel(res.threatUp.region, res.threatUp.t) - 3) b = `<button class="btn main" data-a="goalGo" data-v="${res.threatUp.region}:${res.threatUp.t}">${ico("skull")}Menace ${THREAT_N[res.threatUp.t]}</button>`;
      const again = /<button class="btn" data-a="quickStart"[^>]*>[\s\S]*?<\/button>/;
      if (b) s = s.replace(again, ""); else if (again.test(s)) s = s.replace(again, m => { b = `<button class="btn main" data-a="quickStart">${ico("map")}Repartir</button>`; return ""; });
      if (b) s = s.replace(/<button class="btn main" data-go="bastion">([\s\S]*?)<\/button>/, (m, x) => `<button class="btn" data-go="bastion">${x}</button>${b}`); } catch (e) { } return s; }; }

// Objectifs : les talents de toute la compagnie tiennent sur une ligne
{ const ga = goalsAll; goalsAll = function () { const G = ga.apply(this, arguments), T = G.filter(g => g.a === "goalTalent"); if (T.length < 2) return G; const n = S.heroes.reduce((a, h) => a + Math.max(0, talentPoints(h) - talentSpent(h)), 0), i = G.indexOf(T[0]); const L = G.filter(g => g.a !== "goalTalent"); L.splice(i, 0, Object.assign({}, T[0], { t: `${n} points de talent à dépenser`, d: "Répartis d'un geste selon le rôle de chacun.", a: "powerAll", v: "" })); return L; }; }
// « Repartir » dit où il mène quand ce n'est pas la destination de l'objectif
{ const nh = nextGoalHTML; nextGoalHTML = function () { const h = nh.apply(this, arguments); try { const g = nextGoal(), P = S.lastExpe; if (h && g && (!P || (/Gardien à votre portée/.test(h) && String(g.v) !== P.region))) return h.replace(/data-a="quickStart"[^>]*>/, m => `data-a="${g.a}" data-v="${esc(String(g.v == null ? "" : g.v))}">`).replace("<b>Repartir</b>", `<b>${g.a === "goalGo" ? "Partir" : "Voir"}</b>`); if (!h || !P || !g || String(g.v).split(":")[0] === P.region) return h; return h.replace("<b>Repartir</b></span>", `<b>Rejouer</b><i class="ngr">${esc(regionById(P.region).n.replace(/^(Le|La|Les) /, ""))}</i></span>`); } catch (e) { return h; } }; }
