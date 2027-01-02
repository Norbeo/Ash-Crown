// Mesure du chargement sur le serveur bridé (slow.js) : node load.js [port=8770] [sauvegarde] [dossier captures]
// première visite, deuxième visite (service worker), avec clic sur « Continuer » dès qu'il est là
const { chromium } = require(process.env.PW || "playwright"), fs = require("fs"), path = require("path"); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const PORT = process.argv[2] || 8770, SV = process.argv[3] || "carriere_debut", OUT = process.argv[4]; if (OUT) fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] }), c = await b.newContext({ viewport: { width: 428, height: 879 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const U = "http://127.0.0.1:" + PORT + "/"; let s = JSON.parse(fs.readFileSync(path.join(__dirname, "../saves", SV + ".json"), "utf8")); if (s.S) s = s.S; s.tuto = Object.assign(s.tuto || {}, { coach: 9 });
  await c.addInitScript(r => { if (!localStorage.getItem("couronne-de-cendres-v1")) localStorage.setItem("couronne-de-cendres-v1", r); }, JSON.stringify(s));
  for (const pass of ["1re visite", "2e visite"]) {
    const p = await c.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message)); await (await fetch(U + "__reset")).text(); const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(1), R = {};
    p.goto(U).catch(() => { }); let last = 0, n = 0;
    while (Date.now() - t0 < 90000) {
      await sleep(120); let q; try { q = await Promise.race([p.evaluate(() => { const b = document.getElementById("boot"), t = [...document.querySelectorAll("#view .btn")].find(x => /Continuer/.test(x.textContent)); const A = typeof PIC !== "undefined" ? PIC : null; return { boot: !!b && !b.classList.contains("out"), has: !!b, cont: !!t, atlas: !!(A && A.img.ui_atlas && A.img.ui_atlas.ok), scr: typeof UI !== "undefined" ? UI.screen : "", bld: A ? Object.keys(A.img).filter(k => /^bld_|^bg_bastion_port/.test(k) && A.img[k].ok).length : 0, veil: !!document.querySelector(".loadveil") }; }), sleep(1500).then(() => null)]); } catch (e) { continue; } if (!q) continue;
      if (q.has && !R.ecran) R.ecran = T(); if (!q.boot && q.cont && !R.titre) { R.titre = T(); if (OUT) await p.screenshot({ path: OUT + "/" + pass[0] + "_titre.png" }); }
      if (q.atlas && !R.icones) R.icones = T(); if (R.titre && !R.clic) { R.clic = T(); await p.evaluate(() => [...document.querySelectorAll("#view .btn")].find(x => /Continuer/.test(x.textContent)).click()); }
      if (R.clic && q.scr && q.scr !== "title" && !q.veil && !R.jeu) { R.jeu = T(); await sleep(300); if (OUT) await p.screenshot({ path: OUT + "/" + pass[0] + "_jeu.png" }); }
      if (R.jeu && q.bld >= 7 && q.atlas) { R.complet = T(); if (OUT) await p.screenshot({ path: OUT + "/" + pass[0] + "_complet.png" }); break; }
    }
    const L = await (await fetch(U + "__log")).json(); console.log(pass, JSON.stringify(R), "reçu", Math.round(L.log.reduce((a, x) => a + x[2], 0) / 1024) + " Ko", errs.slice(0, 3)); console.log(L.log.slice(0, 40).map(x => x[1].replace(/^\/assets\//, "") + " " + Math.round(x[2] / 1024)).join(" · "));
    await sleep(pass[0] === "1" ? 25000 : 0); await p.close();
  }
  await b.close();
})();
