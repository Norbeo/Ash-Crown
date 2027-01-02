// ===== Chargements (28 déc. 2026, v0.320) =====
// withArt(liste d'images, suite) : si tout est là, la suite part aussitôt ; sinon un voile (même décor que l'écran-titre) attend les images,
// 9 s au plus. Plus jamais de Bastion sans bâtiments ni de carte sans jetons sur un réseau lent.
let VEIL = null;
function withArt(names, fn, txt) {
  const L = [...new Set(names)].filter(artHas); for (const n of L) artImg(n);
  if (typeof document === "undefined" || artReady(L) >= 1) return fn(); if (VEIL) return;
  const d = VEIL = document.createElement("div"); d.className = "loadveil"; d.innerHTML = `<div class="bootart"></div><div class="bootin"><div class="boottxt">${txt || "Le Bastion ouvre ses portes…"}</div><div class="bootbar"><i style="animation:none"></i></div></div>`; document.body.appendChild(d);
  const bar = d.querySelector(".bootbar i"), t0 = Date.now(); let end = 0;
  const done = () => { if (end) return; end = 1; PIC.on = null; clearInterval(tm); VEIL = null; fn(); requestAnimationFrame(() => requestAnimationFrame(() => { d.classList.add("out"); setTimeout(() => d.remove(), 420); })); };
  const tick = () => { const k = artReady(L); bar.style.width = Math.max(6, k * 100).toFixed(0) + "%"; if (k >= 1 || Date.now() - t0 > 9000) done(); };
  const tm = setInterval(tick, 150); PIC.on = tick; tick();
}
{ const c0 = ACT.continue; ACT.continue = (...a) => { const sv = load(); if (!sv) return c0(...a); let L = []; try { L = nextArt(sv); } catch (e) { } return withArt(L, () => c0(...a), sv.run ? "Vos héros vous attendent…" : ""); }; }
{ const l0 = ACT.launch; ACT.launch = (...a) => { const E = UI.expe; let L = []; try { if (E && !S.run) L = runArt({ region: E.region, party: E.party }, S); } catch (e) { } return withArt(UI._artOk ? [] : L, () => l0(...a), "La compagnie se met en route…"); }; }
{ const n0 = ACT.ngStart; ACT.ngStart = (...a) => { let L = []; try { L = runArt({ region: REGIONS[0].id, party: NG.heroes.map(h => h.id) }, { heroes: NG.heroes }); } catch (e) { } return withArt(L, () => { UI._artOk = 1; try { return n0(...a); } finally { UI._artOk = 0; } }, "La compagnie se met en route…"); }; }

// entrée en combat : si une créature ou le lieu manque encore (réseau lent), un voile l'attend au lieu d'un champ de bataille vide
async function cbArtWait(L) {
  if (typeof document === "undefined") return; const W = L.filter(n => artHas(n) && !artImg(n)); let d = null;
  const tm = W.length ? setTimeout(() => { if (artReady(W) >= 1) return; d = document.createElement("div"); d.className = "loadveil"; d.innerHTML = `<div class="bootart"></div><div class="bootin"><div class="boottxt">Quelque chose approche…</div><div class="bootbar"><i style="animation:none"></i></div></div>`; document.body.appendChild(d); const bar = d.querySelector(".bootbar i"), it = setInterval(() => { if (!d.isConnected) return clearInterval(it); bar.style.width = Math.max(6, artReady(W) * 100).toFixed(0) + "%"; }, 150); }, 300) : 0;
  await artDecode(L, 9000); clearTimeout(tm); if (d) { d.classList.add("out"); setTimeout(() => d.remove(), 420); }
}
// nouvelle partie : les icônes de compétences des quatre héros tirés arrivent pendant qu'on les choisit
const ngWarm = () => { try { if (UI.screen === "newgame" && NG.heroes) for (const h of NG.heroes) artImg("sk_" + h.cls); } catch (e) { } };
for (const k of ["newgame", "ngNext", "ngRollAll", "ngPet"]) if (ACT[k]) { const f = ACT[k]; ACT[k] = function () { const r = f.apply(this, arguments); setTimeout(ngWarm, 60); return r; }; }
// les images du chapitre choisi arrivent pendant la préparation et la marche ; celles qui entrent dans l'horizon du joueur, au retour au Bastion
{ const l1 = ACT.launch; ACT.launch = (...a) => { const E = UI.expe, r = E && REGIONS.find(x => x.id === E.region); if (r) { artWarm(chapArt(r)); S.lastRegion = r.id; } return l1(...a); }; }
{ const m0 = SCREENS.bastion.mount; SCREENS.bastion.mount = function () { const r = m0 && m0.apply(this, arguments); clearTimeout(PIC.hz); PIC.hz = setTimeout(artHorizon, 3500); return r; }; }
{ const m0 = SCREENS.map.mount; SCREENS.map.mount = function () { const r = m0 && m0.apply(this, arguments), R = S.run && REGIONS.find(x => x.id === S.run.region); if (R) artWarm(chapArt(R)); return r; }; }
// Options : tout garder dans l'appareil (jouer hors ligne)
const artFiles = [...ART_SET].filter(n => uiAtlasIdx(n) == null && !itAtlasRect(n)), artCount = () => { let d = 0; for (const n of artFiles) if (PIC.img[n] && PIC.img[n].ok) d++; return d; }; // les icônes de planche ne sont pas des fichiers
function artAllHTML() { const n = artCount(), N = artFiles.length, done = n >= N * .995; return `<div class="row sp artall"><span class="small">${ico("scroll", "#e8c878", 18)} <b style="font-weight:600">Illustrations</b><br><span class="tiny dim">${done ? "Toutes dans cet appareil : le jeu marche hors ligne." : S.opts.artAll ? `Téléchargement : ${Math.round(n / N * 100)} %` : "Elles arrivent chapitre par chapitre. Pour jouer hors ligne, prenez-les toutes (environ 75 Mo)."}</span></span>${done || S.opts.artAll ? "" : `<button class="btn sm" data-a="artAll">Tout télécharger</button>`}</div>`; }
ACT.artAll = () => { S.opts.artAll = 1; save(); PIC.fast = 1; artHorizon(); const f = () => { const e = document.querySelector(".artall"); if (!e) return; e.outerHTML = artAllHTML(); if (artCount() < artFiles.length * .995) setTimeout(f, 700); }; f(); };
