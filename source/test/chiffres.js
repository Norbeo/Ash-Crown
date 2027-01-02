// Chaque pourcentage écrit dans une description (d: "… +12 % …") doit se retrouver dans les données de la même ligne (h, pas, fx). node test/chiffres.js
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "../src"); let n = 0, bad = 0;
for (const f of fs.readdirSync(D).filter(f => /^0.*\.js$/.test(f)).sort()) fs.readFileSync(path.join(D, f), "utf8").split("\n").forEach((l, i) => {
  for (const m of l.matchAll(/d: "([^"]*?\d+ %[^"]*)"[^{}]{0,40}(?:h|pas|fx): (\{[^{}]*\}|\[[^\]]*\])/g)) { n++;
    const V = [...m[2].matchAll(/-?\d*\.?\d+/g)].map(x => Math.abs(+x[0])), miss = [...m[1].matchAll(/(\d+(?:,\d+)?) %/g)].map(x => +x[1].replace(",", ".") / 100).filter(x => !V.some(v => [x, 1 + x, 1 - x, x * 100].some(y => Math.abs(y - v) < 6e-4)));
    if (miss.length) { bad++; console.log(`${f}:${i + 1} « ${m[1].slice(0, 120)} » : ${miss.map(x => x * 100 + " %").join(", ")} absent des données`); } } });
console.log(bad ? `${bad} description(s) fausse(s) sur ${n}` : `Chiffres des descriptions : ${n} vérifiées, toutes justes.`); process.exit(bad ? 1 : 0);
