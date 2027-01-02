// Illustrations : toutes celles que le jeu attend sont-elles là ? et aucune n'a-t-elle disparu depuis le dernier commit ? (node test/images.js)
// Les images facultatives (planches à venir) sont seulement citées. À lancer avant chaque publication.
const fs = require("fs"), path = require("path"), { execSync } = require("child_process"), R = path.join(__dirname, "../");
const code = fs.readdirSync(R + "src").filter(f => /^0[0-8].*\.js$/.test(f)).sort().map(f => fs.readFileSync(R + "src/" + f, "utf8")).join("\n"), ev = fs.readFileSync(R + "src/37_590_evart_ui.js", "utf8"), air = fs.readFileSync(R + "src/37_987_paintings_ui.js", "utf8");
const A = new Set(fs.readdirSync(R + "assets").filter(f => f.endsWith(".webp")).map(f => f.slice(0, -5))), need = new Set(), may = new Set();
new Function("need", "may", "A", code + `
for (const r of REGIONS) { for (const s of ["bg_" + r.id, "bg_" + r.id + "_b", "bg_" + r.id + "_boss"]) need.add(s); may.add("th_" + r.id); may.add("th_" + r.id + "_b"); for (const m of [].concat(r.pool || [], r.elite || [], r.boss || [], r.boss2 || [])) if (MONSTERS[m]) need.add("mon_" + (MONSTERS[m].art || m)); }
for (const k in MONSTERS) { const M = MONSTERS[k]; if (!/^duel_/.test(k)) (M.variantOf ? may : need).add("mon_" + (M.art || (M.variantOf && !A.has("mon_" + k) ? M.variantOf : k))); }
for (const id of PET_IDS) { need.add("pet_" + id); need.add("pet_" + id + "_evo"); }
for (const c of CLASS_IDS) { for (let t = 1; t <= 5; t++) need.add("hero_" + c + "_t" + t); for (const e in CLASSES[c].evos) { need.add("hero_" + c + "_" + e); for (const t of [7, 8, 9, 10]) need.add("hero_" + c + "_" + e + "_t" + t); } }
for (const k in BUILDINGS) need.add("in_" + k);`)(need, may, A);
for (const m of ev.slice(ev.indexOf("const EV_THEMES"), ev.indexOf("function evTheme")).matchAll(/\["([a-z_]+)",/g)) may.add(/^bg_/.test(m[1]) ? m[1] : "ev_" + m[1]); for (const m of air.matchAll(/\b((?:ev|in|bg)_[a-z0-9_]+): \[/g)) may.add(m[1]);
const miss = [...need].filter(n => !A.has(n)), opt = [...may].filter(n => !A.has(n) && !need.has(n)); let gone = [];
try { const old = execSync("git ls-tree --name-only HEAD source/assets/", { cwd: R + "..", encoding: "utf8" }).split("\n").filter(f => f.endsWith(".webp")).map(f => path.basename(f, ".webp")); gone = old.filter(n => !A.has(n)); } catch (e) { }
console.log(`Illustrations : ${A.size} images, ${need.size} attendues, ${miss.length ? "MANQUANTES : " + miss.join(", ") : "toutes là"}${opt.length ? " ; à venir ou facultatives : " + opt.join(", ") : ""}${gone.length ? " ; DISPARUES depuis le dernier commit : " + gone.join(", ") : ""}`); if (miss.length || gone.length) process.exit(1);
