/* Bandeaux peints en tête des fenêtres : chaque lieu a son image, le titre est posé dessus.
   Image propre d'un lieu : assets/in_<bâtiment>.webp si elle existe (planche Canva « intérieurs »), sinon une scène déjà peinte. */
const BAN_ART = { taverne: ["bg_place_board", 50, 34], forge: ["ev_forge", 40, 62], chapelle: ["ev_chapel", 60, 52], academie: ["bg_place_library", 50, 58], menagerie: ["bg_pet", 50, 60], fonderie: ["ev_mine", 45, 52] };
const BAN_TITLE = { "Le marchand": ["ev_merchant", 45, 48], "Le colporteur": ["ev_merchant", 45, 48], "Butin": ["ev_chest", 60, 66], "Récompense du jour": ["bg_place_desk", 50, 62], "Salle des trophées": ["ev_throne", 50, 56], "Feu de camp": ["ev_camp", 50, 74], "Veillée": ["ev_camp", 50, 74],
  "Prime du jour": ["bg_place_board", 50, 46], "Contrats de chasse": ["bg_place_board", 50, 30], "Commandes du Bastion": ["bg_place_desk", 50, 66], "Constellations": ["in_observatoire", 50, 40], "Collections et titres": ["bg_place_library", 50, 62], "Album et cartes": ["bg_place_library", 50, 62], "Records": ["in_trophees", 50, 40], "Coffre du gardien": ["ev_vault", 50, 60], "Duels": ["in_arene", 50, 50], "Saison": ["ev_banner", 50, 56], "Compagnie renforcée": ["in_forge", 50, 50] };
const BAN_IN = { "Le marchand": ["marchand", 45], "Le colporteur": ["marchand", 45], "Butin": ["butin", 42], "Salle des trophées": ["trophees", 35], "Roue de la Taverne": ["roue", 40] };
function banFor(title) {
  if (S && S.bld) for (const k in BAN_ART) if (typeof bldName === "function" && bldName(k) === title) return artHas("in_" + k) ? ["in_" + k, 50, 55] : BAN_ART[k];
  const I = BAN_IN[title]; if (I && artHas("in_" + I[0])) return ["in_" + I[0], 50, I[1]]; // bandeau peint exprès pour cette fenêtre
  return BAN_TITLE[title] || null;
}
function banPaint() {
  const box = $("#modal .box"), h = box && box.querySelector(":scope>h2"); if (!h || h.classList.contains("ban")) return;
  const t = h.textContent.replace(/\s+/g, " ").trim(), B = banFor(t); if (!B || !artHas(B[0])) return;
  const v = window.ART_V && window.ART_V[B[0]] ? "?v=" + window.ART_V[B[0]] : "";
  h.classList.add("ban"); h.style.setProperty("--ban", `url(assets/${B[0]}.webp${v})`); h.style.setProperty("--banp", `${B[1]}% ${B[2]}%`);
}
{ const m0 = modal; modal = function () { const r = m0.apply(this, arguments); try { banPaint(); } catch (e) { } return r; }; }

/* Salle des trophées : par chapitre, les têtes déjà prises et la silhouette de celles qui manquent (le gardien puis ses quatre variantes, cerclées de leur couleur). */
function trophyWall(id) {
  const R = regionById(id), T = S.trophies || {}, F = [R.boss, R.boss2].filter(k => k && MONSTERS[k] && artHas("mon_" + (MONSTERS[k].art || k))); let n = 0, all = 0;
  const html = F.map(b => `<div>${Object.keys(MONSTERS).filter(k => k === b || (typeof bossBase === "function" && bossBase(k) === b)).map(k => { const g = !!T[k], M = MONSTERS[k], u = g ? artFace("mon_" + (M.art || b), "#1c1210") : null; all++; if (g) n++;
    return `<span class="${g ? "got" : ""}" style="${M.hue ? `--h:${M.hue}` : ""}" title="${esc(M.n)}">${u ? `<img src="${u}" alt="">` : g ? `<i data-tw="mon_${M.art || b}">${ico("skull", "#e8c878", 24)}</i>` : monSil(b, 32, 36)}</span>`; }).join("")}</div>`).join("");
  return { n, all, html: `<div class="twall">${html}</div>` };
}
{ const t0 = ACT.trophies; ACT.trophies = function () { const r = t0.apply(this, arguments); try {
  for (const c of document.querySelectorAll('#modal .card[data-a="trophies"]')) { const id = c.dataset.v, R = id[0] === "_" ? null : regionById(id); if (!R) continue; const W = trophyWall(id); const n = c.querySelector("b").textContent.replace(/^Chapitre (\S+) — /, "<small>$1</small> "); c.className = "card tcard"; c.innerHTML = `<div class="tch"><b>${n}</b><span class="${W.n === W.all ? "gold" : ""}">${W.n} / ${W.all}</span></div>${W.html}`; }
  // portrait pas encore chargé : crâne en attendant, puis la vraie tête
  let n = 0; const id = setInterval(() => { const L = [...document.querySelectorAll("#modal [data-tw]")]; for (const e of L) { const u = artFace(e.dataset.tw, "#1c1210"); if (u) e.outerHTML = `<img src="${u}" alt="">`; } if (!L.length || ++n > 24) clearInterval(id); }, 350);
} catch (e) { console.warn("trophées", e.message); } return r; }; }

/* Récompense du jour : les sept cases en icônes, celle du jour en avant. */
function loginTiles(L, ready) {
  return `<div class="lgrid">${[1, 2, 3, 4, 5, 6, 7].map(d => { const R = loginReward(d), cur = d === L.streak, past = d < L.streak || (cur && !ready), it = (ic, c, n) => `<span>${ico(ic, c, d === 7 ? 26 : 22)}<b>${fmt(n)}</b></span>`;
    return `<div class="lday ${cur ? "cur" : ""} ${past ? "past" : ""} ${d === 7 ? "big" : ""}"><small>Jour ${d}</small><div>${it("coin", "#e8c060", R.gold)}${R.shards ? it("shard", "#c090ff", R.shards) : ""}${R.essence ? it("essence", "#7ad0ff", R.essence) : ""}</div>${R.set ? `<em class="rar4">${ico("armor", "#ffb040", 24)} Pièce de panoplie Légendaire</em>` : ""}${past ? "<i>✓</i>" : ""}</div>`; }).join("")}</div>`;
}
