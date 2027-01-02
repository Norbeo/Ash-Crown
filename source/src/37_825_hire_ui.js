/* Recrutement : la recrue se tient dans la salle de la Taverne, lève son arme et dit un mot. Un seul bouton, « Bienvenue ».
   Renvoie false si le joueur va très vite (×4 et plus) : le sceau et le message suffisent. */
function hireScene(h, then) {
  if ((S.opts.speed || 1) >= 4 || !h) return false;
  const C = CLASSES[h.cls], R = ROLES[C.role], [t, said] = h.hi ? [h.hi, 1] : hireSay(h), nw = S.heroes.filter(x => x.cls === h.cls).length === 1, f = femOf(h);
  modal(`<div class="hstage sheet hire" style="--rc:${R.c};--bg:url(${artUrl("in_taverne")})"><div class="hart">${canvasSlotHD("sheet", 288, 360, 2.5)}</div><div class="hid"><h2>${esc(h.name)}</h2><p>${ico(R.ic, R.c, 17)}<span style="color:${R.c}">${R.n}</span> · ${heroTitle(h)} · niveau ${h.lvl}</p></div></div>
    <p class="hirel${said ? "" : " mu"}">${said ? "« " + esc(t) + " »" : esc(t)}</p>${h.legend || nw ? `<p class="hiren">${h.legend ? `${ico("crown", "#ffb848", 18)} Une légende rejoint ${esc(lowN(compName()))}` : `${ico("star", "#ffd98a", 18)} ${f ? "Première" : "Premier"} de sa classe dans la compagnie`}</p>` : ""}
    <div class="row stickgo"><button class="btn main" data-a="closeModal">Bienvenue</button></div>`, { close: false, onClose: () => setTimeout(then, 0), mount: m => fillCanvases(m, c => paintHero(c, h, true)) });
  if (typeof MNAV !== "undefined") { MNAV.stack = []; MNAV.held = null; }
  setTimeout(() => fxDomAt(document.querySelector("#modal .hire .hart"), h.legend ? "holy" : "beam", 170, { al: .8, z: 9999 }), 120); stageHail("#modal .hire"); return true; }
// la figure en pied d'une fenêtre lève son arme (ou rugit) dès qu'elle est vivante
function stageHail(sel, wait = 420, snd) { const f = n => { const b = document.querySelector(sel); if (!b || n > 30) return; const e = typeof LIVE !== "undefined" && [...LIVE.values()].find(e => b.contains(e.c)); if (!e || !e.E) return setTimeout(() => f(n + 1), 120); e.v.pose = "cast"; e.v.pt = 1.3; if (snd) sfx(snd); }; setTimeout(() => f(0), wait); }

/* Adoption : le compagnon se montre en grand et vit ; « Emmener » le choisit tout de suite. */
function adoptScene(id, then, note) {
  if ((S.opts.speed || 1) >= 4) return false; const P = PETS[id], R = ROLES[P.role];
  modal(`<div class="hstage sheet pet hire" style="--rc:${R.c};--bg:url(${artUrl("in_menagerie")})"><div class="hart">${canvasSlotHD("pet", 330, 248, 2.5)}</div><div class="hid"><h2>${petName(id)}</h2><p>${ico(R.ic, R.c, 17)}<span style="color:${R.c}">${R.n}</span> · niveau ${petLvl(id)}</p></div></div>
    <p class="hirel mu">${esc(adoptSay(id))}</p><p class="hiren">${ico("paw", "#ffd98a", 18)} ${note || `${S.pets.owned.length} compagnon${S.pets.owned.length > 1 ? "s" : ""} sur ${PET_IDS.length}`}</p>
    <div class="row stickgo"><button class="btn" data-a="closeModal">Plus tard</button><button class="btn main" data-a="petWelcome" data-v="${id}">Emmener</button></div>`, { close: false, onClose: () => setTimeout(then, 0), mount: m => fillCanvases(m, c => paintPet(c, id, 0)) });
  if (typeof MNAV !== "undefined") { MNAV.stack = []; MNAV.held = null; }
  stageHail("#modal .hire"); return true; }
// compagnon offert à la première victoire d'un chapitre : il se présente au retour au Bastion
{ const er = endRun; endRun = function () { const res = er.apply(this, arguments), u = res && (res.unlocks || []).find(u => u.k === "petgift"); if (u) S.giftPet = u.id; return res; };
  const show = () => { const id = S && S.giftPet; if (!id || UI.screen !== "bastion" || S.run) return; if (!$("#modal").hidden || ($("#cine") && !$("#cine").hidden) || document.querySelector(".calmret,.loadveil,#chapcard,#evo")) return void setTimeout(show, 1200); delete S.giftPet; save(); if (S.pets.owned.includes(id) && S.pet !== id) adoptScene(id, () => refresh(), "Vous a suivis depuis le champ de bataille"); };
  const m0 = SCREENS.bastion.mount; SCREENS.bastion.mount = function () { const r = m0 && m0.apply(this, arguments); if (S && S.giftPet && !S.run) setTimeout(show, 900); return r; }; }
ACT.petWelcome = id => { S.pet = id; if (UI.expe) UI.expe.pet = id; save(); closeModal(); };

/* Forge : l'objet sort du feu chauffé à blanc, trois coups de marteau, puis il refroidit et montre sa qualité.
   Le bouton est là dès le départ : toucher « Continuer » passe la scène. */
function forgeScene(it, h, then) {
  const k = evK(); if (!k || (S.opts.speed || 1) >= 4) return false; let A = null; try { A = itemArt(it); } catch (e) { } if (!A) return false; const q = RARITY[it.rar];
  modal(`<div class="hstage sheet hire fgst" style="--rc:${q.c};--c:${q.c};--k:${k};--bg:url(${artUrl("in_forge")})"><i class="fghalo"></i><div class="fgit"><img src="${A}" alt=""><b style="-webkit-mask-image:url(${A});mask-image:url(${A})"></b></div><div class="hid fgnm"><h2><span class="rar${it.rar}">${gearName(it)}</span></h2><p>${it.kind === "wpn" ? "Arme" : "Armure"} · ${CLASSES[it.cls].n} · palier ${TIER_ROM[it.tier]} · <span class="rar${it.rar}">${q.n}</span></p></div></div>
    <p class="hirel mu fgnm">${h ? `${esc(h.name.split(" ")[0])} s'en équipe aussitôt.` : "Rangé dans le sac."}</p>
    <div class="row stickgo">${it.rar >= 2 ? `<button class="btn" data-a="fgSee" data-v="${it.id}">Voir la fiche</button>` : ""}<button class="btn main" data-a="closeModal">Continuer</button></div>`, { close: false, onClose: () => setTimeout(then, 0) });
  if (typeof MNAV !== "undefined") { MNAV.stack = []; MNAV.held = null; }
  const el = document.querySelector("#modal .fgit"), at = (t, f) => setTimeout(() => { if (el.isConnected && !$("#modal").hidden) f(); }, t * k);
  [300, 720, 1140].forEach((t, i) => at(t, () => { sfx("forge"); buzz(20 + i * 12); fxDomAt(el, "smash", 78 + i * 14, { fy: .55, z: 9999 }); fxDomAt(el, "stars", 90 + i * 22, { fy: .5, z: 9999, al: .8 }); }));
  at(1600, () => { sfx(it.rar >= 3 ? "ult" : "holy"); buzz([30, 30, 70]); fxDomAt(el, "dust", 120, { z: 9999, al: .7 }); if (it.rar >= 2) fxDomAt(el, "holy", 150 + it.rar * 8, { z: 9999 }); });
  return true; }
ACT.fgSee = id => { closeModal(); setTimeout(() => { if (findItem(id)) ACT.itemInfo(id); }, 60); };
