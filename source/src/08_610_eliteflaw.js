/* Le défaut propre de chaque élite des dix premiers chapitres (1er janv. 2027). Les Archives l'annonçaient depuis octobre (« +15 % de dégâts sacrés ») mais rien ne l'appliquait.
   aff : type de dégâts · st : état dont elle souffre · zone : attaques de zone · early : tant qu'elle n'a pas agi dans le tour · dot : dégâts sur la durée. Les élites des chapitres XI à XX suivent leur seule nature (AFFINITY).
   La phrase d'ELITE_INFO garde son image ; le chiffre vient d'ici (eliteFlawText). Contrôle : test/elites.js. */
const ELITE_FLAW = {
  boucher: { aff: "sacré", v: .15, t: "Recule devant la lumière sainte" }, alpha: { st: "spdDn", v: .2, t: "Ralenti, il perd sa meute" }, chevalier_os: { st: "stun", v: .2, t: "Ses os craquent quand on l'étourdit" },
  prieur: { aff: "bleed", v: .25, t: "Il saigne autant qu'il fait saigner" }, hydre: { aff: "feu", v: .15, t: "Le feu cautérise ses têtes" }, ogre: { early: 1, v: .2, t: "Lent : frappez avant qu'il n'agisse" },
  bourreau: { st: "protDn", v: .2, t: "Sans armure, il n'est plus rien" }, colosse_braise: { st: "spdDn", v: .2, t: "Le froid qui ralentit fend sa carapace" }, jarl_mort: { aff: "feu", v: .15, t: "Le feu le ramollit" },
  leviathan: { dot: 1, v: .2, t: "Hors de l'eau, il s'épuise" }, contremaitre: { st: "protDn", v: .2, t: "Son armure rouille : brisez-la" }, champion_roi: { zone: 1, v: .2, t: "Duelliste : il ne voit pas venir les attaques de zone" },
};
const FLAW_SEEN = 3; // victoires avant de connaître le défaut
const flawOf = x => x && x.side === "e" && x.elite ? ELITE_FLAW[x.key] : null;
function eliteFlawText(k) { const F = ELITE_FLAW[k]; if (!F) return (ELITE_INFO[k] || [])[3] || ""; const p = `+${Math.round(F.v * 100)} % de dégâts`; return F.t + " (" + (F.aff ? `${{ "sacré": "sacré", bleed: "saignement", feu: "feu" }[F.aff]} +${Math.round(F.v * 100)} %` : F.st ? `${p} tant qu'il est ${{ spdDn: "ralenti", stun: "étourdi", protDn: "à l'armure brisée" }[F.st]}`.replace("est à l'armure brisée", "a l'armure brisée") : F.zone ? `${p} de zone` : F.early ? `${p} avant son tour` : `${p} sur la durée`) + ")"; }
{ const sm = strikeMul; strikeMul = function (B, u, x, sk) { const m = sm.apply(this, arguments), F = flawOf(x); if (!F || !u || u.side !== "h") return m; return F.st && hasSt(x, F.st) || F.zone && sk && sk.t === "ae" || F.early && B.order && B.order.indexOf(x.uid, Math.max(0, B.turn)) >= 0 ? m * (1 + F.v) : m; }; }
{ const af = affinity; affinity = function (x, k) { const m = af.apply(this, arguments), F = flawOf(x); return F && (F.aff && (F.aff === k || F.aff === "feu" && k === "burn") || F.dot && DOTS.includes(k)) ? m * (1 + F.v) : m; }; }
// troisième victoire : le défaut est découvert, et annoncé au bilan
{ const ab = afterBattle; afterBattle = function (run, B) { const L = S && S.eliteLog || {}, K = B && B.over === "win" && run && !run.duel ? [...new Set((B.dead || []).filter(e => e.elite && !e.chief && ELITE_INFO[e.key]).map(e => e.key))] : [], w0 = K.map(k => (L[k] || {}).wins || 0), r = ab.apply(this, arguments);
    K.forEach((k, i) => { const w = ((S.eliteLog || {})[k] || {}).wins || 0; if (w0[i] < FLAW_SEEN && w >= FLAW_SEEN) MILE("Faiblesse découverte", MONSTERS[k].n, eliteFlawText(k), { im: k }); }); return r; }; }
