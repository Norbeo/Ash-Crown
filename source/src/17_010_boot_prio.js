// ===== Démarrage =====
// 28 déc. (v0.320) : l'écran-titre s'ouvre dès que la page et son décor sont là (avant : il attendait 4 Mo d'images, 20 s sur un réseau moyen).
// Les images du Bastion arrivent pendant que le joueur est sur le titre ; s'il est plus rapide qu'elles, un court voile les attend (37_840 : withArt).
// Ordre : titre → écran que « Continuer » va ouvrir → images des prochaines minutes → le reste, en tâche de fond.
function bootSave() { try { const r = localStorage.getItem(SAVE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
const bootWide = () => innerWidth > innerHeight * .9;
function hubArt(sv) { // le Bastion : décor, bâtiments à leur niveau actuel, icônes, cadres
  const s0 = S, L = new Set(["ui_atlas", bootWide() ? "bg_bastion" : "bg_bastion_port", "uk_btn_red", "uk_btn_dark", "uk_name", "uk_slot", "uk_frame"]);
  try { S = sv || s0; for (const k of Object.keys(BUILDINGS)) L.add(bldArtName(k, S && S.bld && S.bld[k] || 1)); L.add(bldArtName("porte", 1)); } catch (e) { } finally { S = s0; }
  return [...L].filter(artHas);
}
function runArt(run, sv) { // la carte d'expédition et le premier combat : décor, jetons, héros du groupe
  const L = new Set(["ui_atlas", "bg_" + run.region, "ui_pawn"]); for (const n of ART_SET) if (n.startsWith("map_")) L.add(n);
  const H = sv && sv.heroes || []; for (const id of run.party || []) { const h = H.find(x => x.id === id); if (h) try { L.add(heroArtName(heroLook(h))); } catch (e) { } }
  return [...L].filter(artHas);
}
const nextArt = sv => sv && sv.run ? runArt(sv.run, sv) : hubArt(sv);
function bootSoon(sv) { // ordre du préchargement en tâche de fond : ce que le joueur verra dans les prochaines minutes
  const pr = sv && sv.prog || {}, i = Math.max(0, REGIONS.findIndex(r => !(pr[r.id] && pr[r.id].clears))), near = new Set();
  for (const r of REGIONS.slice(i, i + 2)) { near.add("bg_" + r.id); near.add("bg_" + r.id + "_b"); if (r === REGIONS[i]) near.add("bg_" + r.id + "_boss"); for (const m of [].concat(r.pool || [], r.elite || [], r.boss || [])) { near.add("mon_" + m); if (MONSTERS[m] && MONSTERS[m].art) near.add("mon_" + MONSTERS[m].art); } }
  const mine = new Set((sv && sv.heroes || []).map(h => h.cls)), pets = new Set(sv && sv.pets && sv.pets.owned || []);
  return n => near.has(n) ? 0 : n === "fx_atlas" ? .5 : n === "fx_atlas2" ? .6 : n === "bg_camp" ? .7 : /^bg_bastion/.test(n) ? 1 : /^hero_.*_t1$/.test(n) ? (sv ? 3 : 0) : /^hero_/.test(n) ? (mine.has(Object.keys(CLASSES).find(c => n.startsWith("hero_" + c + "_"))) ? 1 : 6) : /^(por|host|npc|in)_/.test(n) ? 1 : /^pet_/.test(n) ? (sv ? pets.has(n.slice(4)) ? 1 : 6 : 2) : /^(tr|wpn|it_|sk_)/.test(n) ? 2 : /^ev_(pro|act|fin)\d/.test(n) ? (sv || !/pro/.test(n) ? 9 : -1) : /^ev_/.test(n) ? 3 : 5;
}
// 31 déc. (v0.350) : on ne télécharge d'avance que ce que le joueur peut voir bientôt. Avant, chaque téléphone recevait les 72 Mo d'illustrations des vingt chapitres,
// même au premier soir. Le reste arrive à la demande (artImg), chapitre par chapitre, puis reste dans l'appareil. Options › Illustrations : tout garder pour jouer hors ligne.
// la halte se peint selon le lieu : même feu, même place, autre décor (planches F5 à F8) ; sans la peinture du lieu, la clairière
const CAMP_BG = { catacombes: "voute", mines: "voute", trone: "voute", monastere: "voute", cathedrale: "voute", cimes: "plaine", sel: "plaine", mer_cendres: "plaine", marais: "eau", cite: "eau", racines: "envers", jardin_os: "envers", echo: "envers", faille: "envers", coeur: "envers", abime: "envers" };
const campBg = reg => { const n = "bg_camp_" + CAMP_BG[reg]; return artHas(n) ? n : artHas("bg_camp") ? "bg_camp" : "ev_camp"; };
function chapArt(r) { // tout ce qu'on croise dans un chapitre
  const L = new Set(["bg_" + r.id, "bg_" + r.id + "_b", "bg_" + r.id + "_boss", campBg(r.id)]); for (const m of [].concat(r.pool || [], r.elite || [], r.boss || [], r.boss2 || [])) if (MONSTERS[m]) L.add("mon_" + (MONSTERS[m].art || m));
  return [...L].filter(artHas);
}
function artFar(sv) { // rend « cette image peut attendre »
  const pr = sv && sv.prog || {}, i = Math.max(0, REGIONS.findIndex(r => !(pr[r.id] && pr[r.id].clears))), near = new Set(), ids = REGIONS.map(r => r.id);
  for (const r of REGIONS.slice(i, i + 2)) for (const n of chapArt(r)) near.add(n); const cur = sv && REGIONS.find(r => r.id === (sv.run && sv.run.region || sv.lastRegion)); if (cur) for (const n of chapArt(cur)) near.add(n);
  const H = sv && sv.heroes || [], mine = new Set(H.map(h => h.cls)), top = Math.max(1, ...H.map(h => h.lvl || 1)), pets = new Set(sv && sv.pets && sv.pets.owned || []), bl = new Set(), s0 = S;
  try { S = sv || s0; for (const k of [...Object.keys(BUILDINGS), "porte"]) for (const d of [0, 1]) bl.add(bldArtName(k, (sv && sv.bld && sv.bld[k] || 1) + d)); } catch (e) { } finally { S = s0; }
  const cls = n => Object.keys(CLASSES).find(c => n.startsWith("hero_" + c + "_") || n === "sk_" + c), place = n => { const m = /^(?:bg|th)_(.+?)(?:_b|_boss)?$/.exec(n); return m && ids.includes(m[1]); };
  return n => near.has(n) ? 0 : /^mon_/.test(n) || place(n) || /^in_fete|^bg_camp_/.test(n) ? 1 : /^host_/.test(n) && n !== "host_marchand" && Object.values(VISITORS).some(v => "host_" + v.host === n) ? 1 /* le visiteur du jour est demandé au Bastion */ : n === "bg_adieux" ? !(sv && sv.opts && (sv.opts.hardcore || (sv.graves || []).length)) : /^(hero|sk)_/.test(n) ? !mine.has(cls(n)) && !/_t[123]$/.test(n) : /^pet_/.test(n) ? !pets.has(n.slice(4).replace(/_evo$/, "")) : /^psk_/.test(n) ? !pets.size : /^bld_/.test(n) ? bl.size && !bl.has(n) : /^dec_/.test(n) ? !(sv && sv.comp && [].concat(sv.comp.dec || []).includes(n.slice(4))) : /^ev_(pro|act|fin)\d/.test(n) ? !!sv || !/pro/.test(n) : n === "it_rare" ? top < 18 : 0;
}
// met en file ce qui vient d'entrer dans l'horizon du joueur (retour au Bastion, choix d'une destination)
function artWarm(L) { if (typeof Image === "undefined") return; let k = 0; for (const n of L) if (artHas(n) && !PIC.img[n]) { PIC.img[n] = { ok: 0 }; PIC.queue.push(n); k++; } if (k) artPump(); return k; }
function artHorizon() { if (typeof Image === "undefined" || !S) return 0; const far = artFar(S), all = S.opts && S.opts.artAll, soon = bootSoon(S); return artWarm([...ART_SET].filter(n => all || !far(n)).sort((a, b) => soon(a) - soon(b))); }
function artPreload() {
  if (typeof Image === "undefined") return;
  PIC.total = ART_SET.size; if (!PIC.total) return bootDone();
  const sv = bootSave(); let first = [], soon = () => 1; try { first = nextArt(sv); if (sv && sv.run) first = first.concat(hubArt(sv)); soon = bootSoon(sv); } catch (e) { }
  const T = bootWide() ? "bg_boot_l" : "bg_boot", F = new Set([T, ...(sv ? [] : ["ev_pro1", "ev_pro2", "ev_pro3"]), ...first].filter(artHas)) /* partie neuve : le prologue passe avant le Bastion, qui arrive pendant qu'on le lit */, far = (() => { try { return sv && sv.opts && sv.opts.artAll ? () => 0 : artFar(sv); } catch (e) { return () => 0; } })(), rest = [...ART_SET].filter(n => !F.has(n) && !far(n));
  rest.sort((a, b) => soon(a) - soon(b)); PIC.prio = F;
  for (const n of [...F, ...rest]) if (!PIC.img[n]) { PIC.img[n] = { ok: 0 }; PIC.queue.push(n); }
  artPump();
  // l'écran-titre n'attend que son décor et son écriture
  const fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("900 40px Cinzel"), document.fonts.load("500 16px \"Crimson Pro\"")]).catch(() => { }) : 0;
  const art = new Promise(r => { const im = new Image(); im.onload = im.onerror = r; im.src = artUrl(T); });
  Promise.race([Promise.all([fonts, art]), new Promise(r => setTimeout(r, 3500))]).then(() => { bootProgress(.999); setTimeout(bootDone, 120); if (document.fonts && document.fonts.load) document.fonts.load("900 24px \"Grenze Gotisch\"").catch(() => { }); }); // le gothique des grands coups, prêt avant le premier combat
}
// combien d'une liste d'images est prêt (0 à 1)
function artReady(L) { if (!L.length) return 1; let d = 0; for (const n of L) { const e = PIC.img[n]; if (e && (e.ok || e.fail)) d++; } return d / L.length; }
