/* ═══════════════════════ Le cœur de l'antre : interface (31 déc.) ═══════════════════════
   #cblair = plaque à gauche de la scène : l'objet, ce qu'il faut savoir maintenant (« Prêt », « Le gardien s'en sert au tour 7 »).
   Toucher la plaque, ou l'objet peint qui luit derrière le gardien, ouvre la bulle : effet exact, prix (le tour du héros), un seul bouton. */
function lairGlow(x, cx, cy, bh, t) { // l'objet peint respire quand on peut s'en servir ; il rougeoie quand le gardien s'apprête à le faire
  const B = CB.B; if (!lairReady(B)) return; const red = lairThreat(B), p = S.opts.calm ? .5 : .5 + .5 * Math.sin(t * (red ? 5 : 2.4)), r = bh * (.17 + .02 * p);
  x.save(); x.globalCompositeOperation = "lighter"; const g = x.createRadialGradient(cx, cy, r * .1, cx, cy, r); g.addColorStop(0, rgba(red ? "#ff4a2a" : "#ffd890", .13 + .15 * p)); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.restore();
  CB.lairAt = [cx, cy, r]; if (CB.resolve) (CB.zones = CB.zones || []).push({ x0: cx - r * .75, x1: cx + r * .75, y0: cy - r * .75, y1: cy + r * .75, k: "lair" });
}
function lairPlate() {
  const B = CB.B, L = UI.screen === "combat" && lairL(B); let el = $("#cblair"); const show = L && !B.over && B.round >= 1 && !B.heart.used;
  if (!show) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement("button"); el.id = "cblair"; el.dataset.a = "cbLair"; document.body.appendChild(el); }
  const st = lairThreat(B) ? "red" : lairReady(B) ? "on" : "soon", left = LAIR_FOE - B.round;
  const tx = st === "red" ? "Il va s'en servir !" : st === "soon" ? "Au tour 2" : left <= 2 ? `Prêt · encore ${left} tour${left > 1 ? "s" : ""}` : "Prêt";
  const k = st + tx + (CB.resolve ? 1 : 0); if (el.dataset.k === k) return; el.dataset.k = k; el.className = "cblair " + st; el.innerHTML = `<i>${ico(L.ic, st === "red" ? "#ff8a6a" : "#ffd890", 30)}</i><span><b>${L.o}</b><em>${frTypo(tx)}</em></span>`;
}
if (typeof window !== "undefined") setInterval(() => { try { lairPlate(); } catch (e) { } }, 250);
ACT.cbLair = () => {
  const B = CB.B, L = lairL(B); if (!L || B.over) return; const old = $("#cbinfo"); if (old) old.remove();
  const u = CB.actor && CB.actor.side === "h" && CB.resolve ? CB.actor : null, ok = u && lairReady(B), F = L.foe, el = document.createElement("div"); el.id = "cbinfo"; el.className = "lairinfo";
  const foe = `frappe toute la compagnie et ${({ stun: "peut l'étourdir", bleed: "la fait saigner", weak: "l'affaiblit", spdDn: "la ralentit", burn: "la brûle", accDn: "l'aveugle", poison: "l'empoisonne", vuln: "la rend vulnérable" })[F.fx[0].k]}`;
  el.innerHTML = frTypo(`<div class="lih"><i>${ico(L.ic, "#ffd890", 40)}</i><b>${L.o}</b></div><p>${lairText(L)}</p>${B.heart.used ? `<p class="tiny dim">${B.heart.used === 1 ? "Votre compagnie s'en est déjà servie." : "Le gardien s'en est servi avant vous."}</p>` : `<p class="tiny ${lairThreat(B) ? "bad" : "dim"}">${lairThreat(B) ? "Le gardien va s'en servir maintenant" : `Sinon, le gardien s'en servira au tour ${LAIR_FOE}`} : <b>${F.n}</b> ${foe}.</p>`}`)
    + (ok ? `<button class="btn main" data-a="cbLairGo">${L.v}</button><p class="tiny dim" style="text-align:center;margin:4px 0 0">Prend le tour de ${esc(unitShort(u))}</p>` : B.heart.used ? "" : `<p class="tiny dim" style="text-align:center">${B.round < LAIR_READY ? "Utilisable dès le tour 2." : "À faire pendant le tour d'un de vos héros."}</p>`);
  document.body.appendChild(el); const W = window.innerWidth, w = Math.min(330, W - 24), r = ($("#cblair") || SC.cv).getBoundingClientRect(), top = Math.min(r.bottom + 8, window.innerHeight - el.offsetHeight - 12);
  el.style.width = w + "px"; el.style.left = clamp(r.left, 12, W - w - 12) + "px"; el.style.top = Math.max(8, Math.min(top, window.innerHeight - el.offsetHeight - 12)) + "px"; sfx("click");
  clearTimeout(CB.infoT); CB.infoT = setTimeout(() => { const e = $("#cbinfo"); if (e) e.remove(); }, 14000);
};
ACT.cbLairGo = () => { const B = CB.B, el = $("#cbinfo"); if (el) el.remove(); if (!CB.resolve || !CB.actor || !lairReady(B)) return; choose({ sk: lairSkill(B), tgt: lairBoss(B) }); };
// le moment lui-même : l'objet s'illumine, l'effet peint éclate, la scène tremble
async function lairShow(e) {
  const L = LAIRS[e.id], A = CB.lairAt || [SC.w / 2, SC.h * .25, 90], v = V(e.u); if (!L) return; try { sfx(e.foe ? "dark" : "holy"); setTimeout(() => sfx("heavy"), 180); buzz(e.foe ? 40 : 25); } catch (z) { }
  CB.flash = .3; fxArt("beam", A[0], A[1], A[2] * 1.15, { k: 1.1, al: .42 }); fxArt(L.art, A[0], A[1], A[2] * 1.3, { wait: .1, k: 1.2, al: .9 });
  CB.banner = null; await showBanner(e.foe ? L.foe.n : L.o, e.foe ? "Le gardien se sert de son antre" : L.v, e.foe ? "#ff6a4a" : "#ffd890", 900);
  if (v && !e.foe && L.hit) { fxArt(L.art, v.x, v.y - 100 * CB.scale, 150 * CB.scale, { k: 1.1 }); burst(v.x, v.y - 90 * CB.scale, "#ffd890", 26, { sp: 240 }); } CB.shake = .7;
}
HINTS.lair = ["Le cœur de l'antre", "Le grand objet derrière le gardien peut servir une fois. Touchez sa plaque, à gauche, pendant le tour d'un héros. Si vous tardez, le gardien s'en servira."];
{ const ch0 = combatHints; combatHints = function (B) { const r = ch0.apply(this, arguments); if (B.heart) setTimeout(() => { if (CB.B === B && !B.over) hintOnce("lair"); }, 2600); return r; }; }
// l'intention du gardien se lit comme les autres : « Le lustre s'abat », attaque de zone (intentHTML, 37_000)
// seconde phase d'un gardien : la salle s'assombrit et le sol rougeoie, jusqu'à la fin du combat
{ const d0 = drawCombatTint; drawCombatTint = function (x, W, H) { d0.apply(this, arguments); const B = CB.B; if (!B) return; const on = B.enemies.some(e => e.boss && e.phaseDone && alive(e)), k = B._pk = clamp((B._pk || 0) + (on ? .014 : -.02), 0, 1); if (k <= 0) return;
    const p = S.opts.calm ? .6 : .6 + .4 * Math.sin((SC.t || 0) * 1.9); x.save(); x.globalCompositeOperation = "multiply"; x.fillStyle = `rgba(150,88,80,${.5 * k})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "lighter"; x.fillStyle = lgrad(x, 0, H * .45, 0, H, [[0, "rgba(255,60,20,0)"], [1, `rgba(255,66,24,${.2 * k * p})`]]); x.fillRect(0, H * .45, W, H * .55); x.restore(); }; }
// vignette de l'antre (assets/th_<région>.webp, 720 × 259) : salle des trophées et Atlas, pour un gardien déjà vaincu
const lairThumb = (id, cap) => artHas("th_" + id) ? `<div class="lairth" style="background-image:url(${artUrl("th_" + id)})">${cap ? `<span>${esc(cap)}</span>` : ""}</div>` : "";
{ const t0 = ACT.trophies; ACT.trophies = function () { const r = t0.apply(this, arguments); try { for (const c of document.querySelectorAll("#modal .tcard")) { const id = c.dataset.v; if ((S.prog[id] || {}).clears && !c.querySelector(".lairth")) c.insertAdjacentHTML("afterbegin", lairThumb(id)); } } catch (e) { } return r; }; }
