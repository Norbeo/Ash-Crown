/* ═══════════════════════ Illustrations peintes (générées avec Canva) ═══════════════════════
   Les images (assets/*.webp) remplacent le dessin procédural dès qu'elles sont chargées.
   Tant qu'une image manque (hors ligne, chargement en cours, node), le dessin procédural sert de repli. */
const PIC = { v: 0, img: {}, queue: [], hot: [], busy: 0, done: 0, total: 0, timer: 0 };
// liste des illustrations livrées (complétée par le build : window.ART_LIST)
const ART_SET = new Set(typeof window !== "undefined" && window.ART_LIST ? window.ART_LIST : []);
// images tournées vers la gauche à retourner (héros : face à droite ; monstres : face à droite avant le miroir du combat)
const ART_FLIP = new Set(typeof window !== "undefined" && window.ART_FLIP ? window.ART_FLIP : []);
// part de l'image au-dessus de la tête (bâton, arme levée) : tous les héros ont la même taille de corps
const ART_CX = typeof window !== "undefined" && window.ART_CX ? window.ART_CX : {};
const ART_META = typeof window !== "undefined" && window.ART_META ? window.ART_META : {};
function artHas(n) { return ART_SET.has(n); }
// adresse d'une illustration, toujours avec son empreinte : la même adresse partout, sinon le téléphone télécharge l'image deux fois
function artUrl(n) { const v = typeof window !== "undefined" && window.ART_V && window.ART_V[n]; return "assets/" + n + ".webp" + (v ? "?v=" + v : ""); }
function artImg(n) {
  if (!ART_SET.has(n) || typeof Image === "undefined") return null;
  let e = PIC.img[n];
  if (!e) { e = PIC.img[n] = { ok: 0, want: 1 }; PIC.hot.push(n); artPump(); }
  else if (!e.ok && !e.want) { e.want = 1; if (!e.started) { const i = PIC.queue.indexOf(n); if (i >= 0) PIC.queue.splice(i, 1); PIC.hot.push(n); artPump(); } } // 24 déc. : l'image dont l'écran a besoin passe devant le préchargement
  if (e.fail) { if (Date.now() - e.fail > 20000 && navigator.onLine !== false) { e.fail = 0; e.started = 0; e.want = 1; PIC.hot.push(n); artPump(); } return artSub(n); }
  return e.ok ? e.im : null;
}
// image introuvable (hors ligne, chapitre jamais visité) : une créature ou un décor voisin déjà dans l'appareil, plutôt qu'un vide ; on réessaie au retour du réseau
function artSub(n) {
  const k = n.startsWith("mon_") ? "mon_" : /^bg_/.test(n) && REGIONS.some(r => n.startsWith("bg_" + r.id)) ? "bg_" : null; if (!k) return null;
  const L = Object.keys(PIC.img).filter(m => PIC.img[m].ok && m.startsWith(k) && (k === "mon_" ? !(MONSTERS[m.slice(4)] || { boss: 1 }).boss : REGIONS.some(r => m === "bg_" + r.id))).sort(); return L.length ? PIC.img[L[hashStr(n) % L.length]].im : null;
}
// icônes regroupées dans la planche ui_atlas : découpées à la demande une fois la planche chargée
const UIA = typeof window !== "undefined" && window.UI_ATLAS ? window.UI_ATLAS : null;
const uiAtlasIdx = n => { const a = UIA && n.startsWith("ui_") && UIA.n[n.slice(3)]; return a ? a[0] : undefined; };
// planche d'une icône : ui_atlas (premiers écrans, attendue au démarrage) ou ui_more (tout le reste)
const uiFile = n => UIA.n[n][1] ? "ui_more" : "ui_atlas";
function uiCell(name) { const i = UIA.n[name][0], f = uiFile(name), [c, r] = UIA.f[f]; return { f, c, r, x: i % c, y: Math.floor(i / c) }; }
function atlasCut(n, e) {
  const K = uiCell(n.slice(3)), A = PIC.img[K.f]; if (!A || !A.ok) return false; const S = UIA.s;
  const c = document.createElement("canvas"); c.width = c.height = S; c.getContext("2d").drawImage(A.im, K.x * S, K.y * S, S, S, 0, 0, S, S);
  e.im = c; e.ok = 1; return true;
}
// icônes d'objets (wpn_*, tr_*) regroupées dans la planche it_atlas : rectangles de tailles variables
const ITA = typeof window !== "undefined" && window.IT_ATLAS ? window.IT_ATLAS : null;
const itAtlasRect = n => ITA && ITA.n[n];
const itAtlasFile = n => (ITA && ITA.f && ITA.f[n]) || "it_atlas";
function itAtlasCut(n, e) {
  const A = PIC.img[itAtlasFile(n)]; if (!A || !A.ok) return false; const [x, y, w, h] = ITA.n[n];
  const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(A.bm || A.im, x, y, w, h, 0, 0, w, h);
  e.im = c; e.ok = 1; return true;
}
// deux files : PIC.hot = ce que l'écran attend, dans l'ordre où il l'a demandé (le haut de la page d'abord) ; PIC.queue = le fond
function artPump() {
  while (PIC.hot.length || PIC.queue.length) {
    const Q = PIC.hot.length ? PIC.hot : PIC.queue, n = Q[0], e = PIC.img[n] || (PIC.img[n] = { ok: 0 }), now = Q === PIC.hot || e.want || (PIC.prio && PIC.prio.has(n)) || n === "ui_atlas";
    // 28 déc. : le préchargement ne prend plus toute la connexion (2 images à la fois, 6 si le réseau est rapide) : ce que l'écran attend passe toujours
    if (now ? PIC.busy >= 8 : PIC.busy >= (PIC.fast ? 6 : 2)) break;
    if (!now && PIC.prio && typeof document !== "undefined" && document.readyState !== "complete") { if (!PIC.onl) { PIC.onl = 1; addEventListener("load", () => setTimeout(artPump, 0), { once: true }); } break; } // le fond attend que la page soit chargée (sinon le navigateur affiche « chargement » pendant toute la file)
    Q.shift();
    if (e.started) continue;
    if (uiAtlasIdx(n) != null) { // icône de la planche
      if (!now) { const uf = uiFile(n.slice(3)), A = PIC.img[uf] || (PIC.img[uf] = { ok: 0 }); delete PIC.img[n]; if (!A.started && !PIC.queue.includes(uf)) PIC.queue.unshift(uf); continue; } // en tâche de fond : on charge la planche, on découpera à la demande (31 déc. : 180 petits canevas de moins)
      if (atlasCut(n, e)) { e.started = 1; PIC.done++; artProgress(); continue; }
      const uf = uiFile(n.slice(3)), A = PIC.img[uf] || (PIC.img[uf] = { ok: 0 }); (A.wait = A.wait || []).push(n); if (!A.started) Q.unshift(uf); e.started = 1; continue; }
    if (itAtlasRect(n)) { // icône d'objet de la planche
      if (!now) { const af = itAtlasFile(n), A = PIC.img[af] || (PIC.img[af] = { ok: 0 }); delete PIC.img[n]; if (!A.started && !PIC.queue.includes(af)) PIC.queue.unshift(af); continue; }
      if (itAtlasCut(n, e)) { e.started = 1; PIC.done++; artProgress(); continue; }
      const af = itAtlasFile(n), A = PIC.img[af] || (PIC.img[af] = { ok: 0 }); (A.wait = A.wait || []).push(n); if (!A.started) Q.unshift(af); e.started = 1; continue; }
    e.started = 1; PIC.busy++; const t0 = Date.now();
    const im = new Image(); im.decoding = "async"; im.fetchPriority = now ? "high" : "low"; if (typeof window !== "undefined" && window.CC_PD) im.crossOrigin = "anonymous";
    im.onload = () => { e.im = im; e.ok = 1; PIC.busy--; PIC.done++; PIC.ms = (PIC.ms == null ? 600 : PIC.ms) * .8 + (Date.now() - t0) * .2; PIC.fast = PIC.ms < 260; if ((n === "ui_atlas" || n === "ui_more") && e.wait) { for (const w of e.wait.splice(0)) { atlasCut(w, PIC.img[w]); PIC.done++; } } if ((n.startsWith("it_") || n.startsWith("hx_") || n.startsWith("mx_") || n.startsWith("px_")) && e.wait) { for (const w of e.wait.splice(0)) { itAtlasCut(w, PIC.img[w]); PIC.done++; if (PIC.img[w].want) e.want = 1; } } artProgress(); if (e.want || /atlas$/.test(n)) artChanged(); artPump(); }; // préchargée sans être affichée : rien à repeindre
    im.onerror = () => { e.fail = Date.now(); PIC.busy--; PIC.done++; artProgress(); artPump(); };
    im.src = artUrl(n);
  }
}
// précharge tout en tâche de fond (après les images demandées par l'écran courant)
// 28 déc. : plus de barre « Illustrations » en bas de l'écran (le joueur n'a rien à en faire) ; les voiles de chargement écoutent PIC.on
function artProgress() { if (PIC.on) PIC.on(); }
function bootProgress(k) { const b = document.getElementById("boot"); if (!b || b.classList.contains("out")) return; const i = b.querySelector(".bootbar i"); if (i) { i.style.animation = "none"; i.style.width = (k * 100).toFixed(1) + "%"; } }
function bootDone() { const b = document.getElementById("boot"); if (!b || b.classList.contains("out")) return; b.classList.add("out"); setTimeout(() => b.remove(), 1000); }
if (typeof document !== "undefined") setTimeout(bootDone, 12000);
const ART_REPAINT = [];
// une image vient d'arriver : on vide les caches de sprites et on repeint les vignettes encore à l'écran
// iOS (Safari) limite la mémoire totale des canevas et ne libère les anciens que tard : au-delà, les nouveaux restent vides.
// On rend donc immédiatement la mémoire des canevas hors écran qu'on jette (largeur/hauteur à 0).
function cvFree(c) { try { if (c && c.getContext && !c.isConnected && c.width) { c.width = 0; c.height = 0; } } catch (e) { } }
function dropCache(o) { for (const k in o) { const v = o[k]; if (v && v.getContext) cvFree(v); else if (v && typeof v === "object") for (const x of Object.values(v)) cvFree(x); delete o[k]; } }
function artChanged() {
  PIC.v++;
  if (PIC.timer) return;
  PIC.timer = setTimeout(() => {
    PIC.timer = 0;
    dropCache(BG_CACHE);
    if (typeof PORT_CACHE !== "undefined") dropCache(PORT_CACHE);
    if (typeof WALK_CACHE !== "undefined") dropCache(WALK_CACHE);
    if (typeof CB !== "undefined") { for (const id in CB.vis) if (CB.vis[id]) { dropCache(CB.vis[id].cache || {}); CB.vis[id].cache = {}; } CB.petCache = null; }
    if (typeof ICON_CACHE !== "undefined") for (const k in ICON_CACHE) delete ICON_CACHE[k];
    if (typeof ITEM_WAIT !== "undefined" && ITEM_WAIT.size && typeof document !== "undefined") document.querySelectorAll("span.itw[data-iw]").forEach(sp => {
      const it = ITEM_WAIT.get(sp.dataset.iw); const u = it && itemArt(it); if (u) { sp.outerHTML = `<img class="itimg" src="${u}" alt="">`; ITEM_WAIT.delete(sp.dataset.iw); } });
    for (let i = ART_REPAINT.length - 1; i >= 0; i--) {
      const [root, fn] = ART_REPAINT[i];
      if (!root.isConnected) { ART_REPAINT.splice(i, 1); continue; }
      root.querySelectorAll("canvas[data-cv]").forEach(c => { if (c._io) return; try { c.getContext("2d").clearRect(0, 0, c.width, c.height); typeof fillOne === "function" ? fillOne(c, fn) : fn(c, c.dataset.cv); } catch (e) { console.error(e); } });
    }
  }, 120);
}
// hauteur (unités de dessin à l'échelle 1) et largeur max des illustrations de monstres
const MON_H = { rat: 90, charognard: 125, loup: 120, araignee: 105, alpha: 165, follet: 105, sangsue: 135, crapaud: 125, oeil: 150, diablotin: 150, gargouille: 165, horreur: 230, golem: 255, hydre: 300, mere_ronces: 340, mere_noyes: 330, ogre: 275, boucher: 245, bourreau: 250, chevalier_os: 240, prieur: 240, chevalier_dechu: 230, docteur: 320, liche: 340, abbe: 340, reine_sabbat: 335, roi: 350, sans_nom: 360, necrophage: 175, pendu: 210, spectre: 215 };
// petites créatures du bestiaire étoffé : ramenées à leur taille (oiseaux, insectes, rongeurs)
Object.assign(MON_H, { grand_duc: 125, chat_noir: 110, rat_os: 95, moustique: 130, mouches: 135, salamandre: 120, vautour_calcine: 150, aigle_givre: 150, goeland_suie: 125, chauve_clocher: 120, phalene_bleme: 130, scarabee_fouisseur: 120, crabe_braise: 115, parasite_rouge: 110, scorpion_sel: 135, chien_guerre: 150 });
const PET_H = { chauve_souris: 95, feu_follet: 85, corbeau: 95, chouette: 100, vipere: 90, araignee: 80, salamandre: 70, crapaud: 80, chat_noir: 85, renard: 85, griffon: 120, drake: 120, gargouille: 95, ours: 105, sanglier: 100, cerf: 125, loup: 110, molosse: 105 };
// sprite à partir d'une illustration : même convention que les sprites procéduraux (pieds en ax, ay)
// pose : lean (penché, + = vers l'avant), hx/hy (décalage), atk (fente), hurt, agony, glow
// teinte d'une variante (gardien sanglant, familier légendaire…) : elle monte du sol et s'estompe vers la tête, comme une robe trempée ; le visage et les couleurs d'origine restent lisibles
function hueWash(x, W, H, hue) {
  const [r, g, b] = hexRgb(hue), c = (k, w, a) => `rgba(${Math.round(r * k + w * (1 - k))},${Math.round(g * k + w * (1 - k))},${Math.round(b * k + w * (1 - k))},${a})`, y0 = H * .3, y1 = H * .93;
  x.globalCompositeOperation = "color"; x.fillStyle = lgrad(x, 0, y0, 0, y1, [[0, c(.6, 90, .1)], [.42, c(.7, 80, .4)], [.75, c(.78, 70, .74)], [1, c(.85, 60, .9)]]); x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = "multiply"; x.fillStyle = lgrad(x, 0, y0, 0, y1, [[0, c(.5, 255, .04)], [.45, c(.55, 220, .4)], [1, c(.7, 150, .9)]]); x.fillRect(0, 0, W, H);
}
function imgSprite(im, o) {
  const sc = o.sc || 1, fh = (o.h || 210) * sc, maxW = (o.maxW || 260) * sc;
  let s = fh / (im.height * (1 - (o.top || 0))); if (im.width * s > maxW) s = maxW / im.width;
  const iw = im.width * s, ih = im.height * s, pad = Math.ceil(Math.max(iw, ih) * .35 + 30 * sc);
  const W = Math.ceil(iw + pad * 2), H = Math.ceil(ih + pad + 24 * sc), cv = mkCanvas(W, H), x = cv.getContext("2d"); x.imageSmoothingQuality = "high";
  const ax = W / 2, ay = H - 22 * sc, p = o.pose || {};
  let rot = (p.lean || 0) * .32, dx = (p.hx || 0) * sc, dy = (p.hy || 0) * sc, sy = 1, sx = 1;
  if (p.atk) { rot += .1; dx += 12 * sc; }
  if (p.agony) { rot = .22; dy = 10 * sc; sy = .82; }
  if (p.cast) { dy -= 4 * sc; sx = 1.02; }
  x.save(); x.translate(ax + dx, ay + dy); x.rotate(rot); x.scale(sx * (o.flip ? -1 : 1), sy);
  x.drawImage(im, -iw * (o.cx || .5), -ih, iw, ih); // o.cx : centre du corps (art/cx.json), pas celui de l'image (bras ou arme tendus)
  x.restore();
  if (o.hue) { const cp = document.createElement("canvas"); cp.width = W; cp.height = H; cp.getContext("2d").drawImage(x.canvas, 0, 0); x.save(); hueWash(x, W, H, o.hue); x.globalCompositeOperation = "destination-in"; x.drawImage(cp, 0, 0); x.restore(); } // tenue : recoloration qui garde les ombres
  if (o.tint) { x.save(); x.globalCompositeOperation = "source-atop"; x.fillStyle = o.tint; x.fillRect(0, 0, W, H); x.restore(); }
  cv.ax = ax; cv.ay = ay; cv.sc = sc; cv.art = 1;
  if (o.nm) cv.rig = { nm: o.nm, key: o.key || o.hue || "", im, iw, ih, cx: o.flip ? 1 - (o.cx || .5) : o.cx || .5, flip: o.flip, hue: o.hue }; // poses de combat (35_020_pose_ui.js)
  return cv;
}
// illustration d'un héros : sa voie d'évolution si elle est peinte, sinon son palier d'armure
// l'illustration de la voie n'apparaît qu'avec une armure de palier VI (ascendante) ; avant, palier d'armure
function evoTopTier(cls, evo) { for (let t = 10; t >= 7; t--) if (artHas("hero_" + cls + "_" + evo + "_t" + t)) return t; return 6; } // palier le plus haut déjà peint pour une voie
function heroArtName(L) { if (L.evo && (L.tier || 1) >= 6) { for (let t = Math.min(10, L.tier); t >= 7; t--) { const n = "hero_" + L.cls + "_" + L.evo + "_t" + t; if (artHas(n)) return n; } if (artHas("hero_" + L.cls + "_" + L.evo)) return "hero_" + L.cls + "_" + L.evo; } const n = "hero_" + L.cls + "_t" + clamp(L.tier || 1, 1, 5); return artHas(n) ? n : "hero_" + L.cls + "_t3"; }
function heroArt(L) { return artImg(heroArtName(L)) || (L.evo && L.tier >= 6 ? artImg("hero_" + L.cls + "_t" + clamp(L.tier || 1, 1, 5)) : null); }
function heroShownName(L) { const n = heroArtName(L); return artImg(n) ? n : "hero_" + L.cls + "_t" + clamp(L.tier || 1, 1, 5); }
// 7 déc. : ART_META = haut de la tête mesuré au centre du corps → toutes les têtes au même niveau ; plafond pour qu'une arme levée ne dépasse pas trop (image entière ≤ 182 / (1 − 0,25) ≈ 243)
const HERO_TOP_MAX = .25;
// charge et décode hors du fil principal les images dont on va avoir besoin tout de suite ; n'attend jamais plus de ms
function artDecode(names, ms = 700) {
  if (typeof Image === "undefined") return Promise.resolve(); const t0 = Date.now();
  const one = n => new Promise(ok => { if (!ART_SET.has(n)) return ok(); const go = () => { const im = artImg(n); if (im) im.decode ? im.decode().then(ok, ok) : ok(); else if (Date.now() - t0 > ms || (PIC.img[n] && PIC.img[n].fail)) ok(); else setTimeout(go, 40); }; go(); });
  return Promise.race([Promise.all([...new Set(names)].map(one)), new Promise(ok => setTimeout(ok, ms))]);
}
function heroImgSprite(L, pose, sc, o = {}) {
  let im = heroArt(L); if (!im) return null;
  // 6 déc. : nom de l'image réellement affichée (repli sur le palier V tant que l'armure de voie n'est pas chargée) → bonne hauteur de tête et bon centrage
  const nm = heroShownName(L);
  if (L.outfit && typeof chromaArt === "function") im = chromaArt(im, nm, L.outfit);
  const hurt = pose.lean < -.25 && pose.hx < 0, agony = pose.hy > 15;
  return imgSprite(im, { sc, nm, key: (L.outfit || "") + (L.tint || ""), cx: ART_CX[nm], h: 182, maxW: 165, top: Math.min(HERO_TOP_MAX, ART_META[nm] || ART_META["hero_" + L.cls + "_t3"] || 0), flip: ART_FLIP.has(nm),
    pose: Object.assign({}, pose, { agony, cast: pose.free || pose.aBs > 1.5 }), tint: o.tint || (agony ? "rgba(70,8,8,.38)" : hurt ? "rgba(160,20,20,.16)" : null), hue: L.tint || null });
}
function petImgSprite(id0, o, sc) {
  const P = PETS[id0], id = (P && P.artOf) || id0; // familier légendaire : illustration de son modèle, recolorée
  const n = "pet_" + id + (o.evo ? "_evo" : ""), im = artImg(n) || artImg("pet_" + id); if (!im) return null;
  return imgSprite(im, { sc, nm: artImg(n) ? n : "pet_" + id, cx: ART_CX[artHas(n) ? n : "pet_" + id], h: (PET_H[id] || 100) * (o.evo ? 1.25 : 1) * (P && P.legend ? 1.15 : 1), maxW: o.evo ? 150 : 120, flip: ART_FLIP.has(n), pose: { atk: o.atk }, hue: (P && P.hue) || null });
}
// fond de région peint : recadré en 16/9 (la ligne de sol reste dans le tiers bas)
function regionArt(id, w, h) {
  const im = artImg("bg_" + id); if (!im) return null;
  const cv = mkCanvas(w, h), x = cv.getContext("2d"); x.imageSmoothingQuality = "high";
  const s = Math.max(w / im.width, h / im.height); x.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s);
  // léger voile sombre pour que l'interface reste lisible
  x.fillStyle = lgrad(x, 0, 0, 0, h, [[0, "rgba(5,4,8,.25)"], [.6, "rgba(5,4,8,0)"], [1, "rgba(5,4,8,.35)"]]); x.fillRect(0, 0, w, h);
  return cv;
}
// antre du gardien : chaque gardien se bat chez lui, même rencontré dans un autre chapitre ou dans l'Abîme (assets/bg_<région>_boss.webp) ;
// un gardien sans domicile (errant, caché) prend l'antre de la région, sinon le décor du chapitre
function lairHome(reg, k) {
  const b = k && MONSTERS[k] && MONSTERS[k].boss ? bossBase(k) : null, r = b && REGIONS.find(r => [].concat(r.boss || [], r.boss2 || []).includes(b));
  return r && artHas("bg_" + r.id + "_boss") ? r.id : artHas("bg_" + reg + "_boss") ? reg : null;
}
// duels, arène des échos et épreuves de classe : une vraie arène de sable, si elle est peinte (assets/bg_arene.webp)
const arenaOf = run => run && (run.duel || run.arena || run.trial) && artHas("bg_arene") ? "arene" : null;
function lairOf(reg, node, k) { const A = arenaOf(S && S.run); if (A) return A; const h = node && node.type === "boss" ? lairHome(reg, k) : null; return h ? h + "_boss" : altOf(reg, node); }
// second lieu d'un chapitre (assets/bg_<région>_b.webp, s'il est peint) : toutes les élites et une salle sur deux ; la même salle garde toujours le même lieu
// l'Abîme rejoue le royaume : chaque salle emprunte le lieu d'un chapitre déjà traversé, voilé de violet (startCombat)
function altOf(reg, node) {
  { const A = arenaOf(S && S.run); if (A) return A; }
  if (reg === "abime") { const R = node && node.type !== "boss" ? REGIONS.filter(r => S.prog[r.id] && S.prog[r.id].clears && artHas("bg_" + r.id)) : []; if (R.length < 3) return null; const run = S.run || {}, h = hashStr((run.floor || 1) + ":" + node.c + ":" + node.i), r = R[(h >>> 5) % R.length].id; return artHas("bg_" + r + "_b") && h % 3 ? r + "_b" : r; }
  return node && node.type !== "boss" && artHas("bg_" + reg + "_b") && (node.type === "elite" || (node.c * 7 + node.i * 3) % 2) ? reg + "_b" : null;
}
// image du lieu où se tient un gardien (antre s'il est peint, sinon décor du chapitre)
function lairPic(reg, k) { const h = lairHome(reg, k); return h ? "bg_" + h + "_boss" : artHas("bg_" + reg) ? "bg_" + reg : null; }
