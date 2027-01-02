/* Service worker : le jeu fonctionne hors connexion une fois installé.
   Caches :
   - CACHE     : la page et les icônes de l'appli (change à chaque version du code) ;
   - IMM       : illustrations versionnées (assets/…webp?v=<empreinte>) — permanent : seule une image modifiée est retéléchargée
                 (avant le 11 déc., toute modification d'une image vidait les ~50 Mo du cache) ;
   - ART_CACHE : illustrations demandées sans empreinte (change quand assets/ change) ;
   - SFX_CACHE : sons (change seulement quand sfx/ change). */
const CACHE = "couronne-cendres-__VERSION__", ART_CACHE = "couronne-cendres-art-__ARTVER__", SFX_CACHE = "couronne-cendres-sfx-__SFXVER__", IMM = "couronne-cendres-imm";
const KEEP = [CACHE, ART_CACHE, SFX_CACHE, IMM];
// 28 déc. : la page vient du cache du navigateur (elle vient d'être téléchargée), et les grandes icônes ne sont plus prises d'office
// (avant : 2 Mo téléchargés une seconde fois pendant le premier chargement)
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(async c => { const r = await fetch("./", { cache: "force-cache" }); if (!r.ok) throw new Error("page"); await c.put("./index.html", r); await c.addAll(["./manifest.webmanifest", "./icon-192.png"]); }).then(() => self.skipWaiting())); });
// anciens caches : les illustrations versionnées qu'ils contiennent passent dans IMM (pas de nouveau téléchargement), le reste est jeté
async function migrate(k) {
  if (!k.startsWith("couronne-cendres-art-")) return;
  const old = await caches.open(k), imm = await caches.open(IMM);
  for (const req of await old.keys()) { if (!new URL(req.url).searchParams.has("v")) continue; if (await imm.match(req)) continue; const r = await old.match(req); if (r) await imm.put(req, r); }
}
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !KEEP.includes(k)).map(k => migrate(k).catch(() => { }).then(() => caches.delete(k))))).then(() => self.clients.claim())); });
const cacheFirst = (name, req, prune) => caches.open(name).then(async c => {
  const hit = await c.match(req); if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) { if (prune) await c.delete(new URL(req.url).pathname, { ignoreSearch: true }).catch(() => { }); c.put(req, r.clone()); } // une seule version de chaque image
  return r;
});
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  // polices Google : servies du cache, rafraîchies en arrière-plan
  if (url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com")) {
    e.respondWith(caches.open(CACHE).then(async c => { const hit = await c.match(req); const net = fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => hit); return hit || net; }));
    return;
  }
  if (url.origin !== location.origin) return;
  // illustrations et sons : cache d'abord, mis en cache au premier chargement
  if (url.pathname.includes("/assets/")) { e.respondWith(url.searchParams.has("v") ? cacheFirst(IMM, req, true) : cacheFirst(ART_CACHE, req)); return; }
  if (url.pathname.includes("/sfx/")) { e.respondWith(cacheFirst(SFX_CACHE, req)); return; }
  // page du jeu : réseau d'abord (pour recevoir les mises à jour) ; si rien ne vient en 2,5 s, la page gardée s'ouvre et la nouvelle servira au prochain lancement
  if (req.mode === "navigate") {
    const net = fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(r => { if (r.ok) { const k = r.clone(); caches.open(CACHE).then(c => c.put("./index.html", k)); } return r; });
    e.waitUntil(net.catch(() => { }));
    e.respondWith(caches.match("./index.html").then(hit => hit ? Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(() => ok(hit.clone()), 2500))]) : net)); return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
