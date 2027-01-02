/* ═══════════════════════ Effets de combat peints (30 déc., planche Canva F1) ═══════════════════════
   assets/fx_atlas.webp : 16 effets, 4 × 4, 384 px, fond transparent. Sans la planche, l'ancien rendu (arc + particules) reste seul.
   Une seule image par effet : le mouvement vient du dessin (dévoilement, éclosion, montée, rotation). fxKind choisit l'effet d'après la compétence, puis la classe ou la créature. */
const FXA = { s: 384, n: ["slash", "claw", "pierce", "smash", "fire", "holy", "shadow", "poison", "ice", "bolt", "rune", "soul", "heal", "shield", "rage", "curse",
    "thorns", "sound", "bones", "chains", "water", "gore", "crows", "web", "dust", "beam", "stars", "shatter", "sand", "eye", "coins", "cross"], // seconde planche (F2, fx_atlas2) : signatures ; absente, chaque effet revient à alt
  alt: { thorns: "poison", sound: "rune", bones: "soul", chains: "curse", water: "ice", gore: "claw", crows: "shadow", web: "curse", dust: "smash", beam: "holy", stars: null, shatter: "curse", sand: "curse", eye: "curse", coins: null, cross: "slash" },
  m: { slash: "sweep", claw: "sweep", pierce: "burst", smash: "burst", fire: "burst", holy: "burst", shadow: "burst", poison: "puff", ice: "burst", bolt: "bolt", rune: "ring", soul: "rise", heal: "rise", shield: "wall", rage: "rise", curse: "ring", thorns: "rise", sound: "ring0", bones: "burst", chains: "sweep", water: "burst", gore: "burst", crows: "puff", web: "wall", dust: "puff", beam: "rise0", stars: "ring", shatter: "burst", sand: "rise", eye: "wall", coins: "burst", cross: "sweep" },
  l: { slash: .36, claw: .42, pierce: .34, smash: .5, fire: .62, holy: .66, shadow: .62, poison: .8, ice: .6, bolt: .42, rune: .6, soul: .95, heal: .85, shield: .5, rage: .8, curse: .75, thorns: .8, sound: .6, bones: .55, chains: .6, water: .6, gore: .5, crows: .8, web: .8, dust: .7, beam: .9, stars: .8, shatter: .5, sand: .8, eye: .8, coins: .7, cross: .4 } };
const FX_WPN = { masse: "smash", espadon: "slash", baton: "holy", faucille: "slash", luth: "sound", hache: "slash", dagues: "slash", arbalete: "pierce", grimoire: "fire", faux: "slash", marteau: "smash", encensoir: "poison", rapiere: "pierce", hallebarde: "slash", croix: "holy" };
const FX_CAST = { templier: "holy", pretresse: "holy", exorciste: "holy", chasseur_sorcieres: "holy", sorciere: "thorns", menestrel: "sound", gardien_runes: "rune", necromancien: "soul", revenant: "soul", ombre: "shadow", medecin_peste: "poison", pyromancien: "fire" };
const FX_NAME = [[/ronce|racine|chardon|épine|liane|sève|floraison|arbre|semaille/i, "thorns"], [/(^|[^a-z])os([^a-z]|$)|ossuaire|ossement|squelett/i, "bones"], [/marée|noyé|psaume noyé|raz-de|vague|abysses|profondeurs|(^|[^a-z])eau |tentacul|écume/i, "water"], [/corbeau|plume|nuée noire|aile/i, "crows"], [/toile|filet|cocon|linceul/i, "web"], [/chaîne|corde|nœud|gibet|potence|entrave/i, "chains"], [/chant|berceuse|cor (de|des)|glas|trompe|requiem|cloche|psaume|grelot|complainte|lamento|litanie|chœur/i, "sound"], [/(^|[^a-zà-ÿ])feu([^a-zà-ÿ]|$)|flamm|bûcher|braise|ardent|brûl|lave|magma|météor|embras|combust|autodaf|immol|érupt|grisou|rougi|fonte|incend|tison|fournaise|ébullit|poudre/i, "fire"], [/glac|givre|(^|[^a-z])gel([^a-z]|$)|gelée|hiver|blizzard|froid|neige|crista/i, "ice"], [/foudr|décharge|tonnerre|orage|étincelle|éclair (?!éclair)/i, "bolt"], [/poison|venin|venim|peste|toxi|acide|bave|pollen|spore|vomi|brouet|putride|miasme|corrosif|délétère|bubon/i, "poison"],
  [/malédic|maléfic|mauvais œil|poupée|hurlement|(^|[^a-z])cri([^a-z]|$)|hantise|excommun|anathème|sort/i, "curse"], [/run(e|ique)/i, "rune"], [/spectr|tombe|âme|fantôme|des morts/i, "soul"], [/ombre|ténèbr|(^|[^a-z])nuit|néant|(^|[^a-zà-ÿ])vide/i, "shadow"], [/saint|sacré|divin|jugement|châtiment|solaire|exorc|béni|pénitence|croisé|lumière|condamn/i, "holy"]];
const FX_FOE = [[/marteau|massue|poing|écras|fracas|séisme|éboul|charge|broyer|bouclier|secousse|avalanche|sourde|crosse|fléau|battoir|queue|brutal|pierre|granit|gravité|effondr|plongeon|croix|coup de t|crâne|repousser|rocher|enclume/i, "smash"], [/lance|épieu|harpon|flèche|carreau|volée|estoc|trident|aiguill|dard|gaffe|piqu|sagaie|bec|crochet|lancer|perce/i, "pierce"], [/griffe|morsure|croc|serre|dévor|lacér|gueule|bouche|dent|meute|langue|succion|sangsue|nuée|scalpel|amput|gorge|éventr/i, "claw"]];
const fxReady = () => typeof artHas === "function" && artHas("fx_atlas") && !!artImg("fx_atlas"), fx2 = () => artHas("fx_atlas2") && !!artImg("fx_atlas2");
// [effet de l'arme, effet de la magie] d'une action : l'un des deux peut manquer
function fxKind(e) {
  const u = e && !e.pet && U(e.u), n = String(e && e.sk || "") + " "; let el = (FX_NAME.find(r => r[0].test(n)) || [])[1] || ((e && e.el) || []).map(k => ({ burn: "fire", poison: "poison" })[k]).find(Boolean) || null;
  if (el === "holy" && u && u.side === "e") el = (MONSTERS[u.key] || { tags: [] }).tags.includes("impie") ? "shadow" : null; // chez les impies, le sacré est retourné
  if (e && e.pet) return [el ? null : "claw", el]; if (!u) return ["slash", el];
  if (u.side === "h") { const w = (CLASSES[u.cls] || {}).wpn, far = e.anim === "cast"; if (far) return [null, el || FX_CAST[u.cls] || "shadow"]; let a = FX_WPN[w] || "slash"; if (a === "slash" || a === "poison") a = (FX_FOE.find(r => r[0].test(n)) || [])[1] || a; if (el === "curse") return [null, el]; return [a === el ? null : (e.el || []).includes("bleed") && a === "slash" ? "claw" : a, el]; }
  const M = MONSTERS[u.key] || { tags: [] }, a = (FX_FOE.find(r => r[0].test(n)) || [])[1]; if (e.anim === "shoot") return ["pierce", el];
  if (e.anim === "cast") return [el || !a ? null : a, el || (a ? null : "shadow")];
  return [a || (M.tags.includes("bete") ? "claw" : "slash"), el];
}
// le bruit suit l'effet : un marteau cogne, il ne tranche pas
const FX_SND = { smash: "heavy", pierce: "slash", slash: "slash", claw: "slash", fire: "fire", ice: "frost", bolt: "shock", poison: "poison", holy: "holy", shadow: "dark", curse: "dark", soul: "dark", rune: "buff", thorns: "poison", sound: "buff", bones: "hit", water: "frost", crows: "dark", web: "debuff", chains: "block" };
function fxSound(u, e) { if (e.anim === "shoot") return sfx("shoot"); const [a, b] = fxKind(e); if (u.side === "e" && (u.sz || 1) > 1 && e.anim !== "cast") return sfx("heavy"); sfx(FX_SND[e.anim === "cast" ? b || a : a || b] || "slash"); }
function fxArt(kind, x, y, r, o = {}) {
  if (FXA.alt[kind] !== undefined && !fx2()) { kind = FXA.alt[kind]; if (!kind) return true; } const i = FXA.n.indexOf(kind); if (i < 0 || !CB.fx || !fxReady()) return false; const fast = S.opts.quick || (CB.speed || 1) >= 4;
  if (o.low && (fast || CB.fx.reduce((n, f) => n + (f.art != null), 0) > 7)) return true; // petits effets de décor : les premiers sacrifiés
  CB.fx.push({ art: i, m: o.m || FXA.m[kind], x, y, r, a: o.a || 0, flip: o.flip ? -1 : 1, al: (o.al || 1) * (S.opts.calm ? .5 : 1), t: -(o.wait || 0), life: FXA.l[kind] * (o.k || 1) * (fast ? .85 : 1) }); return true;
}
const FX_BODY = { 22: .8, 23: .7, 24: .8, 28: .6, 29: .8, 12: .5, 13: .62, 15: .7, 11: .72, 6: .78 }; // part peinte : le soin, le bouclier et la malédiction laissent voir le personnage
const FXM = { // k 0 → 1 : échelle, opacité, décalage vertical (en rayons), rotation, part dévoilée
  sweep: k => [.94 + .16 * k, k < .4 ? 1 : 1 - (k - .4) / .6, 0, 0, Math.min(1, k * 4.5)],
  burst: k => [.42 + .66 * easeOut(Math.min(1, k * 1.8)), k < .28 ? 1 : Math.pow(1 - (k - .28) / .72, 1.3), 0, 0, 1],
  puff: k => [.55 + .6 * easeOut(k), k < .2 ? k * 5 : 1 - (k - .2) / .8, -.18 * k, .16 * k, 1],
  bolt: k => [1, k < .5 ? (Math.floor(k * 14) % 3 === 1 ? .35 : 1) : (1 - k) * 2, 0, 0, Math.min(1, .35 + k * 6)],
  ring: k => [.72 + .34 * easeOut(Math.min(1, k * 2)), Math.sin(Math.PI * Math.min(1, .12 + k * .88)), 0, .7 * k, 1],
  rise: k => [.78 + .26 * easeOut(k), Math.sin(Math.PI * Math.min(1, .1 + k * .9)), .1 - .34 * k, 0, 1],
  wall: k => [.82 + .2 * easeOut(Math.min(1, k * 4)), k < .35 ? 1 : 1 - (k - .35) / .65, 0, 0, 1],
  ring0: k => [.3 + .85 * easeOut(k), Math.sin(Math.PI * Math.min(1, .15 + k * .85)), 0, 0, 1],
  rise0: k => [1, Math.sin(Math.PI * Math.min(1, .1 + k * .9)), 0, 0, 1],
  ground: k => [.6 + .5 * easeOut(Math.min(1, k * 2)), Math.sin(Math.PI * Math.min(1, .1 + k * .9)), 0, 1.1 * k, 1] };
// 31 déc. : chaque effet est découpé une fois dans son petit canevas (dessiner depuis la grande planche coûtait 2 à 7 fois plus à chaque image) ; rendu au retour au Bastion (memCombat)
const FXC = new Map();
function fxCell(i) {
  let c = FXC.get(i); if (c) return c; const n = i > 15 ? "fx_atlas2" : "fx_atlas", im = artImg(n), A = PIC.img[n]; if (!im) return null; const s = im.naturalWidth / 4 || FXA.s;
  c = document.createElement("canvas"); c.width = c.height = s; c.getContext("2d").drawImage((A && A.bm) || im, i % 4 * s, (i % 16 >> 2) * s, s, s, 0, 0, s, s); FXC.set(i, c); return c;
}
const fxFree = () => { for (const c of FXC.values()) cvFree(c); FXC.clear(); };
function fxWarm(B) { // à l'entrée en combat : planches lues hors du fil principal, puis les effets de ces combattants préparés un par un
  if (!fxReady()) return; const N = new Set(["shield", "curse", "shatter", "heal"]); try { for (const u of [...B.heroes, ...B.enemies]) for (const sk of u.skills || []) { const S1 = typeof sk === "string" ? (typeof skillDef === "function" && skillDef(u, sk)) || {} : sk; for (const a of [S1.anim || (S1.far || S1.cast ? "cast" : "")]) fxKind({ u: u.uid, sk: S1.n, anim: a, el: [] }).forEach(k => k && N.add(k)); } } catch (e) { }
  const L = [...N].map(k => FXA.n.indexOf(k)).filter(i => i >= 0 && !FXC.has(i) && (i < 16 || fx2())).slice(0, 14), F = [...new Set(L.map(i => i > 15 ? "fx_atlas2" : "fx_atlas"))].filter(f => PIC.img[f] && PIC.img[f].ok && !PIC.img[f].bm);
  Promise.all(F.map(f => sheetBitmap(f, PIC.img[f]))).then(() => { const step = () => { if (!L.length || CB.B !== B) return; try { fxCell(L.shift()); } catch (e) { } setTimeout(step, 40); }; step(); });
}
function fxArtDraw(x, f) {
  const k = f.t / f.life; if (k < 0) return; const im = fxCell(f.art); if (!im) return; const s = im.width, [sc, al, dy, rot, cut] = FXM[f.m](k), r = f.r * sc; if (al <= .01) return;
  x.save(); x.translate(f.x, f.y + dy * f.r); if (f.m === "ground") x.scale(1, .32); x.scale(f.flip, 1); x.rotate(f.a + (S && S.opts.calm ? 0 : rot));
  const h = s * cut;
  x.globalCompositeOperation = "source-over"; x.globalAlpha = Math.min(1, al * f.al) * (FX_BODY[f.art] || .84); x.drawImage(im, 0, 0, s, h, -r, -r, 2 * r, 2 * r * cut);
  x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(1, al * f.al) * .36; x.drawImage(im, 0, 0, s, h, -r, -r, 2 * r, 2 * r * cut);
  x.restore();
}
// ── où ils se jouent (appelés par playEvents, 35_000) ──
const fxMid = (v, h = 100) => [v.x, v.y - h * CB.scale];
function fxHit(v, u, e) { if (!fxReady() || !CB.src) return false; const [a, b] = fxKind(CB.src), [x, y] = fxMid(v), big = (e.crit ? 1.28 : 1) * (CB.src.ult ? 1.25 : 1) * ((u && u.sz || 1) > 1 ? 1.25 : 1), r = 88 * CB.scale * big, flip = u && u.side === "h", J = (Math.random() - .5) * .7;
  if (a) { fxArt(a, x, y, r * (b ? .86 : 1), { a: a === "smash" ? 0 : a === "pierce" ? J * .4 : J, flip }); if (e.crit && a === "slash" && fx2()) fxArt("cross", x, y, r * 1.1, { a: J * .4, wait: .05 }); else if (e.crit && (a === "slash" || a === "claw")) fxArt(a, x, y, r * .95, { a: J + 1.25, flip: !flip, wait: .07 }); }
  if (b && a && !e.dot && CB.src.snd !== b && FX_SND[b]) { CB.src.snd = b; sfx(FX_SND[b]); } if (b) fxArt(b, x, b === "bolt" ? y - 20 * CB.scale : y, r * 1.08, { a: /^(fire|bolt|soul|thorns|water|crows|sound|web|chains)$/.test(b) ? 0 : J, wait: a ? .05 : 0 }); return true; }
function fxCastAt(v, u, e) { if (!v || !fxReady()) return; if (e.anim === "cast" || e.ult) fxArt(u.side === "e" ? "curse" : "rune", v.x, v.y - 4 * CB.scale, 92 * CB.scale, { m: "ground", al: .8, k: 1.5, low: 1 }); else if (e.anim === "buff") fxArt((e.el || []).some(k => /protUp|shield|guard|resUp|dodgeUp/.test(k)) ? "shield" : "rage", ...fxMid(v, 96), 92 * CB.scale, { al: .85 }); }
const FX_CURSE = { weak: "curse", vuln: "shatter", mark: "eye", accDn: "dust", dodgeDn: "web", spdDn: "sand", protDn: "shatter", dmgDn: "curse", stun: "stars" };
function fxStatus(id, st) { const v = V(id); if (!v || !fxReady() || !FX_CURSE[st]) return; const t = performance.now(); if (v.cfx && t - v.cfx < 700) return; v.cfx = t; fxArt(FX_CURSE[st], ...fxMid(v, st === "stun" ? 168 : 96), (st === "stun" ? 58 : 72) * CB.scale, { al: .75, low: 1, m: st === "stun" ? "ground" : undefined, k: st === "stun" ? 1.4 : 1 }); }
function fxSoft(kind, v, r = 80, o = {}) { return !!v && fxArt(kind, ...fxMid(v, o.h || 92), r * CB.scale, o); }
