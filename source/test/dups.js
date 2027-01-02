// Contrôle lancé par build.sh : une fonction déclarée deux fois au premier niveau.
// Les fichiers de src/ sont concaténés en un seul script : la DERNIÈRE déclaration l'emporte
// (remontée des déclarations), la première est donc du code mort. Pour remplacer une fonction,
// soit on modifie l'original, soit on l'enveloppe : `const _f = f; f = function(...) { ... _f(...) }`.
//   node test/dups.js        → code de sortie 1 s'il y a des doublons
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "../src");
const files = fs.readdirSync(dir).filter(f => /^[0-3].*\.js$/.test(f)).sort();
const seen = new Map(), dups = [];
for (const f of files) {
  fs.readFileSync(path.join(dir, f), "utf8").split(/\r?\n/).forEach((l, i) => {
    const m = /^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/.exec(l);
    if (!m) return;
    const at = f + ":" + (i + 1);
    if (seen.has(m[1])) dups.push(`${m[1]} : ${seen.get(m[1])} (morte) puis ${at}`);
    seen.set(m[1], at);
  });
}
if (dups.length) { console.error("Fonctions déclarées deux fois :\n  " + dups.join("\n  ")); process.exit(1); }
