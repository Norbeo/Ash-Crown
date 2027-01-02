/* ═══════════ Ce que la route vous a appris (1er janv. 2027) ═══════════
   Un choix déjà tenté dans un mystère dit ce qu'il vaut la fois suivante. Une réponse à double issue garde un « ? » tant que l'autre côté n'a pas été vu ;
   les deux connus, la chance s'affiche. S.evk[id] = [état de chaque choix] : 1 = bon côté vu, 2 = mauvais côté vu, 3 = tout est su (réponse sans hasard = 3 d'emblée). */
const evkOf = E => (S && S.evk && S.evk[E.id]) || null;
const EVK_ALL = () => EVENTS.filter(e => !e.npc); // les rencontres ont leur propre mémoire (08_420)
function evkCount() { let met = 0, known = 0, all = 0; for (const E of EVK_ALL()) { const K = evkOf(E); if (K) met++; for (let i = 0; i < E.ch.length; i++) { all++; if (K && K[i] === 3) known++; } } return { met, of: EVK_ALL().length, known, all }; }
// ce que fait une issue, en mots courts ; run absent (Archives) = sans montant ; rend [[texte, 1 bon | -1 mauvais | 0]…]
function evSum(f, run) { const L = [], n = (v, u, w) => run ? `+${fmt(v)} ${u}` : w, pc = v => Math.round(v * 100) + " %", add = (t, g) => L.push([t, g]);
  if (!f) return L;
  if (f.gold) add(n(f.gold, "or", "de l'or"), 1); if (f.xp) add(n(f.xp, "expérience", "de l'expérience"), 1); if (f.heal) add(`+${pc(f.heal)} de PV`, 1); if (f.hurt) add(`−${pc(f.hurt)} de PV`, -1);
  if (f.relic) add("une relique", 1); if (f.loot) add("un objet", 1); if (f.trinket) add("un bibelot", 1); if (f.mat) add(n(f.mat, "ferraille", "de la ferraille"), 1); if (f.ess) add(n(f.ess, "essence", "de l'essence"), 1);
  if (f.light) add(`${f.light > 0 ? "+" : "−"}${Math.abs(f.light)} lueur`, f.light > 0 ? 1 : -1); if (f.morale) add(`${f.morale > 0 ? "+" : "−"}${Math.abs(f.morale)} résolution`, f.morale > 0 ? 1 : -1);
  if (f.petXp) add("expérience du compagnon", 1); if (f.potion) add("+1 potion", 1); if (f.potionCost) add("−1 potion", -1); if (f.cleanse) add("apaise et lève les malédictions", 1); if (f.upgrade) add("un équipement amélioré", 1);
  if (f.buff) add("+20 % de dégâts au prochain combat", 1); if (f.petHurt) add("compagnon blessé", -1); if (f.heroCurse) add("un héros maudit", -1); if (f.lootLose) add("un objet cédé", -1); if (f.curse) add("une malédiction", -1); if (f.poison) add("poison", -1);
  if (f.fight) add("un combat", -1); if (f.bossWeak) add(`gardien −${pc(f.bossWeak)} de PV`, 1); if (f.bossRage) add(`gardien +${pc(f.bossRage)} de PV, trésor plus riche`, 0); if (f.flag || f.sflag) add("une suite, peut-être", 0);
  return L; }
// ce qu'on sait d'un choix : null, { all: […] } ou { p, good: […] | null, bad: […] | null }
function evKnown(E, i, run) { const K = evkOf(E), v = K && K[i]; if (!v) return null; const fx = run ? evFx(run, E.ch[i].fx) : E.ch[i].fx, rest = Object.assign({}, fx); delete rest.gamble; delete rest.cost; const R = evSum(rest, run);
  if (!fx.gamble) return { all: R }; const [p, a, b] = fx.gamble; return { p, good: v & 1 ? evSum(a, run).concat(R) : null, bad: v & 2 ? evSum(b, run).concat(R) : null }; }
{ const re = resolveEvent; resolveEvent = function (run, evId, ci) { const r = re.apply(this, arguments); try { const E = EVENTS.find(e => e.id === evId), C = E && E.ch[ci]; if (!C || E.npc || r.text[0] === "Vous n'avez pas assez d'or.") return r;
    const K = (S.evk = S.evk || {})[evId] = S.evk[evId] || E.ch.map(() => 0), was = K[ci] || 0; K[ci] = was | (!C.fx.gamble ? 3 : r.text.includes("La chance vous sourit.") ? 1 : 2);
    if (K[ci] !== was) { r.learnt = 1; if (K[ci] === 3) S.stats.evk = evkCount().known; } } catch (e) { } return r; }; }
ACHIEVEMENTS.push({ id: "evk25", n: "La route enseigne", d: "Connaître l'issue de 25 choix dans les mystères.", k: "evk", v: 25, shards: 2 }, { id: "evk100", n: "On ne m'y reprendra plus", d: "Connaître l'issue de 100 choix dans les mystères.", k: "evk", v: 100, shards: 5 }, { id: "evk250", n: "Plus rien ne l'étonne", d: "Connaître l'issue de 250 choix dans les mystères.", k: "evk", v: 250, shards: 10 });
