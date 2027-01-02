// 24 déc. (v0.288) — Le combat ne saute plus : la barre du bas garde sa place d'un tour à l'autre.
// Pendant le tour des ennemis, les compétences restent là, en veilleuse, et le panneau raconte ce qui se passe.
const cbStrip = l => String(l).replace(/^<span class="tiny dim">T\d+<\/span>\s*/, "").replace(/^(&nbsp;)+/, "");
// dernières lignes utiles : chaque action et ce qu'elle a fait, sur une seule ligne
function cbRestHTML() {
  const a = CB.actor, who = a ? `<b class="${a.side === "e" ? "bad" : "gold"}">${esc(unitShort(a))}</b> agit…` : CB.B && CB.B.round ? `<span class="dim">Tour ${CB.B.round}</span>` : '<span class="dim">Le combat commence…</span>', out = [];
  for (const l of (CB.log || []).slice(CB.logRest || 0).slice(-14)) { const t = cbStrip(l); if (/^→/.test(t) && out.length) { const k = out.length - 1; if (out[k].n < 3) { out[k].h += out[k].n ? ", " + t.replace(/^→\s*/, "") : " " + t; out[k].n++; } else out[k].more = 1; } else out.push({ h: t.replace(/^→\s*/, ""), n: 0 }); }
  const T = CB.B && out.length < 2 && TERRAINS[CB.B.terrain];
  return `<div class="cbr-w">${who}</div>` + (T ? `<div class="cbr-l w">${ico(T.ic, "#e8c878", 13)} <b>${T.n}</b> : ${T.d}</div>` : "") + out.slice(-3).map(o => `<div class="cbr-l">${o.h}${o.more ? " …" : ""}</div>`).join("") + (!CB.auto && !CB.hurry && (S.tuto.hurry || 0) < 3 ? `<div class="cbr-h">${parryOn() ? "Touchez ici pour accélérer" : "Touchez l'écran pour accélérer"}</div>` : "");
}
// barre en veilleuse : la toucher écourte aussi les tours des autres
document.addEventListener("click", e => { if (CB.B && !CB.resolve && e.target.closest && e.target.closest("#cbar.cbrest")) cbHurry(); });
function cbRest() { const d = $("#cb-desc"), bar = $("#cbar"); if (d && bar && bar.classList.contains("cbrest")) d.innerHTML = frTypo(cbRestHTML()); }
// hauteur réservée : elle ne fait que grandir au cours d'un combat, et sert de départ au suivant
const cbKeepK = () => SC.w + "x" + SC.h + (CB.moreOpen ? "+" : "");
function cbKeep() {
  const bar = $("#cbar"); if (!bar) return; const M = CB.keepBy = CB.keepBy || {}, k = cbKeepK();
  if (CB.B ? CB.auto : S.opts.auto) { bar.style.minHeight = ""; return; }
  if (!M[k]) M[k] = SC.w <= 700 && SC.h > SC.w ? Math.min(250, Math.round(SC.h * .32)) : SC.h > 560 ? Math.min(190, Math.round(SC.h * .27)) : 66;
  bar.style.minHeight = M[k] ? M[k] + "px" : ""; const h = Math.ceil(bar.getBoundingClientRect().height); if (h > M[k]) { M[k] = Math.min(h, Math.round(SC.h * .46)); bar.style.minHeight = M[k] + "px"; }
}
{ const b0 = cbBar; cbBar = function (u) { if (u && !u.ult) u = null; /* ennemi ou compagnon : la barre reste en veilleuse */
    const box = $("#cb-skills"), d = $("#cb-desc"), bar = $("#cbar"), B = CB.B;
    if (!box || !d || !bar || !B) return b0.apply(this, arguments);
    if (!u && CB.auto) { /* combat automatique : la place des boutons sert à reprendre la main ; jamais réécrit entre deux tours, pour ne pas avaler un toucher */
      bar.classList.remove("cbrest"); CB.preview = null; box.innerHTML = ""; d.classList.remove("mini"); if (!d.querySelector("[data-a=cbTake]")) d.innerHTML = `<button class="btn cbtake" data-a="cbTake">Reprendre la main</button>`; cbKeep(); return; }
    if (u || CB.auto) { bar.classList.remove("cbrest"); const r = b0.apply(this, arguments); cbKeep(); return r; }
    // tour d'un autre : on garde les boutons du dernier héros (ou du premier, au tout début)
    if (!box.children.length) { const h = B.heroes.find(q => q.hp > 0 && !q.agony); if (h) try { b0.call(this, h); } catch (e) { box.innerHTML = ""; } }
    box.querySelectorAll(".on").forEach(e => e.classList.remove("on")); d.classList.remove("mini"); bar.classList.add("cbrest"); CB.preview = null; cbRest(); cbKeep();
    CB.barH = bar.offsetHeight + 6; cbLayout();
  }; }
ACT.cbTake = () => { const b = document.querySelector("[data-a=cbAuto]"); if (!b || !CB.auto) return; b.click(); if (!CB.resolve) cbBar(null); };
{ const l0 = cbLog; cbLog = function () { const r = l0.apply(this, arguments); cbRest(); return r; }; }
{ const w0 = cbWatchBar; cbWatchBar = function () { const bar = $("#cbar"); if (bar) { cbKeep(); if (CB.ro0) CB.ro0.disconnect(); if (typeof ResizeObserver !== "undefined") { CB.ro0 = new ResizeObserver(() => requestAnimationFrame(() => { if (CB.B && bar.isConnected) cbKeep(); })); CB.ro0.observe(bar); } } return w0.apply(this, arguments); }; }
{ const m0 = ACT.cbMore; ACT.cbMore = function () { const r = m0.apply(this, arguments); cbKeep(); const bar = $("#cbar"); if (bar && CB.B) { CB.barH = bar.offsetHeight + 6; cbLayout(); } return r; }; }
