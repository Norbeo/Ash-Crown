/* Onglets et pages automatiques : toute fenêtre ou page des Archives trop longue est découpée.
   - plusieurs titres (h2/h3) de premier niveau → une barre d'onglets, une seule section visible ;
   - longue grille ou liste → le début, puis « Voir la suite ».
   L'onglet et la page choisis sont mémorisés par écran (UI.atTab / UI.atPg). */
const AT_MIN_H = 1250, AT_PAGE = 24;
UI.atTab = UI.atTab || {}; UI.atPg = UI.atPg || {};
function atLabel(t) { t = t.replace(/\s+/g, " ").trim(); if (!/^Chapitre/.test(t)) t = t.split(/ — | – | \(/)[0].trim(); const m = t.match(/^Chapitre ([IVXLC]+)\s*[—-]\s*(.*)$/); if (m) return m[1] + " · " + m[2].replace(/^(Le |La |Les |L')/, "").slice(0, 16); return t.length > 34 ? t.slice(0, 33) + "…" : t; }
function atItemName(c) { const h = c.querySelector("h3, h4, b, strong"); let t = (h || c).textContent.replace(/\s+/g, " ").trim(); t = t.split(/ — | – | · | \(/)[0]; return t.length > 20 ? t.slice(0, 19) + "…" : t; }
// longue liste : le début est affiché, le reste s'ouvre avec « Voir la suite » (retenu par écran)
function atPager(list, key) {
  const items = [...list.children].filter(c => !c.classList.contains("atfold")), lh = list.scrollHeight || list.offsetHeight;
  if (items.length <= 6 || lh < AT_MIN_H) return;
  const PG = Math.max(6, Math.min(40, Math.round(items.length * 1150 / lh))); if (items.length <= PG + 2) return;
  list.classList.add("atpager-done"); let n = typeof UI.atPg[key] === "number" ? UI.atPg[key] : 1;
  const more = document.createElement("div"); more.className = "atfold atmore"; list.appendChild(more);
  const btn = (t, f, c) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn sm " + c; b.innerHTML = t; b.onclick = e => { e.stopPropagation(); f(); UI.atPg[key] = n; set(); }; more.appendChild(b); };
  const set = () => { const vis = n * PG + 2 >= items.length ? items.length : n * PG, left = items.length - vis; items.forEach((c, i) => c.classList.toggle("athid", i >= vis)); more.innerHTML = "";
    if (left) { btn(`Voir la suite <span class="dim">· ${left}</span>`, () => n++, ""); if (left > PG * 1.5) btn("Tout afficher", () => { n = 999; }, "ghost"); }
    else btn("Replier la liste", () => { n = 1; setTimeout(() => list.scrollIntoView({ block: "start" }), 0); }, "ghost"); };
  set();
}
function atBigLists(root, key) { if (root.querySelector(".tabs:not(.autotabs):not(.atpager)") && root.id === "modal") return; let k = 0; for (const el of root.querySelectorAll(".grid, .col")) { if (el.classList.contains("atpager-done") || el.parentElement.closest(".grid, .col")) continue; if (el.children.length > 6) atPager(el, key + "#" + (k++)); } }
function autoTabs(root, key) {
  if (!root || root.querySelector(":scope > .autotabs, .atpager, .atfold")) return;
  if (root.scrollHeight < AT_MIN_H && root.offsetHeight < AT_MIN_H) return;
  const kids = [...root.children], heads = kids.filter((c, i) => /^H[23]$/.test(c.tagName) && i > 0 && !(i === 0 && root.id === "modal"));
  const isBox = root.classList.contains("box"), title = isBox ? kids.find(c => c.tagName === "H2") : null, firstIsTitle = !!title; const H = heads.filter(h => h !== title);
  if (H.length >= 2) {
    const pre = []; for (let n = H[0].previousElementSibling; n; n = n.previousElementSibling) { if (/^H1$/.test(n.tagName) || n.classList.contains("tabs") || n === title) break; pre.unshift(n); }
    const preBig = pre.some(e => e.matches(".grid, .col, .panel, .card") && e.offsetHeight > 300);
    const last = kids[kids.length - 1], foot = last && last.matches(".row, .stickgo") && last.querySelector(".btn.main, .btn.gold") ? last : null; // le bouton d'action du bas reste visible quel que soit l'onglet (recruter, choisir…)
    const secs = H.map(h => { const L = [h]; let n = h.nextElementSibling; while (n && !H.includes(n)) { if (n !== foot) L.push(n); n = n.nextElementSibling; } return L; });
    const labels = H.map(h => atLabel(h.textContent)); if (preBig) { const p0 = pre.filter(e => !(e.tagName === "P" && e === pre[0] && pre.length > 1)); secs.unshift(p0); labels.unshift("Général"); }
    let cur = Math.min(secs.length - 1, UI.atTab[key] || 0);
    const bar = document.createElement("div"); bar.className = "tabs autotabs"; bar.style.cssText = "flex-wrap:wrap;gap:4px;margin:6px 0";
    const show = () => { secs.forEach((L, i) => L.forEach(e => { e.classList.toggle("athid", i !== cur); })); [...bar.children].forEach((b, i) => { b.classList.toggle("on", i === cur); b.classList.toggle("chip-on", i === cur); }); };
    labels.forEach((lb, i) => { const b = document.createElement("button"); b.className = "btn sm"; b.textContent = lb; b.onclick = e => { e.stopPropagation(); cur = i; UI.atTab[key] = i; show(); const sc = root.closest("#view") || root; if (bar.getBoundingClientRect().top < 60) bar.scrollIntoView({ block: "start" }); }; bar.appendChild(b); });
    root.insertBefore(bar, preBig ? (secs[0][0] || H[0]) : H[0]); show();
  }
  atBigLists(root, key);
}
function atKey(el) { const tabOn = el.querySelector(".tabs:not(.autotabs):not(.atpager) .on"); const h = el.querySelector("h2, h1"); return (h ? h.textContent.trim().slice(0, 30) : "") + "|" + (tabOn ? tabOn.textContent.trim().slice(0, 20) : ""); }
function atRun() {
  try {
    const box = document.querySelector("#modal:not([hidden]) .box"); if (box && !box.dataset.noat) autoTabs(box, "m:" + atKey(box));
    if (["codex", "heroes", "expe"].includes(UI.screen)) { const w = document.querySelector("#view .wrap"); if (w) autoTabs(w, "v:" + UI.screen + ":" + atKey(w)); }
  } catch (e) { }
}
if (typeof document !== "undefined" && typeof MutationObserver !== "undefined") {
  let at = 0; const sched = () => { if (at) return; at = requestAnimationFrame(() => { at = 0; atRun(); }); };
  const go0 = () => { const v = document.getElementById("view"), m = document.getElementById("modal"); if (!v || !m) return setTimeout(go0, 200); const ob = new MutationObserver(sched); ob.observe(v, { childList: true }); ob.observe(m, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] }); };
  go0();
}
