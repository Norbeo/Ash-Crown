// Sauvegardes : chaque sauvegarde de test/saves/ (et des versions « vieillies », auxquelles on retire les champs ajoutés
// au fil des mises à jour) doit passer par migrate puis jouer quelques expéditions sans erreur ni valeur NaN.
//   node test/saves.js            → contrôle (code de sortie 1 en cas d'échec)
//   node test/saves.js --regen    → régénère les sauvegardes de carrière (début, milieu, fin de l'histoire)
// Pour ajouter une vraie sauvegarde de joueur : Archives › Sauvegarde › Copier, décoder (CC1: → JSON) et la déposer ici.
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const DIR = path.join(__dirname, "saves"), SIM = path.join(__dirname, "sim.js"), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "cc-saves-"));
fs.mkdirSync(DIR, { recursive: true });
const sim = args => execFileSync(process.execPath, [SIM, ...args], { encoding: "utf8", maxBuffer: 64 << 20, env: Object.assign({}, process.env, { ELECTRON_RUN_AS_NODE: "1" }) });
if (process.argv.includes("--regen") || !fs.readdirSync(DIR).some(f => f.endsWith(".json"))) {
  for (const [n, exp, seed] of [["debut", 6, 11], ["milieu", 30, 12], ["fin", 90, 13]]) { sim(["1", String(exp), String(seed), "--save=" + path.join(DIR, "carriere_" + n + ".json")]); console.log("sauvegarde générée :", n, exp, "expéditions"); }
}
// champs ajoutés par les mises à jour : une vieille sauvegarde ne les a pas
const HERO_NEW = ["talents", "presets", "st", "aiPri", "asc", "reborn", "scars", "grudge", "lvlPeak", "vet", "affl", "mark", "cursed", "fav", "outfit"];
const ITEM_NEW = ["rarT", "gems", "sockets", "lock", "spec", "set", "mod", "et", "fav", "uniq", "evo"];
const TOP_KEEP = ["heroes", "inv", "gold", "bld", "pets", "pet", "opts", "stats", "prog", "recruits", "ach", "daily", "abyss", "mats"];
const items = s => { const a = [...(s.inv || [])]; for (const h of s.heroes || []) for (const k in h.gear || {}) if (h.gear[k]) a.push(h.gear[k]); return a; };
const AGE = {
  "telle quelle": s => s,
  "sans champs de héros récents": s => { for (const h of s.heroes || []) for (const k of HERO_NEW) delete h[k]; return s; },
  "sans champs d'objets récents": s => { for (const it of items(s)) for (const k of ITEM_NEW) delete it[k]; return s; },
  "ancienne échelle de qualités": s => { delete s.rarV; for (const it of items(s)) if (it.rar > 1) it.rar--; return s; },
  "très ancienne (racine minimale)": s => { for (const k of Object.keys(s)) if (!TOP_KEEP.includes(k)) delete s[k]; for (const h of s.heroes || []) for (const k of HERO_NEW) delete h[k]; for (const it of items(s)) for (const k of ITEM_NEW) delete it[k]; return s; },
  "valeurs abîmées": s => { const h = (s.heroes || [])[0]; if (h) { h.hp = NaN; h.xp = null; } const it = items(s)[0]; if (it) { it.rar = 42; it.tier = undefined; } return s; },
};
let fail = 0, n = 0;
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith(".json")).sort()) {
  const raw = fs.readFileSync(path.join(DIR, f), "utf8");
  for (const [tag, fn] of Object.entries(AGE)) {
    n++; const tmp = path.join(TMP, "s.json"); fs.writeFileSync(tmp, JSON.stringify(fn(JSON.parse(raw))));
    let out = ""; try { out = sim(["2", "6", "5", "--check", "--from=" + tmp]); } catch (e) { out = String(e.stdout || "") + String(e.stderr || e.message); }
    const ok = /Erreurs : aucune/.test(out);
    if (!ok) { fail++; console.log("ÉCHEC", f, "·", tag, "\n  " + (out.split("Erreurs :")[1] || out).trim().split("\n").slice(0, 4).join("\n  ")); }
    else console.log("ok   ", f, "·", tag);
  }
}
fs.rmSync(TMP, { recursive: true, force: true });
console.log(`\n${n - fail}/${n} sauvegardes chargées et jouées sans erreur`);
process.exit(fail ? 1 : 0);
