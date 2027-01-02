// Dernière étape de build.sh : node tools/pack.js <page.html> <empreintes JSON>
// 1. chaque assets/<nom>.webp écrit en dur reçoit son empreinte (?v=…), pour avoir partout la même adresse (sinon l'image est téléchargée deux fois)
// 2. le code est allégé (commentaires et espaces) si esbuild est disponible : 100 Ko de moins à télécharger. Sans lui, la page marche pareil.
const fs = require("fs"), path = require("path"), F = process.argv[2], V = JSON.parse(process.argv[3] || "{}");
let s = fs.readFileSync(F, "utf8");
s = s.replace(/assets\/([A-Za-z0-9_-]+)\.webp(?=["')\s\\])/g, (m, n) => V[n] ? m + "?v=" + V[n] : m);
// 3. les anciennes nouveautés (36 Ko compressés, lues dans les Archives seulement) partent dans news.json
{ const a = s.indexOf("const CHANGELOG = ["), b = a < 0 ? -1 : s.indexOf("\n];", a); if (b > 0) { const L = new Function("return " + s.slice(a + 18, b + 2))(), keep = 10; fs.writeFileSync(path.join(path.dirname(F), "news.json"), JSON.stringify(L.slice(keep)));
    s = s.slice(0, a) + "const CHANGELOG = " + JSON.stringify(L.slice(0, keep)) + "; window.NEWS_MORE = " + (L.length - keep) + "; window.NEWS_HL = " + JSON.stringify(L.filter(c => c.hl).slice(0, 12).map(c => ({ v: c.v, hl: c.hl }))) + s.slice(b + 2); } }
let E = null; for (const p of ["esbuild", path.join(__dirname, "../../../cc-tools/node_modules/esbuild"), process.env.ESBUILD || ""]) { if (E || !p) continue; try { E = require(p); } catch (e) { } }
if (E) {
  const a = s.lastIndexOf("<script>") + 8, b = s.lastIndexOf("</script>"), js = s.slice(a, b);
  const o = E.transformSync(js, { minifyWhitespace: true, minifySyntax: true, charset: "utf8", target: "safari15" }).code.replace(/<\/script/g, "<\\/script"); s = s.slice(0, a) + o + s.slice(b);
}
fs.writeFileSync(F, s); console.log("page " + Math.round(s.length / 1024) + " Ko" + (E ? " (allégée)" : ""));
