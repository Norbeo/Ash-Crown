/* Finitions du 25 déc. 2026 : colporteur en un geste, carte de fin de chapitre qui montre ce qui s'ouvre. */
// ── colporteur : pour un objet, une seule phrase (à qui il sert, ce qu'il apporte) et l'achat l'équipe aussitôt ──
function shopBest(it) {
  const run = S.run, rh = relicHooks(run), L = runParty().filter(h => !run.fallen.includes(h.id) && canEquip(h, it)).map(h => ({ h, D: gearDelta(h, it, rh) })).sort((a, b) => b.D.score - a.D.score);
  return L[0] && L[0].D.score > 0 ? L[0] : L.length ? { none: 1 } : null;
}
function shopWhy(it) {
  const B = shopBest(it); if (!B) return `<div class="tiny dim">Aucun héros du groupe ne peut le porter.</div>`; if (B.none) return `<div class="tiny dim">Rien de mieux que votre équipement.</div>`;
  const pc = (n, v) => v >= .01 ? `<span class="chip up">${n} +${Math.round(v * 100)} %</span>` : ""; const why = pc("Dégâts", B.D.dps || 0) + pc("Survie", B.D.surv || 0) || `<span class="chip up">Meilleur</span>`;
  return `<div class="shopw">${ico("up", "#8ad06a", 13)}<b>${esc(B.h.name.split(" ")[0])}</b>${why}</div>`;
}
showShop = function (n) {
  const have = S.run.gold + S.gold, rows = n.stock.map((o, i) => {
    const poor = have < o.cost, B = o.it && !o.sold ? shopBest(o.it) : null, eq = B && B.h;
    return `<div class="shopr card ${o.sold ? "sold" : ""}"><div class="shopt"><b class="${o.it ? "rar" + o.it.rar : ""}">${o.n}</b><div class="tiny dim">${o.it ? itemLine(o.it) : o.d}</div>${o.it && !o.sold ? shopWhy(o.it) : ""}</div><button class="btn sm ${o.sold || poor ? "ghost off" : eq ? "gold" : ""}" data-a="buy" data-v="${i}">${o.sold ? "Vendu" : `${eq ? "<small>Acheter et équiper</small>" : ""}<span>${fmt(o.cost)} ${ico("coin", "#e8c060", 15)}</span>`}</button></div>`;
  }).join("");
  modal(`${artHas("por_colporteur") ? `<img src="assets/por_colporteur.webp" alt="" class="shopp">` : ""}<h2>${ico("coin", "#7ad0a0")} Le colporteur</h2><p class="lore">« Tout se paie, voyageurs. Surtout ici. »</p><div class="shopg">${ico("coin", "#e8c060", 18)}<b class="gold">${fmt(have)}</b><span class="tiny dim">à dépenser</span></div>${rows}<div class="row stickgo" style="justify-content:flex-end"><button class="btn main" data-a="leaveShop">Partir</button></div>`, { close: false });
  UI.shopNode = n;
};
{ const b0 = ACT.buy; ACT.buy = i => {
    const o = UI.shopNode && UI.shopNode.stock[+i], B = o && o.it && !o.sold ? shopBest(o.it) : null; if (!o || !o.it || !B || !B.h) return b0(i);
    if (!shopBuy(S.run, UI.shopNode, +i)) return toast("Pas assez d'or.", "bad"); const it = o.it, h = B.h; let sl;
    if (it.kind === "tr" && h.gear.tr1 && h.gear.tr2) sl = [["tr1", h.gear.tr1], ["tr2", h.gear.tr2]].sort((a, b) => (a[1].rar || 0) - (b[1].rar || 0) || (a[1].tier || 0) - (b[1].tier || 0))[0][0]; // deux bibelots portés : le moins rare laisse sa place
    const ok = runEquip(h, it, S.run, sl); sfx(ok ? "forge" : "coin"); save(); renderHud(); showShop(UI.shopNode); toast(ok ? `${ico("up", "#8ad06a", 13)} <b class="rar${it.rar}">${gearName(it)}</b> : équipé sur ${esc(h.name.split(" ")[0])}. L'ancien objet part au butin.` : "Objet ajouté au butin.", "good"); }; }

// ── fin de chapitre : ce que la victoire ouvre, annoncé sur la carte « Libéré » ──
function chapterOpens(reg) {
  const i = REGIONS.findIndex(r => r.id === reg), L = [], nx = REGIONS[i + 1]; if (i < 0) return L;
  if (nx && regionUnlocked(nx.id)) L.push(["map", nx.sub || "Chapitre suivant", nx.n]); { const Q = qualNext(i); if (Q && nx && regionUnlocked(nx.id)) L.push(["gem", "Le butin s'enrichit", `Qualité ${Q.n}`]); }
  const pet = PET_IDS.find(id => PETS[id].unl && PETS[id].unl[0] === i && PETS[id].unl[1] === 1); if (pet) L.push(["paw", S.pets.owned.includes(pet) ? "Compagnon offert, il vous rejoint" : "Nouveau compagnon à la Ménagerie", petName(pet)]);
  if (reg === "bourg") L.push(["cloak", "La compagnie à vos couleurs", "Votre livrée"]);
  const sky = Object.keys(SKIES).find(k => SKIES[k].need === reg); if (sky) L.push(["moon", "Un nouveau ciel sur votre Bastion", SKIES[sky].n]);
  L.push(["skull", "Menace II, pour revenir ici", "Butin plus riche"]); return L;
}
{ const c0 = chapterCard; chapterCard = function (reg) { c0.apply(this, arguments); try { const el = $("#chapcard"); if (!el || el.querySelector(".chopen")) return; const L = chapterOpens(reg); if (!L.length) return;
    el.insertAdjacentHTML("beforeend", `<div class="chopen">${L.map(([ic, a, b], k) => `<div style="animation-delay:${1.1 + k * .45}s">${ico(ic, "#ffd27a", 30)}<span><small>${a}</small><b>${esc(b)}</b></span></div>`).join("")}</div>`); } catch (e) { } }; }
// la prochaine préparation s'ouvre sur le chapitre qui vient d'être débloqué
{ const c1 = chapterCard; chapterCard = function (reg) { try { const nx = REGIONS[REGIONS.findIndex(r => r.id === reg) + 1]; if (nx && regionUnlocked(nx.id)) { UI.expe = UI.expe || {}; UI.expe.region = nx.id; UI.expe.threat = 0; } } catch (e) { } return c1.apply(this, arguments); }; }

// ── notifications : une seule à la fois, jamais par-dessus un bouton. Les nouvelles du jeu (record, succès, nouveauté…) attendent le Bastion,
//    réunies en un seul bandeau ; toucher = la liste. Seules les réponses à un geste du joueur s'affichent aussitôt. ──
const NEWS = { list: [], n: 0, t: 0 };
const NEWS_RE = /Nouveau : |Et aussi|Record battu|Série de victoires|salle secrète|Succès : |Palier \d|Jour \d|récompense obtenue|Recyclage automatique|Inventaire plein|apprend|garde une cicatrice|a terrassé|a tué|Héritage de/;
const newsTxt = m => String(m).replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
{ const t0 = toast; toast = function (msg, kind = "") {
    if (HASWIN && kind !== "hint" && NEWS_RE.test(newsTxt(msg))) { NEWS.list.unshift({ msg, kind, at: Date.now() }); NEWS.list.length = Math.min(40, NEWS.list.length); NEWS.n++; newsLater(); return; }
    if (HASWIN && kind !== "hint") { const box = $("#toasts"), old = box && [...box.querySelectorAll(".toast:not(.hint):not(.tpile)")].pop();
      if (old && Date.now() - (+old.dataset.at || 0) < 260) { old.insertAdjacentHTML("beforeend", "<br>" + msg); return; } // deux réponses au même geste : une seule bulle
      if (box) box.querySelectorAll(".toast:not(.hint)").forEach(e => e.remove()); }
    const r = t0.apply(this, arguments); try { const l = [...$("#toasts").children].pop(); if (l && !l.dataset.at) l.dataset.at = Date.now(); } catch (e) { } return r; }; }
function newsLater() { clearTimeout(NEWS.t); if (NEWS.n && UI.screen === "bastion") NEWS.t = setTimeout(newsShow, 1100); }
function newsShow() {
  if (!NEWS.n || UI.screen !== "bastion") return; if (!$("#modal").hidden || document.querySelector(".calmret,#ny") || document.getElementById("chapcard") || ($("#cine") && !$("#cine").hidden)) { NEWS.t = setTimeout(newsShow, 1500); return; }
  const L = NEWS.list.slice(0, NEWS.n), top = L.find(x => /Nouveau : /.test(newsTxt(x.msg))) || L[0], m = newsTxt(top.msg).replace(/^✦\s*/, ""), short = /^Nouveau : /.test(m) ? (top.msg.match(/Nouveau : ([^<]+)/) || [0, m])[1] : m; NEWS.n = 0;
  const d = document.createElement("div"); d.className = "calmret news"; d.innerHTML = `<span class="ct">${/^Nouveau : /.test(m) ? "Nouveau au Bastion" : "Nouvelle"}</span><span class="cb">${esc((short.length > 96 ? short.slice(0, 94) + "…" : short).replace(/^\s*./, c => c.toUpperCase()))}</span>${L.length > 1 ? `<small>et ${L.length - 1} autre${L.length > 2 ? "s" : ""} — toucher pour lire</small>` : ""}`;
  d.onclick = () => { d.remove(); ACT.toastPile(); }; document.body.appendChild(d); setTimeout(() => d.classList.add("out"), 5200); setTimeout(() => d.remove(), 6100);
}
ACT.toastPile = () => { const L = NEWS.list.concat(TPILE.list, UI.pileOld || []).sort((a, b) => b.at - a.at).slice(0, 40); TPILE.list.length = 0; NEWS.n = 0;
  modal(`<h2>${ico("scroll", "#e8c878")} Nouvelles</h2>${L.length ? `<div class="col">${L.map(x => `<div class="card toastline ${x.kind}" style="cursor:default;padding:8px 11px">${x.msg}</div>`).join("")}</div>` : '<p class="small dim">Rien de nouveau.</p>'}<div class="row stickgo" style="justify-content:flex-end"><button class="btn" data-a="closeModal">Fermer</button></div>`); };
{ const g0 = go; go = function (scr) { try { document.querySelectorAll("#toasts .toast").forEach(e => { if (Date.now() - (+e.dataset.at || 0) > 200) e.remove(); }); document.querySelectorAll(".calmret").forEach(e => e.remove()); } catch (e) { } const r = g0.apply(this, arguments); newsLater(); return r; }; }

// ── compétence apprise : annoncée dans la fenêtre de victoire, avec son icône, et équipée sur place si on veut ──
ACT.lrnOpen = (v, el) => { const b = el.closest(".learned"), sl = b && b.querySelector(".lrnsl"), t = b && b.querySelector(".lrnt"); if (!sl) return; sl.hidden = false; el.remove(); if (t) t.textContent = "À la place de :"; };
ACT.lrnSee = (v, el) => { const [hid, id] = v.split(":"), h = heroById(hid), k = h && skillDef(h, id), box = el.closest(".lrnbox"), D = box && box.querySelector(".lrndet"); if (!k || !D) return; const on = el.classList.contains("on"); for (const b of box.querySelectorAll(".lrnc")) b.classList.remove("on"); if (on) { D.innerHTML = ""; return; } el.classList.add("on"); const has = h.skills.includes(id);
  D.innerHTML = frTypo(`<div class="reward learned"><div style="min-width:0;flex:1"><div class="tiny lrnd">${skillText(k, h)}</div><div class="tiny lrnt">${has ? "Déjà prête au combat." : `Quatre vont au combat. ${esc(h.name.split(" ")[0])} la prend à la place de :`}</div>${has ? "" : `<div class="lrnsl">${h.skills.map((s0, i) => { const o = skillDef(h, s0); return o ? `<button class="btn sm" data-a="lrnPut" data-v="${h.id}:${id}:${i}">${ico(o.ic || "star", "#d8b878", 20)}${esc(o.n)}</button>` : ""; }).join("")}</div>`}</div></div>`); };
ACT.lrnPut = (v, el) => { const [hid, id, i] = v.split(":"), h = heroById(hid); if (!h || h.skills.includes(id)) return; const old = skillDef(h, h.skills[+i]); h.skills[+i] = id; save(); sfx("level"); const box = el.closest(".learned"); if (box) { box.classList.add("done"); const t = box.querySelector(".lrnt"), sl = box.querySelector(".lrnsl"); if (t) t.innerHTML = `Équipée à la place de ${esc(old ? old.n : "l'ancienne")}.`; if (sl) sl.remove(); } };
{ const u0 = skillUnlockCheck; skillUnlockCheck = function (h) { const f = u0.apply(this, arguments); if (f && f.length && HASWIN) { UI.learned = (UI.learned || []).concat(f.map(id => ({ h: h.id, id }))).slice(-8); } return f; }; }
{ const r0 = rewardModal; rewardModal = function () { const r = r0.apply(this, arguments); try { const L = UI.learned || []; UI.learned = []; const box = $("#modal .box"), x = box && box.querySelector(".xprs"); if (L.length && x) {
      const N = L.filter(l => { const h = heroById(l.h); return h && skillDef(h, l.id); });
      if (N.length > 1) { x.insertAdjacentHTML("afterend", frTypo(`<div class="lrnbox"><div class="lrnh">${N.length} compétences apprises</div><div class="lrng">${N.map(l => { const h = heroById(l.h), k = skillDef(h, l.id); return `<button class="lrnc" data-a="lrnSee" data-v="${h.id}:${l.id}">${ico(k.ic || "star", "#ffd27a", 38)}<span><b>${esc(k.n)}</b><i>${esc(h.name.split(" ")[0])}</i></span></button>`; }).join("")}</div><div class="lrndet"></div></div>`)); }
      else x.insertAdjacentHTML("afterend", frTypo(L.map(l => { const h = heroById(l.h), k = h && skillDef(h, l.id); return k ? `<div class="reward learned">${ico(k.ic || "star", "#ffd27a", 34)}<div style="min-width:0;flex:1">${L.length > 1 && !h.skills.includes(l.id) ? `<button class="btn sm lrno" data-a="lrnOpen">Équiper</button>` : ""}<b class="gold">${esc(h.name.split(" ")[0])} apprend ${esc(k.n)}</b><div class="tiny lrnd">${skillText(k, h)}</div><div class="tiny lrnt">${h.skills.includes(l.id) ? "Déjà prête au combat." : L.length > 1 ? "" : "Quatre vont au combat. Elle peut remplacer :"}</div>${h.skills.includes(l.id) ? "" : `<div class="lrnsl" ${L.length > 1 ? "hidden" : ""}>${h.skills.map((s0, i) => { const o = skillDef(h, s0); return o ? `<button class="btn sm" data-a="lrnPut" data-v="${h.id}:${l.id}:${i}">${ico(o.ic || "star", "#d8b878", 20)}${esc(o.n)}</button>` : ""; }).join("")}</div>`}</div></div>` : ""; }).join(""))); } } catch (e) { } return r; }; }

// ── marchand ambulant : acheter d'un côté, vendre de l'autre ; le meilleur article en premier, avec le héros à qui il profite ──
function stockBest(it) { // gain de puissance si le meilleur porteur l'équipe (emplacements verrouillés exclus)
  const kind = it.kind, slots = kind === "tr" ? ["tr1", "tr2"] : [kind]; let best = null, can = 0;
  for (const h of S.heroes) { if (!canEquip(h, it)) continue; if (kind === "tr" && slots.some(s => h.gear[s] && h.gear[s].key === it.key)) continue; can++; const p0 = heroPower(h);
    for (const s of slots) { const old = h.gear[s]; if (old && old.lock) continue; h.gear[s] = it; const g = heroPower(h) - p0; h.gear[s] = old; if (g > 0 && (!best || g > best.g)) best = { h, slot: s, g: Math.round(g) }; } }
  return best || { none: can ? 1 : 2 };
}
const mSpare = () => mSellPool().filter(it => it.rar <= 4); // superflu : ni verrouillé, ni unique, ni utile à un héros, jusqu'à Légendaire
ACT.mTab = t => { UI.mTab = t; ACT.merchant(); };
ACT.mSpareSell = () => mSellList(mSpare());
ACT.merchant = () => {
  const M = merchantStock(), sell = UI.mTab === "sell"; let body;
  if (!sell) body = `<p class="lore">« Je ne reste qu'un jour. Demain, je serai loin… ou mort. »</p>` + M.items.map((o, i) => ({ o, i })).sort((a, b) => a.o.sold - b.o.sold || b.o.it.rar - a.o.it.rar).map(({ o, i }) => { const B = o.sold ? {} : stockBest(o.it), poor = S.gold < o.cost;
    return `<div class="shopr mshop card ${o.sold ? "sold" : ""}">${slotHTML(o.it, "itemInfo", o.it.id)}<div class="shopt"><b class="rar${o.it.rar}">${gearName(o.it)}</b> <span class="tiny dim">${RARITY[o.it.rar].n}</span>${B.h ? `<div class="shopw">${ico("up", "#8ad06a", 13)}<b>${esc(B.h.name.split(" ")[0])}</b><span class="chip up">Puissance +${B.g}</span></div>` : B.none ? `<div class="tiny dim">${B.none === 2 ? "Aucun de vos héros ne peut le porter." : "Rien de mieux que votre équipement."}</div>` : ""}<details class="lmore"><summary>Détails</summary><div class="tiny dim">${itemLine(o.it)}</div></details></div><button class="btn sm ${o.sold || poor ? "ghost off" : B.h ? "gold" : ""}" data-a="merchantBuy" data-v="${i}">${o.sold ? "Vendu" : `${B.h ? "<small>Acheter et équiper</small>" : ""}<span>${fmt(o.cost)} ${ico("coin", "#e8c060", 15)}</span>`}</button></div>`; }).join("") + `<p class="tiny dim" style="text-align:center">Nouvelle marchandise chaque jour.</p>`;
  else { const L = mSpare(), g = L.reduce((a, it) => a + sellPrice(it), 0);
    body = `<div class="card mspare" style="cursor:default"><b>${L.length ? `${L.length} objet${L.length > 1 ? "s" : ""} en trop` : "Rien en trop"}</b><div class="tiny dim">Aucun héros n'y gagnerait. Verrouillés, uniques et Mythiques restent chez vous.</div>${L.length ? `<button class="btn gold" data-a="mSpareSell">Tout vendre · ${fmt(g)} ${ico("coin", "#e8c060", 16)}</button>` : ""}</div><details class="lmore" ${UI.mSellOpen ? "open" : ""} ontoggle="UI.mSellOpen=this.open"><summary>Choisir objet par objet</summary>${merchantSellHTML()}</details>`; }
  modal(`${artHas("por_marchand") ? `<img src="assets/por_marchand.webp" alt="" class="shopp">` : ""}<h2>${ico("coin", "#e8c060")} Le marchand</h2><div class="shopg">${ico("coin", "#e8c060", 18)}<b class="gold">${fmt(S.gold)}</b><span class="tiny dim">à dépenser</span></div><div class="tabs mtabs"><button class="btn sm ${sell ? "" : "on"}" data-a="mTab" data-v="buy">Acheter</button><button class="btn sm ${sell ? "on" : ""}" data-a="mTab" data-v="sell">Vendre</button></div>${body}`);
};
ACT.merchantBuy = i => { const o = merchantStock().items[+i], B = o && !o.sold ? stockBest(o.it) : null, r = merchantBuy(+i); if (r.err) return toast(r.err, "bad"); let ok = 0; if (B && B.h) try { ok = equip(B.h, r.ok, B.slot); } catch (e) { }
  sfx(ok ? "forge" : "coin"); save(); renderHud(); ACT.merchant(); toast(ok ? `${ico("up", "#8ad06a", 13)} <b class="rar${r.ok.rar}">${gearName(r.ok)}</b> : équipé sur ${esc(B.h.name.split(" ")[0])}.` : `<b class="rar${r.ok.rar}">${gearName(r.ok)}</b> : rangé dans l'inventaire.`, "good"); };

// ── grand écran : la compagnie en pied (jusqu'à dix héros), au lieu de petites cartes en haut d'un écran vide ──
// téléphone tenu droit : deux colonnes d'illustrations, puis trois colonnes de bustes quand la compagnie grandit
const heroesTel = () => typeof innerWidth === "number" && innerWidth <= 700 && innerHeight > innerWidth;
const heroesBig = () => typeof innerWidth === "number" && S && S.heroes.length <= 10 && (heroesTel() || innerWidth >= 1000 && innerHeight >= 600);
{ const hh = SCREENS.heroes.html, hm = SCREENS.heroes.mount; SCREENS.heroes.html = function () { let h = hh.apply(this, arguments); const big = heroesBig(), tel = heroesTel(); if (!big && !tel) return h;
    h = h.replace('class="wrap heroeslist', `class="wrap heroeslist ${big ? "hbig" : "hcomp"}${tel ? " tel" : ""}`);
    return h.replace(/<canvas data-cv="h:([^"]+)"[^>]*><\/canvas>/g, (m, id) => big ? tel ? canvasSlotHD("hf:" + id, 180, 225, 2.5) : canvasSlotHD("hf:" + id, 256, 320, 2) : canvasSlotHD("h:" + id, 118, 118, 2.5)); };
  SCREENS.heroes.mount = function () { if (!heroesBig()) return hm.apply(this, arguments); fillCanvases($("#view"), (c, id) => { const p = id.split(":"), h = heroById(p[1]); if (h) paintHero(c, h, p[0] === "hf"); }); fitText("#view .hbig .card h3"); }; }
// un nom long rétrécit pour tenir sur sa ligne (jamais coupé par « … »)
function fitText(sel, root, min = .68) { const L = [...(root || document).querySelectorAll(sel)], W = L.map(e => [e.scrollWidth, e.clientWidth, parseFloat(getComputedStyle(e).fontSize)]); L.forEach((e, i) => { const [sw, cw, fs] = W[i]; if (cw && sw > cw) e.style.fontSize = Math.max(min, cw / sw * .985) * fs + "px"; }); }

// ── feu de camp : le choix utile en premier, avec ce qu'il rend vraiment ──
const campStress = L => Math.max(0, ...L.map(h => h.affl && !(AFFLICTIONS[h.affl] || {}).bad ? 0 : h.stress || 0)); // le plus éprouvé (une vertu met à l'abri)
function campAdvice(run) { const L = runParty().filter(h => !run.fallen.includes(h.id)), rh = relicHooks(run), f = L.map(h => { const m = heroStats(h, rh).hp; return (h.hp == null ? m : h.hp) / m; }), av = f.reduce((a, b) => a + b, 0) / Math.max(1, f.length);
  return av < .72 || Math.min(...f) < .4 || campStress(L) >= 70 ? "rest" : run.light < 45 ? "watch" : "train"; }
// ── coffre : sans piège, on l'ouvre ; piégé, on connaît ses chances ──
showTreasure = function (n) {
  const run = S.run, sly = runParty().filter(h => !run.fallen.includes(h.id)).find(h => SLY.includes(h.cls)); n.trap = n.trap == null ? (chance(.45) ? 1 : 0) : n.trap; const p = sly ? 88 : 45;
  modal(n.trap ? `<h2>${ico("chest", "#e8c878")} Un coffre piégé</h2><p class="lore">Le couvercle est hérissé de pointes rouillées, une ficelle court jusqu'à la serrure.</p>
    <button class="btn choice best" data-a="trChoice" data-v="disarm"><b>${sly ? `${esc(sly.name.split(" ")[0])} le désamorce` : "Tenter de l'ouvrir"}</b><span class="tag ${sly ? "good" : ""}">${p} % de réussite</span><span class="small">Réussi : le butin et un double fond. Raté : le butin, mais le groupe perd 14 % de ses PV.</span></button>
    <button class="btn choice" data-a="trChoice" data-v="leave"><b>Le laisser</b></button>${sly ? "" : `<p class="tiny dim" style="margin-top:8px">Une Lame d'ombre, un Médecin de peste, une Arbalétrière ou un Chasseur de sorcières réussit presque toujours.</p>`}`
    : `<h2>${ico("chest", "#e8c878")} Un coffre</h2><p class="lore">Un coffre cerclé de fer, la serrure rouillée. ${sly ? `${esc(sly.name.split(" ")[0])} en trouve aussitôt le double fond.` : "Aucun piège."}</p><div class="row" style="justify-content:center"><button class="btn main" data-a="trChoice" data-v="disarm">${ico("chest")}Ouvrir</button></div>`, { close: false });
  const h2 = $("#modal .box h2"); if (h2 && artHas("ev_chest")) h2.insertAdjacentHTML("afterend", `<div class="evart" style="background-image:url(${artUrl("ev_chest")})"></div>`);
  UI.trNode = n;
};
// ── déroute : pas de ligne vide, et le bouton qui aide vraiment ──
{ const rh = SCREENS.results.html; SCREENS.results.html = function (res) { let s = rh.apply(this, arguments); if (!res || res.outcome !== "wipe") return s;
    try { if (!S.run && powerPending().n) s = s.replace(/<button class="btn main" data-go="bastion">([\s\S]*?)<\/button>/, (m, x) => `<button class="btn" data-go="bastion">${x}</button><button class="btn main" data-a="powerAll" data-v="">${ico("up", "#8ad06a")}Renforcer</button>`).replace(/<button class="btn" data-a="quickStart"/, '<button hidden class="btn" data-a="quickStart"'); } catch (e) { } return s; }; }
{ const pa = ACT.powerAll; ACT.powerAll = function () { const r = pa.apply(this, arguments); if (UI.screen === "results") try { const b = document.querySelector('#view [data-a="powerAll"]'), q = document.querySelector('#view [data-a="quickStart"]'); if (b) { if (q) { q.hidden = false; q.classList.add("main"); b.remove(); } else if (b.classList.contains("nearc")) b.remove(); else b.classList.add("off"); } } catch (e) { } return r; }; }
