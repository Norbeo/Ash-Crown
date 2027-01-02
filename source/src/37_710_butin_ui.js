// 24 déc. (v0.289) — Un seul écran « Butin et objectifs » : ce qui est prêt à prendre, ce qui est à portée, puis le reste replié.
// Objectifs (ACT.goals) y mène ; les pages de l'ancien Carnet (ACT.carnet) deviennent des fiches ouvertes d'ici, sans onglets.
const CARNET_TITLE = { login: ["coin", "Récompense du jour"], pass: ["star", "Saison"], orders: ["anvil", "Commandes du Bastion"], hunt: ["skull", "Contrats de chasse"], stars: ["star", "Constellations"], coll: ["book", "Album et cartes"], rec: ["trophy", "Records"] };
const b3Gate = a => { try { const G = GATE_BY[a]; return !G || gateOpen(G); } catch (e) { return true; } };
const b3Try = (f, d) => { try { return f(); } catch (e) { return d; } };
function b3Row(g) {
  const p = g.n && g.n[1] > 0 && g.st !== "done" ? clamp(100 * g.n[0] / g.n[1], 0, 100) : null;
  return `<button class="brow ${g.st || ""}" data-a="${g.a}" data-v="${esc(String(g.v == null ? "" : g.v))}">${ico(g.ic, g.st === "ready" ? "#ffd27a" : "#c8b890", 20)}<span class="nct"><b>${g.t}</b>${g.d ? `<small>${String(g.d).replace(/\b\d{4,}\b/g, m => fmt(+m))}</small>` : ""}${p != null ? `<span class="xpt"><i style="--a:0%;--b:${p.toFixed(1)}%"></i></span>` : ""}</span><span class="bst">${g.st === "ready" ? g.go || "Prêt" : g.st === "done" ? "✓" : "›"}</span></button>`;
}
// les trois rubriques repliées
function b3Data() {
  b3Try(() => passAdd(0)); const all = goalsAll(), day = all.filter(g => g.cat === "day"), one = s => day.find(g => s.test(g.t));
  const ord = { ready: 0, todo: 1, done: 2 }, sort = L => L.map((g, i) => [g, i]).sort((a, b) => ord[a[0].st] - ord[b[0].st] || a[1] - b[1]).map(x => x[0]);
  const def = sort(day.filter(g => /^(Défi du jour|Contrat|Commande|Quête)/.test(g.t)).map(g => { const m = g.t.match(/^([^:]*?)\s*:\s*(.*)$/); if (!m) return g;
    if (/^Quête/.test(m[1])) return Object.assign({}, g, { t: `Vaincre ${g.n[1]} gardiens avec : ${m[2]}`, d: `${m[1]} · ${g.n[0]} / ${g.n[1]} · ${g.d.split(" · ").pop()}` });
    const liv = /^Commande/.test(m[1]) && g.st !== "done" && /^([\d\s\u202f\u00a0]+)\/\1?/.test(g.d) && g.d.split("/")[0].trim() === g.d.split("/")[1].trim(); // de quoi livrer
    return Object.assign({}, g, { t: m[2].replace(/^./, c => c.toUpperCase()), d: `${m[1]}${/^Commande/.test(m[1]) ? " du Bastion" : ""} · ${g.d}` }, liv ? { st: "ready", go: "Livrer", a: "orderNow", v: AD().orders.list.findIndex(o => ORDER_T[o.i].n === m[2]), d: `Bonus : ${(ORDER_T.find(t => t.n === m[2]) || { buff: { n: "" } }).buff.n} · ${g.d}` } : {}); }));
  const inv = one(/^Invasion/), prog = sort([...(inv ? [inv] : []), ...all.filter(g => g.cat === "prog" && g.a !== "powerAll" && g.a !== "goalTalent")]);
  const col = [], C = b3Try(colCounts, null), add = o => { if (b3Gate(o.a)) col.push(Object.assign({ st: "todo", v: "" }, o)); };
  const P = one(/^Passe de saison/), L = one(/^Récompense de connexion/); if (P) add(Object.assign({}, P, { t: "Saison" })); if (L) add(Object.assign({}, L, { t: "Récompense du jour" }));
  b3Try(() => { const n = starPoints() - starSpent(); if (starPoints()) add({ ic: "star", t: "Constellations", d: n > 0 ? `${n} point${n > 1 ? "s" : ""} à placer` : `${starSpent()} étoiles allumées`, st: n > 0 ? "ready" : "todo", a: "carnet", v: "stars" }); });
  if (C) b3Try(() => { let a = 0, b = 0, cl = 0; for (const c in COL_N) { a += C[c][0]; b += C[c][1]; cl += colClaimable(c).length; } add({ ic: "book", t: "Collections", d: `${fmt(a)} / ${fmt(b)} — or, éclats et +1 % de dégâts et de PV par palier`, st: cl ? "ready" : "todo", a: "collect", v: "col", n: [a, b] }); });
  b3Try(() => add({ ic: "trophy", t: "Trophées", d: `${trophyCount()} gardien${trophyCount() > 1 ? "s" : ""} au mur`, a: "trophies" }));
  b3Try(() => add({ ic: "crown", t: "Titres", d: `Actuel : « ${titleCur()} »`, a: "collect", v: "tit" }));
  add({ ic: "paw", t: "Album et cartes", d: "Compagnons, héros tombés, connaissance des monstres", a: "carnet", v: "coll" });
  add({ ic: "scroll", t: "Records", d: "Plus gros coup, gardien le plus rapide, plus longue série", a: "carnet", v: "rec" });
  return { def, prog, col };
}
const B3_FOLD = [["def", "Défis et contrats", "scroll"], ["prog", "Progression", "castle"], ["col", "Saison et collections", "book"]];
function b3FoldHTML(k, n, ic, L, open) {
  if (!L.length) return ""; const r = L.filter(g => g.st === "ready").length, t = L.filter(g => g.st === "todo").length;
  return `<details class="b3f" data-k="${k}" ${open ? "open" : ""}><summary>${ico(ic, "#e8c878", 18)}<b>${n}</b><span class="b3n ${r ? "on" : ""}">${r ? `${r} prêt${r > 1 ? "s" : ""}` : t ? (k === "def" ? `${t} en cours` : t) : "✓"}</span><i class="b3c"></i></summary><div class="b3l">${L.filter(g => g.a === "orderNow").length > 1 ? `<button class="btn gold sm b3all" data-a="orderNow" data-v="all">Livrer les ${L.filter(g => g.a === "orderNow").length} commandes</button>` : ""}${L.map(b3Row).join("")}</div></details>`;
}
// seulement ce que « Tout prendre » et « Renforcer » ne couvrent pas déjà
function b3Near() { return nearGoals(8).filter(o => !(o.p >= 1 && /^(Défi|Contrat|Quête|Dîme|Récompense|Passe)/.test(o.t)) && o.a !== "powerAll" && o.a !== "goalTalent").slice(0, 3); }
ACT.butin = v => {
  const O = UI.b3 = UI.b3 || {}; const wide = innerWidth >= 900; if (v && B3_FOLD.some(f => f[0] === v)) { if (!wide) for (const f of B3_FOLD) O[f[0]] = 0; O[v] = 1; }
  const R = butinReady(), W = butinWheel(), P = powerPending(), D = b3Data(), N = b3Try(b3Near, []);
  let next = ""; b3Try(() => { if (gateOpen(GATE_BY.chestOpen) && !chestReady()) next = `Tout est pris. Prochain coffre dans ${hmTxt(chestLeft())}.`; });
  const big = b3Try(() => { if (!gateOpen(GATE_BY.chestOpen)) return ""; const n = chestTo(); return `<button class="chbig${n === 1 ? " now" : ""}" data-tipn="Le dixième coffre" data-tipd="Chaque dixième coffre du gardien contient un objet ${RARITY[5].n} ou mieux. Un coffre se remplit toutes les ${CHEST_H} heures, et vous attend aussi longtemps qu'il faut."><span class="chp">${Array.from({ length: CHEST_BIG }, (_, i) => `<i class="${i < CHEST_BIG - n ? "on" : ""}"></i>`).join("")}</span><span>${n === 1 ? `Ce coffre contient un objet <b>${RARITY[5].n}</b>` : `<b>${RARITY[5].n}</b> assuré dans ${n} coffres`}</span></button>`; }, "");
  const act = (a, ic, col, t, d, go) => `<button class="nearc ok" data-a="${a}">${ico(ic, col, 22)}<span class="nct"><b>${t}</b><small>${d}</small></span><span class="ncp">${go}</span></button>`;
  const pw = powTxt(P);
  const tiles = butinTiles();
  modal(`<h2>${ico("chest", "#e8c878")} Butin</h2><div class="b3"><div class="b3a">
    ${R.length ? `<div class="btake"><div class="btl">${R.map(x => `<span>${ico(x.ic, "#ffd27a", 17)}${x.n}</span>`).join("")}</div><button class="btn main" data-a="butinTake">Tout prendre</button></div>` : `<p class="small dim btnone">${next || "Tout est pris pour l'instant."}</p>`}${big}
    ${W ? act("wheel", icoFirst("wheel", "dice"), "#ffb848", "Roue de la Taverne", "Un tirage gratuit", "Tourner") : ""}${P.n ? act("powerAll", "up", "#8ad06a", "Renforcer la compagnie", pw, "Un geste") : ""}
    ${N.length ? `<h3 class="bth">À portée</h3><div class="near">${N.map(o => `<button class="nearc ${o.p >= 1 ? "ok" : ""}" data-a="${o.a || "butin"}" data-v="${esc(String(o.v == null ? "" : o.v))}">${ico(o.ic || "star", "#ffd27a", 20)}<span class="nct"><b>${o.t}</b><small>${o.d || ""}</small>${o.p < 1 ? `<span class="xpt"><i style="--a:0%;--b:${Math.round(o.p * 100)}%"></i></span>` : ""}</span><span class="ncp">${o.p >= 1 ? o.lab || "Prêt" : Math.floor(o.p * 100) + " %"}</span></button>`).join("")}</div>` : ""}
    ${Object.values(S.prog || {}).some(p => p && p.clears) ? sureHTML() : ""}
    ${tiles ? `<h3 class="bth">Aujourd'hui au Bastion</h3><div class="btiles">${tiles}</div>` : ""}</div>
    <div class="b3b">${B3_FOLD.map(([k, n, ic], i) => b3FoldHTML(k, n, ic, D[k], O[k] != null ? O[k] : wide && !i)).join("")}</div></div>`, { wide: 1 });
  const bx = $("#modal .box"); if (bx) { bx.dataset.noat = 1; bx.classList.add("b3box"); if (v) { const f = bx.querySelector(`.b3f[data-k="${v}"]`); if (f) setTimeout(() => { if (f.isConnected) f.scrollIntoView({ block: "start", behavior: S.opts.calm ? "auto" : "smooth" }); }, 60); } }
};
if (typeof document !== "undefined") document.addEventListener("toggle", e => { const f = e.target; if (f && f.matches && f.matches(".b3f")) (UI.b3 = UI.b3 || {})[f.dataset.k] = f.open ? 1 : 0; }, true);
ACT.orderNow = v => { const O = AD().orders.list, J = v === "all" ? O.map((o, i) => i) : [+v], N = []; for (const j of J) if (O[j] && !O[j].done && orderDeliver(j)) N.push(ORDER_T[O[j].i].buff.n); if (!N.length) return toast("Ressources insuffisantes.", "bad"); sfx("forge"); buzz(20); save(); renderHud(); const y = $("#modal .box").scrollTop; ACT.butin(); $("#modal .box").scrollTop = y; toast(`${N.length > 1 ? "Commandes livrées" : "Commande livrée"} : ${N.join(" · ")}`, "good"); };
ACT.immLamp = ACT.butin; ACT.goalDaily = () => ACT.butin("def");
ACT.goals = tab => ACT.butin({ day: "def", prog: "prog", col: "col" }[tab] || "");
// tuiles : seulement des lieux ou des rencontres, plus de menus
{ const bt = butinTiles; butinTiles = function () { return bt.apply(this, arguments).replace(/<button class="btile" data-a="(goals|carnet|trophies|butin)"[\s\S]*?<\/button>/g, ""); }; }
// barre du Bastion (hors Immersion) : niveau d'aventure, Butin, Marchands
{ const hr = hubRailHTML; hubRailHTML = function () { const h = hr.apply(this, arguments); // remplit aussi RAIL_STORE pour les tuiles
    try { const keep = ["lvl", "shop"].map(k => { const L = RAIL_STORE[k] || []; if (!L.length) return ""; if (L.length === 1) return L[0]; const m = h.match(new RegExp(`<button class="hrail" data-a="railGrp" data-v="${k}"[\\s\\S]*?</button>`)); return m ? m[0] : L[0]; });
      if (UI._b3cnt) return h; UI._b3cnt = 1; let n = 0; try { n = butinCount(); } finally { UI._b3cnt = 0; }
      return `<div class="hubrail">${keep[0]}<button class="hrail" data-a="butin" title="Butin">${ico("chest", "#e8c878", 22)}<span>Butin</span>${n ? `<i>${n}</i>` : ""}</button>${keep[1]}</div>`; } catch (e) { return h; } }; }

// une fenêtre ouverte depuis une autre montre une flèche de retour à la place de la croix
{ const m0 = modal; modal = function () { const r = m0.apply(this, arguments); try { if (MNAV.stack.length) { const b = $("#modal .box > button[data-a=closeModal]"); if (b) { b.classList.add("backx"); b.title = "Retour"; b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M15 4 L7 12 L15 20" fill="none" stroke="#e8c878" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; } } } catch (e) { } return r; }; }
