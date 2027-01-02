/* Album (25 déc., v0.296) : Reliques, Bibelots et Uniques en mosaïque d'icônes. Trouvé : l'icône et son effet au toucher ;
   pas encore trouvé : une silhouette. Succès : ce qui est à portée d'abord, avec l'avancement chiffré ; le reste se déplie. */
// un succès sans icône à lui emprunte celle de ce qu'il compte
const ACH_IC = { feats: "feat", featKinds: "feat", parry: "guard", parryBest: "riposte", parryStreak: "shield", lairs: "moon", feasts: "cup", blows: "boom", bondMax: "link", evk: "quest", seals: "seal" }, achKey = k => ACH_IC[k] || "ach_" + k;
const ALB_SZ = {}; const albSize = f => ALB_SZ[f] || (ALB_SZ[f] = [2048, Math.max(...Object.keys(window.IT_ATLAS.n).filter(k => itAtlasFile(k) === f).map(k => window.IT_ATLAS.n[k]).map(r => r[1] + r[3]))]);
function uiShade(name, box) { // silhouette d'une icône d'interface
  if (uiAtlasIdx("ui_" + name) == null) return `<span class="albq">?</span>`; const K = uiCell(name), g = `url(${artUrl(K.f)}) ${-K.x * box}px ${-K.y * box}px / ${K.c * box}px auto no-repeat`;
  return `<i class="albi" style="width:${box}px;height:${box}px;background:#3a2d22;-webkit-mask:${g};mask:${g}"></i>`; }
function monSil(k, w, h) { // silhouette d'une créature jamais vue
  const n = "mon_" + ((MONSTERS[k] || {}).art || k); if (!artHas(n)) return `<div style="height:${h}px;display:grid;place-items:center">${uiShade("quest", 40)}</div>`;
  const v = window.ART_V && window.ART_V[n] ? "?v=" + window.ART_V[n] : "", g = `url(assets/${n}.webp${v}) center/contain no-repeat`; return `<i class="monsil" style="width:${w}px;height:${h}px;max-width:100%;-webkit-mask:${g};mask:${g}"></i>`; }
const albArms = () => Object.keys(window.IT_ATLAS.n).filter(k => k.startsWith("wpn_") && !/_[acd]$/.test(k));
function albSprite(key, box, dark, raw) { // icône d'objet prise dans la planche, sans la redessiner (raw = nom exact)
  const nm = raw || "tr_" + trArtKey(key), r = itAtlasRect(nm); if (!r) return ico(dark ? "gem" : (TRINKETS[key] || {}).ic || "gem", dark ? "#4a3a2a" : "#e8c878", box);
  const f = itAtlasFile(nm), [W, H] = albSize(f), [x, y, w, h] = r, s = box / Math.max(w, h), v = window.ART_V && window.ART_V[f] ? "?v=" + window.ART_V[f] : "", u = `url(assets/${f}.webp${v})`, g = `${-x * s}px ${-y * s}px / ${W * s}px ${H * s}px no-repeat`;
  return `<i class="albi" style="width:${w * s}px;height:${h * s}px;${dark ? `background:#3a2d22;-webkit-mask:${u} ${g};mask:${u} ${g}` : `background:${u} ${g}`}"></i>`;
}
const ALB = {
  relic: { keys: () => Object.keys(RELICS).sort((a, b) => RELICS[a].r - RELICS[b].r), got: k => (S.seen.relics || {})[k], col: k => ["#c8beaa", "#6ab0ff", "#c87aff"][RELICS[k].r],
    tile: (k, g) => g ? `<span class="icbig">${icoOr("rel_" + k, "gem", "#e8c878", 46)}</span>` : uiShade("rel_" + k, 46), rank: k => ["Commune", "Rare", "Épique"][RELICS[k].r] || "",
    n: k => RELICS[k].n, d: k => gl(RELICS[k].d), miss: "Dans les trésors, les événements, chez le colporteur, sur les élites et les gardiens." },
  tr: { keys: () => Object.keys(TRINKETS).filter(k => !TRINKETS[k].uniq).sort((a, b) => TRINKETS[a].r - TRINKETS[b].r || TRINKETS[a].n.localeCompare(TRINKETS[b].n)), got: k => trSeen()[k], col: k => RARITY[TRINKETS[k].r].c,
    tile: (k, g) => albSprite(k, 46, !g), rank: k => RARITY[TRINKETS[k].r].n, n: k => TRINKETS[k].n, d: k => gl(TRINKETS[k].d), miss: "Dans les coffres, sur les élites et les gardiens, ou par fusion à la Forge." },
  uniq: { keys: () => { const U = uniqTally(), m = S.beaten || {}; return uniqKeys().sort((a, b) => (U[b] ? 2 : m[b] ? 1 : 0) - (U[a] ? 2 : m[a] ? 1 : 0)); }, got: k => uniqTally()[k], col: () => "#e8a838",
    tile: (k, g) => { const u = UNIQ[k], A = albArms(); return u.kind === "tr" && TRINKETS["u_" + k] ? albSprite("u_" + k, 46, !g) : itAtlasRect("uq_" + k) ? albSprite(k, 46, !g, "uq_" + k) : u.kind === "wpn" ? albSprite(k, 46, !g, A[hashStr("arme:" + k) % A.length]) : g ? ico("armor", "#ffd27a", 42) : uiShade("armor", 42); },
    rank: k => ({ wpn: "Arme", arm: "Armure", tr: "Bibelot" })[UNIQ[k].kind] + ((n => n ? " · obtenu " + n + " fois" : "")(uniqTally()[k])), n: k => UNIQ[k].n, met: k => (S.beaten || {})[k],
    d: k => (TRINKETS["u_" + k] && UNIQ[k].kind === "tr" ? gl(TRINKETS["u_" + k].d) + " " : "") + `Laissé par ${esc(leNom(MONSTERS[k].n))}.`, miss: "Gardien inconnu : 30 % de chance à chaque victoire jusqu'à l'obtenir, puis 12 %." },
};
const leNom = n => n.replace(/^Le /, "le ").replace(/^La /, "la ").replace(/^Les /, "les ").replace(/^L'/, "l'");
function albInfo(t, k) { const A = ALB[t], g = A.got(k), m = g || (A.met && A.met(k));
  return `<b style="color:${g ? A.col(k) : "#a8957a"}">${m ? esc(A.n(k)) : "Pas encore trouvé"}</b> <span class="tiny dim">${A.rank(k)}</span><div class="small">${m ? A.d(k) : A.miss}</div>`; }
function albHTML(t, head, bonus) {
  const A = ALB[t], K = A.keys(), n = K.filter(A.got).length, sel = (UI.alb || {})[t] || K.find(A.got) || K[0];
  return `<div class="albw" data-noat="1"><div class="albh"><b>${n} / ${K.length}</b><div class="bar xp"><i style="width:${100 * n / K.length}%"></i></div>${bonus ? `<span class="good">${bonus}</span>` : ""}</div>${head ? `<p class="small dim">${head}</p>` : ""}<div class="panel albinfo" id="albinfo">${albInfo(t, sel)}</div>
  <div class="albg">${K.map(k => { const g = A.got(k); return `<button class="albt ${g ? "got" : ""} ${k === sel ? "on" : ""}" style="${g ? "--c:" + A.col(k) : ""}" data-a="albSel" data-v="${t}:${k}" aria-label="${g ? esc(A.n(k)) : "Pas encore trouvé"}">${A.tile(k, g)}</button>`; }).join("")}</div></div>`;
}
ACT.albSel = v => { const i = v.indexOf(":"), t = v.slice(0, i), k = v.slice(i + 1); (UI.alb = UI.alb || {})[t] = k; const e = $("#albinfo"); if (e) e.innerHTML = frTypo(albInfo(t, k)); document.querySelectorAll(".albt").forEach(b => b.classList.toggle("on", b.dataset.v === v)); sfx("click"); };
// succès : ce qui est à portée d'abord
function achHTML() {
  const D = ACHIEVEMENTS.filter(a => S.ach[a.id]), T = ACHIEVEMENTS.filter(a => !S.ach[a.id]).map(a => [a, Math.min(1, (S.stats[a.k] || 0) / a.v)]).sort((a, b) => b[1] - a[1]);
  const gain = a => [a.gold ? fmt(a.gold) + " or" : "", a.shards ? a.shards + (a.shards > 1 ? " éclats" : " éclat") : ""].filter(Boolean).join(" · ");
  return `<div class="albh"><b>${D.length} / ${ACHIEVEMENTS.length}</b><div class="bar xp"><i style="width:${100 * D.length / ACHIEVEMENTS.length}%"></i></div></div>
  ${T.length ? `<h3 style="margin-top:10px">À portée</h3><div class="grid" style="--min:280px">${T.map(([a, p]) => `<div class="card" style="cursor:default"><div class="row" style="flex-wrap:nowrap"><span class="icbig">${icoOr(achKey(a.k), "trophy", "#e8c878", 40)}</span><div style="flex:1;min-width:0"><div class="row sp" style="flex-wrap:nowrap"><b>${a.n}</b><span class="tiny gold" style="white-space:nowrap">${gain(a)}</span></div><div class="tiny">${a.d}</div>${a.v > 1 ? `<div class="row" style="gap:8px;flex-wrap:nowrap;margin-top:3px"><div class="bar xp" style="flex:1"><i style="width:${100 * p}%"></i></div><span class="tiny dim">${fmt(Math.min(a.v, S.stats[a.k] || 0))} / ${fmt(a.v)}</span></div>` : ""}</div></div></div>`).join("")}</div>` : ""}
  ${D.length ? `<h3 style="margin-top:14px">Accomplis</h3><div class="grid" style="--min:200px">${D.map(a => `<div class="card sel" style="cursor:default"><div class="row" style="flex-wrap:nowrap"><span class="icbig">${icoOr(achKey(a.k), "trophy", "#e8c878", 32)}</span><div style="flex:1;min-width:0"><b>${a.n}</b><div class="tiny dim">${a.d}</div></div></div></div>`).join("")}</div>` : ""}`;
}

// ── gemmes : « Renforcer » remplit les emplacements libres des objets portés, selon le rôle ──
const GEM_ROLE = { dps: { rubis: 1, topaze: .85, grenat: .8, perle: .7, saphir: .45, onyx: .3, amethyste: .25, opale: .15, emeraude: 0 }, tank: { saphir: 1, onyx: .9, opale: .5, rubis: .45, amethyste: .4, topaze: .3, grenat: .2, perle: .2, emeraude: .1 },
  soin: { emeraude: 1, saphir: .7, onyx: .55, opale: .4, amethyste: .4, rubis: .3, topaze: .2, grenat: .1, perle: .1 }, soutien: { rubis: .8, saphir: .8, amethyste: .7, topaze: .6, onyx: .5, emeraude: .5, opale: .4, grenat: .4, perle: .35 } };
function gemPlan(go, heroes) { // renvoie le nombre de gemmes posées (go) ou à poser
  const G = Object.assign({}, S.gems || {}); if (!Object.keys(G).length) return 0; let n = 0;
  for (const h of heroes.slice().sort((a, b) => heroPower(b) - heroPower(a))) { const W = GEM_ROLE[CLASSES[h.cls].role] || GEM_ROLE.dps;
    for (const s of ["wpn", "arm", "tr1", "tr2"]) { const it = h.gear[s]; for (let f = sockets(it) - ((it && it.gems) || []).length; f > 0; f--) {
      const id = Object.keys(G).filter(k => G[k] > 0 && W[k.split(":")[0]] > 0).sort((a, b) => W[b.split(":")[0]] * +b.split(":")[1] - W[a.split(":")[0]] * +a.split(":")[1])[0]; if (!id) return n;
      if (go && !gemSocket(it, id)) break; G[id]--; n++; } } }
  return n;
}
const powTxt = P => [P.gear ? `${P.gear} meilleur${P.gear > 1 ? "s" : ""} objet${P.gear > 1 ? "s" : ""}` : "", P.tal ? `${P.tal} point${P.tal > 1 ? "s" : ""} de talent` : "", P.gem ? `${P.gem} gemme${P.gem > 1 ? "s" : ""} à sertir` : "", P.tree ? `${P.tree} point${P.tree > 1 ? "s" : ""} de Bastion` : "", P.tome ? `${P.tome} niveau${P.tome > 1 ? "x" : ""} en tomes` : ""].filter(Boolean).join(" · ");
{ const gt = gemsTabHTML; gemsTabHTML = function () { const h = gt.apply(this, arguments), n = gemPlan(0, S.heroes); if (!n) return h; const t = `<div class="row sp card sel" style="cursor:default;margin-bottom:8px;flex-wrap:nowrap"><span class="small"><b>Sertir au mieux</b><br><span class="tiny dim">${n} gemme${n > 1 ? "s" : ""} sur les objets portés, selon le rôle</span></span><button class="btn sm gold" data-a="gemAuto">Sertir</button></div>`, i = h.indexOf('<div class="row sp card"'); return i < 0 ? t + h : h.slice(0, i) + t + h.slice(i); }; }
ACT.gemAuto = () => { const n = gemPlan(1, S.heroes); if (!n) return; sfx("forge"); save(); toast(`${n} gemme${n > 1 ? "s serties" : " sertie"}.`, "good"); openBuilding("forge", "gems"); };

// ── Porte : chapitre trop dur pour la compagnie → la bonne destination d'entraînement à un toucher ──
{ const xl = xpLevelHTML; xpLevelHTML = function (E) { const h = xl.apply(this, arguments); if (!h || E.daily || E.rush || E.gouffre || !S.stats || !S.stats.runs) return h;
    try { const hs = E.party.map(heroById).filter(Boolean), av = hs.length ? hs.reduce((a, x) => a + x.lvl, 0) / hs.length : 0, rec = recLevel(E.region, E.threat), B = trainSpot(); if (rec == null || rec - av < 3 || !B || B.l >= rec) return h;
      const i = h.lastIndexOf("</div>"); return h.slice(0, i) + `<button class="btn sm xptrain" data-a="goalGo" data-v="${B.r.id}:${B.t}">${ico("swords", "#ffd27a", 16)}<span>S'entraîner d'abord<small>${esc(B.r.n.replace(/^(Le|La|Les) /, ""))}${B.t ? " " + roman(B.t + 1) : ""} · niveau ${B.l}</small></span></button>` + h.slice(i); } catch (e) { return h; } }; }

// ── Album et cartes : des images, pas des lignes de texte ──
function petSil(id, w, h) { const n = "pet_" + id; if (!artHas(n)) return ico("paw", "#4a3a2a", 28); const v = window.ART_V && window.ART_V[n] ? "?v=" + window.ART_V[n] : "", g = `url(assets/${n}.webp${v}) center/contain no-repeat`; return `<i class="monsil" style="width:${w}px;height:${h}px;-webkit-mask:${g};mask:${g}"></i>`; }
function collHTML(A) {
  const mk = A.mk, keys = Object.keys(MONSTERS).filter(k => mk[k]).sort((a, b) => mk[b] - mk[a]), roles = Object.keys(CARD_SET), rn = r => ROLES[r] ? ROLES[r].n : r;
  return `<h3>${ico("paw")} Compagnons</h3><p class="tiny dim">Adoptez et faites évoluer tous les compagnons d'un rôle pour ouvrir sa récompense.</p>${albumRoles().map(r => { const P = albumPage(r), done = P.evo >= P.ids.length;
      return `<div class="alba"><div class="row sp"><b>${rn(r)}</b><span class="tiny dim">${P.own}/${P.ids.length} adopté${P.own > 1 ? "s" : ""} · ${P.evo} évolué${P.evo > 1 ? "s" : ""}</span>${A.album[r] ? `<span class="tag good">Récompensé</span>` : done ? `<button class="btn sm gold" data-a="albumClaim" data-v="${r}">Récompense</button>` : ""}</div><div class="albp">${P.ids.map(id => { const own = S.pets.owned.includes(id), evo = own && petEvolved(id); return `<span class="albm ${own ? "own" : ""} ${evo ? "evo" : ""}" title="${own ? esc(petName(id)) : "Pas encore adopté"}">${own ? canvasSlot("pe:" + id, 60, 46) : petSil(id, 48, 40)}</span>`; }).join("")}</div></div>`; }).join("")}
    <h3 style="margin-top:12px">${ico("skull")} Bestiaire</h3><p class="tiny dim">10, 50 puis 200 victoires contre une créature : +4, +8 puis +12 % de dégâts contre elle, pour toujours.</p><div class="grid" style="--min:200px">${keys.slice(0, 48).map(k => { const n = mk[k], v = knowOf(k), nx = [10, 50, 200].find(m => n < m); return `<div class="card albk" style="cursor:default">${canvasSlot("mo:" + k, 52, 52)}<div><b class="small">${esc(MONSTERS[k].n)}</b><div class="bar xp"><i style="width:${nx ? 100 * n / nx : 100}%"></i></div><div class="tiny dim">${nx ? `${n} / ${nx}` : `${n} vaincus`}${v ? ` · <span class="good">+${Math.round(v * 100)} %</span>` : ""}</div></div></div>`; }).join("") || `<div class="empty">Aucune créature vaincue.</div>`}</div>
    <h3 style="margin-top:12px">${ico("scroll")} Cartes de héros</h3><p class="tiny dim">Un héros tombé ou renvoyé laisse sa carte. Toutes les classes d'un rôle réunies : bonus pour toute la compagnie.</p>${roles.map(r => { const cs = Object.keys(CLASSES).filter(c => CLASSES[c].role === r), ok = cardRoleDone(r); return `<div class="card" style="cursor:default;margin-bottom:6px"><div class="row sp"><b>${rn(r)}</b><span class="tiny ${ok ? "good" : "dim"}">${CARD_SET[r].d}</span></div><div class="row" style="gap:4px;flex-wrap:wrap;margin-top:4px">${cs.map(c => { const L = A.cards[c] || []; return `<span class="tag ${L.length ? "gold" : ""}" ${L.length ? tipAttr(CLASSES[c].n, L.map(x => x.n + " (niv " + x.l + ")").join(" · ")) : ""}>${CLASSES[c].n}${L.length ? " ×" + L.length : ""}</span>`; }).join("")}</div></div>`; }).join("")}`;
}
