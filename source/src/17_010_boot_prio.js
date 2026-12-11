// ===== Démarrage plus rapide (7 déc.) =====
// Avant : l'écran de chargement attendait les ~1 100 illustrations (≈ 33 Mo au premier lancement, tout décodé au démarrage).
// Maintenant : il n'attend que l'essentiel (interface, Bastion, écran-titre, carte), le reste continue en tâche de fond
// (les sprites manquants sont repeints dès que leur image arrive : artChanged).
const BOOT_PRIO = /^(ui_|uk_|cb_|st_|wm_|map_|bg_boot|bg_bastion|bg_table|bld_)/;
function artPreload() {
  if (typeof Image === "undefined") return;
  PIC.total = ART_SET.size; if (!PIC.total) return bootDone();
  const all = [...ART_SET], prio = all.filter(n => BOOT_PRIO.test(n)), rest = all.filter(n => !BOOT_PRIO.test(n));
  PIC.prio = new Set(prio);
  rest.sort((a, b) => /^(tr|wpn|map)_/.test(b) - /^(tr|wpn|map)_/.test(a));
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
