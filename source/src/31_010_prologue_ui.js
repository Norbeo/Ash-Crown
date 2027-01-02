/* LES TRIPTYQUES DE L'HISTOIRE (1er janv. 2027) : trois grandes peintures et trois phrases, aux trois tournants du récit.
   intro : nouvelle partie (ev_pro1–3) · acte2 : avant le chapitre XI, l'Envers (ev_act1–3) · fin : après le chapitre XX (ev_fin1–3).
   Téléphone : un tableau plein écran à la fois, en fondu. Écran large : les trois côte à côte, qui se dévoilent. Toucher = la suite ; sans toucher, elle vient seule (jamais après le dernier).
   Une série dont les images manquent est simplement sautée (pour l'intro : l'ancien texte sur fond de ciel rouge). Découpe : art/pipeline/tri.py. */
const TRI = {
  intro: { im: "ev_pro", n: "Le prologue", tx: () => STORY.intro.slice(0, 3) },
  acte2: { im: "ev_act", n: "L'Envers", tx: () => ["Vous aviez repris la Couronne, morceau après morceau. Le temps d'une saison, le royaume a cru que c'était fini.", "Puis la terre s'est ouverte sous la Citadelle. Tout au fond, quelque chose d'immense battait, lentement, comme un cœur.", "Il y a un autre royaume sous le royaume. Les anciens l'appelaient l'Envers. Prenez la lanterne, Capitaine."] },
  fin: { im: "ev_fin", n: "L'épilogue", tx: () => ["Le cœur du monde bat plus lentement. L'Enfant de la Graine s'est rendormi, et personne, cette fois, ne lui a posé de couronne.", "Au matin, la Cendre a cessé de tomber. Le soleil s'est levé sur Morvaine, et pendant un long moment, personne n'a su quoi en faire.", "Vous avez accroché votre épée à la Porte, près de la lanterne. Entre deux pavés de la cour, il y a quelque chose de vert."] },
};
const PRO = { i: 0, t: 0, done: null }, triHas = k => [1, 2, 3].every(i => artHas(TRI[k].im + i)), proHas = () => triHas("intro");
const triHTML = (k, skip, end) => `<div class="pro" data-a="proTap">${TRI[k].tx().map((l, i) => `<section class="prop"><div class="prob${k === "fin" && i === 2 ? " bas" : ""}" style="background-image:url(${artUrl(TRI[k].im + (i + 1))})"></div><p class="prot">${l}</p></section>`).join("")}<div class="prod"><i></i><i></i><i></i></div><button class="btn ghost sm pros" data-a="${skip}">Passer</button><p class="prok">${end}</p></div>`;
{ const h0 = SCREENS.newgame.html, m0 = SCREENS.newgame.mount;
  SCREENS.newgame.html = function () { return NG.step !== 0 || !proHas() ? h0.apply(this, arguments) : triHTML("intro", "ngNext", "Touchez pour commencer"); };
  SCREENS.newgame.mount = function () { const r = m0 && m0.apply(this, arguments); clearTimeout(PRO.t); if (NG.step === 0 && document.querySelector("#view .pro")) proShow(0); return r; }; }
function proShow(i) { const P = document.querySelector("#proview .pro") || document.querySelector("#view .pro"); clearTimeout(PRO.t); if (!P) return; PRO.i = i; [...P.querySelectorAll(".prop")].forEach((e, k) => { e.classList.toggle("on", k === i); e.classList.toggle("seen", k < i); }); [...P.querySelectorAll(".prod i")].forEach((e, k) => e.classList.toggle("on", k <= i)); P.classList.toggle("last", i === 2);
  try { sfx(["bell", "dark", "open"][i]); } catch (e) { } if (i < 2) PRO.t = setTimeout(() => proShow(i + 1), 8200); }
ACT.proTap = () => PRO.i < 2 ? proShow(PRO.i + 1) : document.getElementById("proview") ? ACT.proEnd() : ACT.ngNext();
// par-dessus tout le reste : avant une scène, ou depuis les Archives ; `done` est appelé une fois, à la fin
function triShow(k, done, end = "Touchez pour continuer") { if (!triHas(k)) return done && done(); ACT.proEnd(1); PRO.done = done || null;
  const go1 = () => { const d = document.createElement("div"); d.id = "proview"; d.innerHTML = frTypo(triHTML(k, "proEnd", end)); document.body.appendChild(d); proShow(0); if (typeof altSoon === "function") altSoon(); (S.tri = S.tri || {})[k] = 1; save(); };
  withArt([1, 2, 3].map(i => TRI[k].im + i), go1, "Le récit continue…"); }
ACT.proEnd = quiet => { clearTimeout(PRO.t); const e = document.getElementById("proview"), f = PRO.done; PRO.done = null; if (e) { e.classList.add("out"); setTimeout(() => e.remove(), quiet === 1 ? 0 : 420); e.id = "proview_out"; } if (f && quiet !== 1) f(); };
ACT.triAgain = k => triShow(k, null, "Touchez pour revenir");
const proStrip = () => Object.keys(TRI).filter(k => triHas(k) && (k === "intro" || (S.tri || {})[k] || cycleN() || (k === "fin" ? S.finaleReady : (S.seenScene || {}).racines))).map(k => `<button class="prow" data-a="triAgain" data-v="${k}" aria-label="Revoir : ${TRI[k].n}">${[1, 2, 3].map(i => `<i style="background-image:url(${artUrl(TRI[k].im + i)})"></i>`).join("")}<b>Revoir : ${TRI[k].n}</b></button>`).join("");
{ const t0 = SCREENS.title.mount; SCREENS.title.mount = function () { const r = t0 && t0.apply(this, arguments); if (!S || !(S.stats && S.stats.runs)) artWarm(["ev_pro1", "ev_pro2", "ev_pro3"]); return r; }; }
