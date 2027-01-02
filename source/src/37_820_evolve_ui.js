/* Cérémonie d'évolution (26 déc.) : l'ancien aspect blanchit, une silhouette de lumière change de forme, le nouveau apparaît avec son nom et ses compétences.
   Sert aux héros (choix de la voie) et aux compagnons. Tout est en CSS (masques, aucun filtre sur les images) ; courte à vitesse ×2 et plus, image fixe en mode apaisé. */
const evK = () => S.opts.calm ? 0 : (S.opts.speed || 1) >= 2 || S.opts.quick ? .6 : 1;
function evStage(before, after, k, d = 0) { // d : départ retardé (en secondes)
  const A = artUrl(before), B = artUrl(after), fa = ART_FLIP.has(before) ? " flp" : "", fb = ART_FLIP.has(after) ? " flp" : "", m = u => `-webkit-mask-image:url(${u});mask-image:url(${u})`;
  return `<div class="evst${k ? "" : " calm"}" style="--k:${k || .001};--e:${d}s"><div class="evrays"></div><i class="eva${fa}" style="background-image:url(${A})"></i><i class="evw w1${fa}" style="${m(A)}"></i><i class="evw w2${fb}" style="${m(B)}"></i><i class="evn${fb}" style="background-image:url(${B})"></i><i class="evfl"></i></div>`; }
// la métamorphose finie, le personnage prend vie à la même place et lève son arme (ou rugit)
function evLive(st, nm, who, n = 0) { if (!st || !st.isConnected || !who || typeof liveOn !== "function" || !liveCan()) return; const im = artImg(nm), pic = st.querySelector(".evn"); if (!im || !pic) { if (!im) artWarm([nm]); if (n < 20) setTimeout(() => evLive(st, nm, who, n + 1), 200); return; }
  const W = st.clientWidth, H = st.clientHeight, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.min((W - 12) / iw, (H - 16) / ih), d = Math.min(2.5, (window.devicePixelRatio || 1) * (window.VPK || 1)), c = document.createElement("canvas"); c.width = Math.round(W * d); c.height = Math.round(H * d); c.className = "evlv"; pic.after(c);
  const e = liveOn(c, { inn: 1, nm, im, img: pic, key: "ev", flip: ART_FLIP.has(nm), at: { fx: W / 2 * d, fy: (H - 6) * d, ih: ih * k * d, iw: iw * k * d, cx: .5 }, i: who.i || 0, u: { uid: "E" + (who.i || 0), side: who.side, cls: who.cls, key: "", sz: 1 } }); if (!e) return c.remove();
  const hail = m => { if (!LIVE.has(c) || m > 30) return; if (!e.E) return setTimeout(() => hail(m + 1), 120); e.v.pose = "cast"; e.v.pt = 1.2; sfx(who.side === "h" ? "buff" : "dark"); }; setTimeout(() => hail(0), 250); }
const evLoad = (names, f) => { let n = 0, L = names.map(artUrl), ok = 0; const go2 = () => { if (++n >= L.length && !ok) { ok = 1; f(); } }; for (const u of L) { const im = new Image(); im.onload = im.onerror = go2; im.src = u; } setTimeout(() => { if (!ok) { ok = 1; f(); } }, 2500); };
function evoReveal({ before, after, name, title, text, tiles, note, onClose, who }) {
  if (!artHas(before) || !artHas(after)) return false;
  const k = evK();
  const show = () => {
    modal(`${evStage(before, after, k)}
      <div class="evtx" style="--k:${k || .001}"><p class="small">${name}</p><h2 class="evh">${title}</h2>${text ? `<p class="lore">${text}</p>` : ""}${tiles ? `<div class="lrng evti">${tiles}</div>` : ""}${note ? `<p class="tiny dim">${note}</p>` : ""}</div>
      <div class="row stickgo"><button class="btn main" data-a="closeModal">Continuer</button></div>`, { close: false, onClose });
    if (typeof MNAV !== "undefined") { MNAV.stack = []; MNAV.held = null; }
    const on = f => () => { if (document.querySelector("#modal .evst")) f(); };
    sfx("dark"); setTimeout(on(() => { sfx("ult"); buzz([30, 40, 120]); }), 1050 * k); setTimeout(on(() => sfx("bell")), 1750 * k); setTimeout(on(() => evLive(document.querySelector("#modal .evst"), after, who)), 2250 * k + 60); };
  evLoad([before, after], show); // les deux images doivent être là avant le premier éclat
  return true;
}
{ const ev0 = ACT.evolve; ACT.evolve = v => { const [id, k] = v.split(":"), h = heroById(id), E = h && CLASSES[h.cls].evos[k]; if (!E) return ev0(v);
    if (S.gold < EVO_COST.gold || (EVO_COST.essence && S.mats.essence < EVO_COST.essence)) return toast("Il faut 250 or et 2 essences.", "bad");
    const before = heroShownName({ cls: h.cls, tier: h.gear && h.gear.arm ? h.gear.arm.tier : 1, evo: null }), top = evoTopTier(h.cls, k), after = top > 6 ? `hero_${h.cls}_${k}_t${top}` : `hero_${h.cls}_${k}`;
    confirmBox(`${esc(h.name)} deviendra <b>${E.n}</b>. Ce choix est définitif.`, () => { const r = evolve(h, k); if (r.err) return toast(r.err, "bad"); save(); renderHud(); refresh();
      const sk = Object.values(E.skills).concat([Object.assign({ ult: 1 }, E.ult)]).map(s => `<div class="lrnc${s.ult ? " ult" : ""}">${ico(s.ic || "star", "#ffd27a", 38)}<span><b>${esc(s.n)}</b><i>${s.ult ? "Ultime" : "Compétence"}</i></span></div>`).join("");
      if (!evoReveal({ who: { side: "h", cls: h.cls }, before, after, name: `${esc(h.name)} devient`, title: E.n, text: E.d, tiles: sk, note: `Cette allure l'attend avec une armure de palier VI ou plus. Les compétences s'ouvrent au fil des niveaux.`, onClose: () => refresh() })) { sfx("ult"); toast(`${esc(h.name)} devient ${E.n} !`, "epic"); } }, { yes: "Évoluer", pic: "hero:" + h.id }); }; }
{ const ep0 = ACT.evoPet; ACT.evoPet = id => { const P = PETS[id]; if (!P || !P.evo || !artHas("pet_" + id) || !artHas("pet_" + id + "_evo")) return ep0(id); const nm = typeof petName === "function" ? petName(id) : P.n, r = evolvePet(id); if (r.err) return toast(r.err, "bad"); save(); renderHud();
    evoReveal({ who: { side: "pet" }, before: "pet_" + id, after: "pet_" + id + "_evo", name: `${esc(nm)} devient`, title: esc(P.evo.n), text: P.evo.d || "", note: "Plus fort, plus grand, et toujours fidèle.", onClose: () => { if (UI.screen === "bastion") openBuilding("menagerie"); else refresh(); } }); }; }

/* Nouvelle allure : au retour au Bastion, les héros qui portent pour la première fois une armure d'un palier supérieur se montrent, avant puis après.
   h.lookT = palier le plus haut déjà montré (posé sans bruit la première fois : recrues, anciennes sauvegardes). */
function newLooks() {
  const L = []; for (const h of S.heroes) { const t = h.gear && h.gear.arm ? h.gear.arm.tier : 1; if (h.lookT == null) { h.lookT = t; continue; } if (t <= h.lookT) continue;
    const L0 = { cls: h.cls, evo: h.evo }, before = heroArtName(Object.assign({ tier: h.lookT }, L0)), after = heroArtName(Object.assign({ tier: t }, L0)); if (before === after || !artHas(before) || !artHas(after)) { h.lookT = t; continue; } L.push({ h, t, before, after }); }
  return L.sort((a, b) => b.t - a.t || b.h.lvl - a.h.lvl); }
function lookReveal() {
  const all = newLooks(); if (!all.length) return; const L = all.slice(0, 4); for (const x of all) x.h.lookT = x.t; save(); const k = evK(); if (!k || (S.opts.speed || 1) >= 4) return;
  evLoad(L.flatMap(x => [x.before, x.after]), () => { if (UI.screen !== "bastion" || !$("#modal").hidden || $("#cine") || S.run) return;
    modal(`<h2>${L.length > 1 ? "Nouvelles allures" : "Nouvelle allure"}</h2><div class="evgrid n${L.length}">${L.map((x, i) => `<div class="evcell">${evStage(x.before, x.after, k, i * .35 * k)}<b>${esc(x.h.name.split(" ")[0])}</b><small>Armure de palier ${TIER_ROM[x.t]}</small></div>`).join("")}</div>${all.length > 4 ? `<p class="tiny dim" style="text-align:center">et ${all.length - 4} autre${all.length > 5 ? "s" : ""} à voir dans la Compagnie</p>` : ""}<div class="row stickgo"><button class="btn main" data-a="closeModal">Continuer</button></div>`);
    sfx("dark"); L.forEach((x, i) => setTimeout(() => { if (document.querySelector("#modal .evgrid")) { sfx(i ? "holy" : "ult"); buzz(30); } }, (1050 + i * 350) * k)); [...document.querySelectorAll("#modal .evgrid .evst")].forEach((st, i) => setTimeout(() => evLive(st, L[i].after, { side: "h", cls: L[i].h.cls, i }), (2250 + i * 420) * k + 60)); }); }
{ const m0 = SCREENS.bastion.mount; SCREENS.bastion.mount = function () { const r = m0 && m0.apply(this, arguments); if (S && !S.run) setTimeout(() => { try { if (UI.screen === "bastion" && $("#modal").hidden && !$("#cine")) lookReveal(); } catch (e) { console.warn("allure", e.message); } }, 650); return r; }; }

/* Bâtiment qui change de visage (niveaux 3, 5, 8 et 10) : même métamorphose, puis la scène du niveau. */
{ const ub = ACT.upBld; ACT.upBld = k => { const l0 = S.bld[k], a0 = bldArtName(k, l0), n0 = bldName(k), a1 = bldArtName(k, l0 + 1);
    if (a0 === a1 || !evK() || (S.opts.speed || 1) >= 4 || !bldCost(k)) return ub(k);
    const gain = bldGain(k, l0), r = upgradeBld(k); if (r.err) return toast(r.err, "bad"); save(); renderHud(); if (UI.screen === "bastion") refresh();
    const then = () => { const L = (BLD_SCENES[k] || {})[S.bld[k]]; if (L) showLines(`${bldName(k)} — niveau ${S.bld[k]}`, L, () => openBuilding(k)); else openBuilding(k); }, n1 = bldName(k);
    if (!evoReveal({ before: a0, after: a1, name: n1 !== n0 ? `${esc(n0)} devient` : `Niveau ${S.bld[k]}`, title: esc(n1), text: gain ? gain.charAt(0).toUpperCase() + gain.slice(1) + "." : "", note: `Niveau ${S.bld[k]}`, onClose: () => setTimeout(then, 0) })) { sfx("forge"); then(); } }; }
