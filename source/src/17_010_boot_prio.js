// ===== Démarrage plus rapide (7 déc.) =====
// Avant : l'écran de chargement attendait les ~1 100 illustrations (≈ 33 Mo au premier lancement, tout décodé au démarrage).
// Maintenant : il n'attend que l'essentiel (interface, Bastion, écran-titre, carte), le reste continue en tâche de fond
// (les sprites manquants sont repeints dès que leur image arrive : artChanged).
// 25 déc. : on n'attend plus que les bâtiments à leur niveau actuel (≈ 2,5 Mo au lieu de 6,5 à la toute première ouverture),
// puis viennent d'abord les images du début de partie : héros de départ, compagnons, chapitre en cours.
const BOOT_PRIO = /^(ui_|uk_|cb_|st_|wm_|map_|bg_boot|bg_bastion|bld_)/;
function bootSave() { try { const r = localStorage.getItem(SAVE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
function bootNeeded(sv) {
  const wide = innerWidth > innerHeight * .9, bld = sv && sv.bld || {}, now = new Set(["bld_porte"]);
  for (const k of Object.keys(BUILDINGS)) now.add(bldArtName(k, bld[k] || 1));
  const skip = new Set(wide ? ["bg_bastion_port", "bg_boot"] : ["bg_boot_l", "bg_bastion", "bg_bastion2"]);
  return n => BOOT_PRIO.test(n) && !(n.startsWith("bld_") && !now.has(n) && !(sv && /^bld_porte/.test(n))) && !skip.has(n);
}
function bootSoon(sv) { // ordre du préchargement en tâche de fond : ce que le joueur verra dans les prochaines minutes
  const pr = sv && sv.prog || {}, i = Math.max(0, REGIONS.findIndex(r => !(pr[r.id] && pr[r.id].clears))), near = new Set();
  for (const r of REGIONS.slice(i, i + 2)) { near.add("bg_" + r.id); for (const m of [].concat(r.pool || [], r.elite || [], r.boss || [])) { near.add("mon_" + m); if (MONSTERS[m] && MONSTERS[m].art) near.add("mon_" + MONSTERS[m].art); } }
  const mine = new Set((sv && sv.heroes || []).map(h => h.cls)), pets = new Set(sv && sv.pets && sv.pets.owned || []);
  return n => near.has(n) ? 0 : /^bg_bastion/.test(n) ? 1 : /^hero_.*_t1$/.test(n) ? (sv ? 3 : 0) : /^hero_/.test(n) ? (mine.has(Object.keys(CLASSES).find(c => n.startsWith("hero_" + c + "_"))) ? 1 : 6) : /^por_/.test(n) ? 1 : /^pet_/.test(n) ? (sv ? pets.has(n.slice(4)) ? 1 : 6 : 2) : /^(tr|wpn|it_|sk_)/.test(n) ? 2 : /^ev_/.test(n) ? 3 : 5;
}
function artPreload() {
  if (typeof Image === "undefined") return;
  PIC.total = ART_SET.size; if (!PIC.total) return bootDone();
  let need = n => BOOT_PRIO.test(n), soon = () => 1; try { const sv = bootSave(); need = bootNeeded(sv); soon = bootSoon(sv); } catch (e) { }
  const all = [...ART_SET], prio = all.filter(need), rest = all.filter(n => !need(n));
  PIC.prio = new Set(prio);
  rest.sort((a, b) => soon(a) - soon(b));
  for (const n of prio.concat(rest)) if (!PIC.img[n]) { PIC.img[n] = { ok: 0 }; PIC.queue.push(n); }
  artPump(); artProgress();
  setTimeout(bootDone, 15000); // issue de secours si le réseau traîne
}
function bootPrioDone() {
  if (!PIC.prio || !PIC.prio.size) return 1;
  let d = 0; for (const n of PIC.prio) { const e = PIC.img[n]; if (e && (e.ok || e.fail || (e.started && (e.im || e.cut || uiAtlasIdx(n) != null && PIC.img.ui_atlas && PIC.img.ui_atlas.ok)))) d++; }
  return d / PIC.prio.size;
}
{ const ap0 = artProgress; artProgress = function () {
  const b = typeof document !== "undefined" && document.getElementById("boot");
  if (b && !b.classList.contains("out") && PIC.prio) { const k = bootPrioDone(); bootProgress(Math.min(.999, k)); if (k >= 1) bootDone(); return; }
  return ap0.apply(this, arguments);
}; }
