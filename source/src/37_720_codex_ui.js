/* Archives : une table des matières, puis une page. Un seul rang d'onglets par page (les voisines), les chapitres d'une page se déplient. */
const CX_IC = { bestiaire: "skull", elites: "skull", errants: "crown", variantes: "crown", uniques: "crown", reliques: "gem", bibelots: "gem", finds: "star", classes: "helm", synergies: "link", histoire: "scroll", atlas: "map", journal: "book", memorial: "skull", loss: "skull", news: "star", carriere: "trophy", succes: "trophy", defis: "trophy", rang: "crown", records: "hourglass", glossaire: "book", guide: "book" };
const CX_N = { bestiaire: "Bestiaire", elites: "Élites", errants: "Errants", variantes: "Variantes", uniques: "Uniques", reliques: "Reliques", bibelots: "Bibelots", finds: "Trouvailles", classes: "Classes", synergies: "Synergies", histoire: "Chroniques", atlas: "Atlas", journal: "Journal", memorial: "Mémorial", loss: "Dernière défaite", news: "Nouveautés", carriere: "Carrière", succes: "Succès", defis: "Défis de classe", rang: "Rang", records: "Saisons", glossaire: "Glossaire", guide: "Guide" };
const CX_FAM_N = { coll: "Ennemis", tres: "Trésors", comp: "Compagnie", story: "Récits", prog: "Progrès", help: "Aide" };
const cxLen = o => Object.keys(o || {}).length;
const CX_COUNT = {
  bestiaire: () => colCounts().bestiaire, uniques: () => colCounts().uniques,
  elites: () => [ALL_ELITES.filter(k => (S.eliteSeen || {})[k] || (S.beatenElites || {})[k]).length, ALL_ELITES.length],
  errants: () => [wanderBeaten().length, Object.keys(WANDER_BOSSES).length], variantes: () => [variantsBeaten(), Object.values(bossVariantGroups()).reduce((a, L) => a + L.length, 0)], classes: () => [CLASS_IDS.filter(classUnlocked).length, CLASS_IDS.length], atlas: () => [REGIONS.filter(r => (S.prog[r.id] || {}).clears).length, REGIONS.length],
  reliques: () => [cxLen((S.seen || {}).relics), cxLen(RELICS)], bibelots: () => { trScan(); return [ALB.tr.keys().filter(ALB.tr.got).length, ALB.tr.keys().length]; },
  succes: () => [ACHIEVEMENTS.filter(a => S.ach[a.id]).length, ACHIEVEMENTS.length], memorial: () => [(S.graves || []).length], journal: () => [(S.journal || []).length], finds: () => [(S.finds || []).length],
};
function cxCount(k) { try { const c = CX_COUNT[k] && CX_COUNT[k](); if (!c) return ""; return c.length > 1 ? `${Math.min(c[0], c[1])} / ${c[1]}` : c[0] ? String(c[0]) : ""; } catch (e) { return ""; } }
function cxHomeHTML() {
  return `<div class="wrap cxhome" data-noat="1"><h1>Les Archives</h1><div class="cxtoc">${CODEX_FAM.map(([f, , , L]) => `<section><h3>${CX_FAM_N[f]}</h3><div class="cxl">${L.filter(k => k !== "loss" || S.lastLoss).map(k => { const n = cxCount(k); return `<button class="cxc" data-a="codexTab" data-v="${k}">${ico(CX_IC[k] || "book", "#e8c878", 24)}<b>${CX_N[k] || k}</b>${n ? `<span>${n}</span>` : ""}</button>`; }).join("")}</div></section>`).join("")}</div></div>`;
}
ACT.codexHome = () => { UI.codexHome = true; UI.codexQ = ""; refresh(); const v = $("#view"); if (v) v.scrollTop = 0; };
{ const a0 = ACT.codexTab; ACT.codexTab = v => { if (v !== UI.codexTab) { UI.codexQ = ""; UI.cxSearch = false; } UI.codexHome = false; a0(v); const w = $("#view"); if (w) w.scrollTop = 0; }; }
ACT.codexOpen = k => { closeModal(); go("codex"); ACT.codexTab(k); };
ACT.cxSearch = () => { UI.cxSearch = !UI.cxSearch; if (!UI.cxSearch) UI.codexQ = ""; refresh(); const i = document.getElementById("cxq"); if (i) i.focus(); };
{ const g0 = go; go = function (scr) { if (scr === "codex") UI.codexHome = true; return g0.apply(this, arguments); }; }
if (UI.codexHome === undefined) UI.codexHome = true;
{ const h0 = SCREENS.codex.html; SCREENS.codex.html = function () {
    if (UI.codexHome !== false) return frTypo(cxHomeHTML());
    let h = h0.apply(this, arguments); const k = UI.codexTab || "classes";
    const srch = UI.cxSearch || UI.codexQ;
    const head = `<div class="cxhead"><button class="btn sm" data-a="codexHome">← Archives</button><h1>${CX_N[k] || "Les Archives"}</h1><button class="btn sm icob ${srch ? "on" : ""}" data-a="cxSearch" aria-label="Rechercher dans cette page">${SRCH_SVG}</button></div>`;
    h = h.replace(/<h1>[^<]*<\/h1>/, head).replace(/<div class="tabs cxfam">[\s\S]*?<\/div>/, "");
    if (!srch) h = h.replace(/<div class="row"[^>]*><input id="cxq"[\s\S]*?<\/div>/, "");
    return h; }; }
{ const f0 = codexFilter; codexFilter = function () { const w = document.querySelector("#view .wrap"); if (w && (UI.codexQ || "").trim()) { w.querySelectorAll(".athid").forEach(e => e.classList.remove("athid")); w.querySelectorAll(".atmore").forEach(e => e.remove()); w.classList.add("cxq"); } return f0.apply(this, arguments); }; }
// chapitres d'une page : on les déplie un à un, au lieu d'un rang d'onglets de plus
{ const a0 = autoTabs; autoTabs = function (root, key) {
    if (!root || UI.screen !== "codex" || root.id === "modal" || root.classList.contains("box")) return a0.apply(this, arguments);
    if (root.dataset.noat || root.dataset.cxf || root.classList.contains("cxq")) return; root.dataset.cxf = "1";
    if (root.scrollHeight >= AT_MIN_H) {
      const H = [...root.children].filter(c => /^H[23]$/.test(c.tagName));
      if (H.length >= 2) {
        const secs = H.map(h => { const L = []; let n = h.nextElementSibling; while (n && !H.includes(n)) { L.push(n); n = n.nextElementSibling; } return L; });
        let cur = UI.atTab[key] == null ? 0 : UI.atTab[key];
        const show = () => H.forEach((h, i) => { h.classList.toggle("on", i === cur); h.setAttribute("aria-expanded", i === cur); secs[i].forEach(e => e.classList.toggle("athid", i !== cur)); });
        H.forEach((h, i) => { h.classList.add("cxh"); h.tabIndex = 0; h.setAttribute("role", "button"); h.onclick = e => { if (e.target.closest("[data-a],[data-tip]")) return; cur = cur === i ? -1 : i; UI.atTab[key] = cur; show(); if (cur === i && h.getBoundingClientRect().top < 60) h.scrollIntoView({ block: "start" }); }; });
        show();
      }
    }
    atBigLists(root, key); }; }
