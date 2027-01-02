/* Minuit, la Nuit de l'An (31 déc.) : au passage du 1er janvier, le Bastion offre un bouquet final, un glas joyeux et un mot de Berthe.
   Une fois par année, au calme, au Bastion seulement. Rien à rater : qui revient le 1er ou le 2 janvier le voit à son retour. */
const nyYear = (d = new Date()) => d.getMonth() === 0 && d.getDate() <= 2 ? d.getFullYear() : 0;
const NY = { iv: 0, t: 0 };
function nyReady() { const y = nyYear(); return !!(y && S && S.nyShown !== y && S.stats && S.stats.runs > 0 && !S.run && UI.screen === "bastion" && $("#modal").hidden && !document.hidden && !document.querySelector(".calmret,.loadveil,#chapcard,#dojo,#retro,#ny") && !($("#cine") && !$("#cine").hidden)); }
// grand titre au-dessus du Bastion (neuf secondes, rien à toucher), avec ses coups de cloche : le Nouvel An, l'ouverture d'un cycle
function hubTitle(top, big, say, tolls = 6) {
  const o = document.getElementById("ny"); if (o) o.remove(); document.querySelectorAll(".calmret").forEach(e => e.remove()); const d = document.createElement("div"); d.id = "ny"; d.setAttribute("role", "status"); d.innerHTML = frTypo(`<small>${top}</small><b>${big}</b><i>${say}</i>`).replace(/(\d)[\u202f\u00a0](\d{3})/, "$1$2"); document.body.appendChild(d); setTimeout(() => d.remove(), 9200);
  buzz([40, 80, 40]); for (let i = 0; i < tolls; i++) setTimeout(() => { if (UI.screen !== "bastion") return; const n = sfxVariant("bell"); if (n) playBuf(n, .5 - i * .05, i % 2 ? .84 : 1); }, i * 1150);
}
function nyPlay() {
  const y = nyYear() || new Date().getFullYear(); S.nyShown = y; save(); FEST.final = S.opts.calm ? 6 : 13; FEST.next = 0;
  hubTitle("Minuit a sonné", `Bonne année ${y}`, `« À la vôtre, ${esc(comp().n.replace(/^(Les|Le|La|L')(?=[ A-ZÉ])/, m => m.toLowerCase()))}. »`);
}
// nouveau cycle : la Cendre se réveille, et un héros le dit à sa façon
const CYCLE_SAY = ["On connaît le chemin, cette fois.", "J'avais à peine rangé mon épée.", "Encore ? Bien. Je m'ennuyais.", "La cendre retombe. Regardez la fenêtre.", "Cette fois, on va jusqu'à la racine."];
{ const go0 = ACT.cycleGo; ACT.cycleGo = function () { const r = go0.apply(this, arguments), h = hirePick(S.heroes.filter(x => !x.dead)); setTimeout(() => { if (UI.screen === "bastion") hubTitle("La Cendre se réveille", `Cycle ${roman(cycleN() + 1)}`, h ? `${esc(h.name.split(" ")[0])} : « ${hirePick(CYCLE_SAY)} »` : "« On connaît le chemin. »", 3); }, 500); return r; }; }
{ const bm = SCREENS.bastion.mount; SCREENS.bastion.mount = function () { const r = bm && bm.apply(this, arguments); NY.t = Date.now(); if (!NY.iv) NY.iv = setInterval(() => { if (UI.screen !== "bastion") { clearInterval(NY.iv); NY.iv = 0; return; } if (Date.now() - NY.t > 3200 && nyReady()) nyPlay(); }, 1000); return r; }; }
{ const af = ACT.feast; ACT.feast = function () { const r = af.apply(this, arguments), F = feastNow(), p = F && F.id === "an" && new Date().getMonth() === 11 && $("#modal .feastd"); if (p) p.insertAdjacentHTML("afterend", `<p class="small feastd dim">À minuit, gardez un œil sur le ciel.</p>`); return r; }; }
