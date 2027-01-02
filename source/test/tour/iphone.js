// Captures comme sur l'iPhone de l'utilisateur (428 × 926, appli installée avec l'ancienne barre d'état transparente) :
// page de 879 px, 47 px de bande sous la page, haut flouté par iOS jusqu'à ~85 px. node iphone.js <sortie> <sauvegarde|neuf> 'code' ['code'…]   (W=attente ms, NEW=1 = icône installée depuis la v0.320)
const { chromium } = require(process.env.PW || "playwright"), fs = require("fs"), path = require("path"); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [, , out, sv = "carriere_debut", ...codes] = process.argv, NEW = !!process.env.NEW, b = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const c = await b.newContext({ viewport: { width: 428, height: 879 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await c.newPage(); p.on("pageerror", e => console.log("ERR", e.message, (e.stack || "").split("\n")[1]));
  await p.addInitScript(N => { const f = () => { if (!document.documentElement) return; const s = document.documentElement.style; s.setProperty("--sat", N ? "0px" : "79px"); s.setProperty("--sab", N ? "34px" : "0px"); if (!N) document.documentElement.classList.add("iosgap", "iosblur"); }; f(); addEventListener("DOMContentLoaded", f); }, NEW);
  if (sv !== "neuf") { let s = JSON.parse(fs.readFileSync(path.join(__dirname, "../saves", sv + ".json"), "utf8")); if (s.S) s = s.S; s.tuto = Object.assign(s.tuto || {}, { coach: 9 }); await p.addInitScript(r => { if (!localStorage.getItem("couronne-de-cendres-v1")) localStorage.setItem("couronne-de-cendres-v1", r); }, JSON.stringify(s)); }
  await p.goto(process.env.URL || "http://127.0.0.1:8765/index.html"); await sleep(1500); let i = 0;
  for (const k of codes) { const w = /^@(\d+) /.exec(k), code = w ? k.slice(w[0].length) : k; const r = await p.evaluate(async c => { try { const r = await (0, eval)(c); return typeof r === "string" || typeof r === "number" ? r : 0; } catch (e) { return "ERR " + e.message; } }, code); if (r) console.log(i, r); await sleep(w ? +w[1] : +process.env.W || 900);
    const bg = await p.evaluate(() => getComputedStyle(document.documentElement).backgroundColor); await p.screenshot({ path: out + "_" + i + ".png" }); fs.writeFileSync(out + "_" + i + ".bg", bg); i++; }
  await b.close();
})();
