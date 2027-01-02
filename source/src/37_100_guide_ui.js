/* ═══════════ Préparation d'expédition en onglets · déblocages · tutoriel des bâtiments ═══════════ */

// ── déblocages : séries après un premier cycle achevé ──
function seriesOpen() { return (typeof cycleN === "function" && cycleN() >= 1) || !!S.finaleReady || !!S.seriesOpen; }
{ const sh0 = seriesHTML; seriesHTML = E => { if (!UI._xpSpecial) return ""; if (!seriesOpen()) return E.rush || E.daily ? "" : `<div class="row" style="margin-top:6px"><span class="tiny dim">${ico("lock", "#7a6a5a", 13)} Séries d'expéditions automatiques : achevez d'abord un premier cycle (jusqu'au dernier chapitre).</span></div>`; return sh0(E); }; }
{ const lw0 = legendWeekHTML; legendWeekHTML = E => UI._xpSpecial ? lw0(E) : ""; }
{ const sp0 = specialHTML; specialHTML = E => UI._xpSpecial ? sp0(E) : ""; }
{ const L2 = ACT.launch; ACT.launch = (...a) => { if (!S.run && UI.seriesN && !seriesOpen()) UI.seriesN = 0; return L2(...a); }; }

// ── préparation d'expédition : onglets ──
function expePaneTabs(E) {
  const P = ["dest", "team", "pet", "opts", "special"].includes(UI.expePane) ? UI.expePane : (UI.expePane = "dest");
  const R = regionById(E.region) || (E.region === "abime" ? ABYSS : null), hs = E.party.map(heroById).filter(Boolean), avg = hs.length ? Math.round(hs.reduce((a, h) => a + h.lvl, 0) / hs.length) : 0;
  const roles = hs.map(h => CLASSES[h.cls].role), warn = (!roles.includes("soin") ? 1 : 0) + (!roles.includes("tank") ? 1 : 0) + (hs.length < 4 ? 1 : 0);
  const on = [E.night && "Nuit", E.hard && "Gardien déchaîné", setHunt() && "Panoplie", E.special === "raid" && "Raid", E.special === "arena" && "Arène", UI.seriesN && "Série", E.rush && "Ruée", E.twin && "2e compagnie"].filter(Boolean);
  const tab = (k, n, ic, badge) => `<button class="btn sm ${P === k ? "gold" : "ghost"}" data-a="expePane" data-v="${k}">${ico(ic, P === k ? "#e8c878" : "#9a8c7a", 13)}${n}${badge ? ` <span class="tag" style="padding:0 5px">${badge}</span>` : ""}</button>`;
  return `<div class="panel" style="padding:8px 10px;margin:6px 0 8px"><div class="small"><b class="gold">${esc(R ? R.n : "")}</b>${E.region !== "abime" ? ` · menace ${roman((E.threat || 0) + 1)}` : ` · profondeur ${E.floor || 1}`} · ${hs.length} héros, niv moyen ${avg} · ${esc(petName(E.pet) || "sans compagnon")}${on.length ? ` · <span class="gold">${on.join(", ")}</span>` : ""}${warn ? ` · <span class="bad">${warn} alerte${warn > 1 ? "s" : ""}</span>` : ""}</div></div>
  <div class="row" style="gap:4px;flex-wrap:wrap;margin-bottom:8px">${tab("dest", "Destination", "map")}${tab("team", "Compagnie", "helm", warn || "")}${tab("pet", "Compagnon", "paw")}${tab("opts", "Options", "moon", [E.night, E.hard, E.twin].filter(Boolean).length || "")}${tab("special", "Spécial", "star", [setHunt(), E.special, UI.seriesN, E.rush].filter(Boolean).length || "")}</div>`;
}
ACT.expePane = v => { UI.expePane = v; refresh(); };
// onglet Spécial : légende de la semaine, expédition de panoplie, raid, arène, séries, boss rush
{ const eh0 = SCREENS.expe.html; SCREENS.expe.html = (...a) => { let h = eh0(...a); if (S.run || UI.expePane !== "special") return h; const E = UI.expe;
    UI._xpSpecial = 1; let body = ""; try { body = legendWeekHTML(E) + specialHTML(E) + seriesHTML(E) + `<div style="margin-top:10px">${rushPanelHTML(E)}</div>`; } finally { UI._xpSpecial = 0; }
    const i = h.indexOf('<div class="stickybar">'); return i < 0 ? h : h.slice(0, i) + `<h2 style="margin-top:6px">Expéditions spéciales</h2>${body || '<div class="empty">Rien de spécial pour le moment : les raids, l\'arène et les séries se débloquent en progressant.</div>'}` + h.slice(i); }; }
// le boss rush passe dans l'onglet Spécial
{ const rp0 = rushPanelHTML; rushPanelHTML = E => UI._xpSpecial ? rp0(E) : ""; }

// ── tutoriel des bâtiments : à la première entrée, passable, retrouvable dans les Archives › Guide ──
// 2 janv. 2027 : réécrit d'après l'interface actuelle ; les chiffres viennent des données
const GUIDE_B = k => `Chaque niveau du bâtiment ajoute ${BLD_BONUS[k].t(BLD_BONUS[k].per).replace(/^\+/, "")}.`, pc = v => Math.round(v * 100) + " %";
const GUIDE = {
  combat: { n: "Le combat", ic: "swords", p: [
    "Quatre rangs. Le héros <b>le plus proche de l'ennemi</b> encaisse : gardez-y un tank. Les losanges <b>bleus</b> d'une compétence disent d'où elle se lance, les <b>rouges</b> qui elle touche.",
    "Au-dessus d'un ennemi, l'icône annonce son prochain coup. Son anneau porte les dégâts prévus, ou <b>☠</b> et vos chances de l'abattre. Sous sa barre, sa <b>faiblesse</b>.",
    `À 0 PV, un héros entre en <b>agonie</b> : un soin ou une potion le relève. À la ${AGONY_MAX}e agonie d'un même combat, il tombe.`,
    `<b>Parade</b> : quand l'anneau se referme sur le héros visé, touchez l'écran. Bien placée, elle retire ${pc(1 - PARRY.good)} du coup ; parfaite, ${pc(1 - PARRY.best)}, et l'ultime se remplit.`,
    "La <b>résolution</b> du groupe monte avec les beaux coups et les soins : haute, tout le monde frappe plus fort ; basse, moins juste. Le <b>stress</b>, lui, suit chaque héros : à 100, il craque… ou se révèle." ] },
  porte: { n: "La Porte, les expéditions", ic: "map", p: [
    "Trois onglets : la <b>Carte</b> (chapitre et menace), la <b>Compagnie</b> (ordre de marche, compagnon, « Meilleure équipe ») et les <b>Options</b> (règles de l'expédition, défis, expéditions spéciales).",
    "Vaincre le gardien d'un chapitre ouvre le suivant et la menace supérieure, de I à V : ennemis plus forts, meilleur butin.",
    `Chaque gardien a <b>trois sceaux</b>, un par façon de le vaincre. Un sceau rapporte ${SEAL_SH} éclat ; les trois, ${SEAL_ALL} éclats de plus et ${pc(SEAL_GOLD)} d'or en plus dans ce chapitre, à jamais. Ils se prennent en plusieurs fois, à n'importe quelle menace.`,
    "La <b>lueur</b> baisse à chaque salle. Sous 30, l'obscurité rend les ennemis plus dangereux, et le butin meilleur. Veiller au feu de camp la remonte.",
    "Dans un <b>mystère</b>, un choix déjà tenté dit ce qu'il vaut. Ils sont tous rangés dans Archives › Trésors › Mystères.",
    "L'<b>Abîme</b> s'ouvre après le chapitre V. Après toute l'histoire, un nouveau cycle commence." ] },
  taverne: { n: "La Taverne", ic: "tavern", p: [
    "<b>Recrues</b> : la liste se renouvelle, et la caserne grandit avec le bâtiment. Les esprits éprouvés par le stress s'y apaisent.",
    "<b>Légendes</b> : des héros rares aux dons uniques. Les Mythes disent comment les appeler.",
    "<b>Contrats et quêtes</b> : des éclats et des gemmes, chaque jour et chaque semaine.",
    GUIDE_B("taverne") ] },
  forge: { n: "La Forge", ic: "anvil", p: [
    "<b>Héros</b> : l'équipement de chacun, et le prochain à renforcer. « Renforcer la compagnie » équipe et améliore tout le monde d'un geste.",
    "<b>Forger</b> : les armes et armures de votre palier. <b>Objets</b> : comparer, améliorer, verrouiller, recycler.",
    `<b>Atelier</b> : enchantement, panoplies, gemmes, et trois bibelots fondus en un meilleur. À +${SPEC_UP}, une arme ou une armure se spécialise.`,
    GUIDE_B("forge") ] },
  chapelle: { n: "La Chapelle", ic: "heal", p: [
    "Soignez toute la compagnie d'un geste. Un blessé guérit aussi tout seul, avec le temps, et peut partir à la moitié de ses PV.",
    "Le nombre de <b>potions</b> emportées grandit avec le bâtiment.",
    "Chaque gardien laisse sa <b>marque</b> sur ceux qui l'ont affronté : un don et une malédiction. Gardez-la pour sa force, ou faites-la purifier.",
    GUIDE_B("chapelle") ] },
  academie: { n: "La Salle des maîtres", ic: "book", p: [
    `Un héros débute avec 4 compétences et apprend les autres en montant de niveau. Au niveau ${EVO_LVL}, il choisit sa <b>voie</b>, et de nouvelles compétences viennent avec.`,
    "Montez ici leur <b>rang</b> : le maximum dépend du bâtiment et du niveau du héros.",
    "L'<b>arbre du Bastion</b> donne des bonus à toute la compagnie : un point par niveau d'aventure.",
    GUIDE_B("academie") ] },
  menagerie: { n: "La Ménagerie", ic: "paw", p: [
    "Choisissez le <b>compagnon</b> qui suit la compagnie : il combat seul, et obéit à un ordre par combat.",
    "Il gagne des niveaux avec vous, porte un collier, puis évolue. Une touche sur sa fiche dit comment l'obtenir et ce qu'il deviendra.",
    GUIDE_B("menagerie") ] },
  fonderie: { n: "La Fonderie", ic: "coin", p: [
    "Elle produit de l'or même quand vous dormez, jusqu'à remplir sa réserve : passez récolter.",
    "La <b>dîme</b> du jour donne éclats, essence, fer et cendre. Le <b>Marché des éclats</b> échange votre or.",
    GUIDE_B("fonderie") ] },
};
// première entrée (11 déc.) : l'essentiel seulement, dans le ton du jeu — les fonctions avancées s'annoncent quand elles se débloquent (GATES),
// la fiche complète reste dans les Archives › Guide
const GUIDE_FIRST = {
  porte: ["Au-delà de la Porte, le royaume se meurt. Choisissez une <b>destination</b>, rangez votre <b>compagnie</b> — le rang 1 encaisse en première ligne — puis partez.", "Abattez le <b>gardien</b> du chapitre pour ouvrir la route suivante."],
  taverne: ["Les âmes perdues viennent boire ici. <b>Recrutez</b> de nouveaux héros : la liste se renouvelle.", "Les esprits éprouvés par le <b>stress</b> s'y apaisent au coin du feu."],
  forge: ["Le feu ne s'éteint jamais. <b>Forgez</b> les armes et armures du palier de vos héros, <b>améliorez</b>-les à l'or, recyclez ce qui ne sert plus.", "<b>Équiper au mieux</b> habille toute la compagnie d'un geste."],
  chapelle: ["Les cierges brûlent pour ceux qui reviennent. <b>Soignez</b> les blessés entre deux expéditions et remplissez vos <b>potions</b>."],
  academie: ["Les vieux maîtres enseignent encore. Montez le <b>rang des compétences</b> de vos héros.", "Au niveau 15, chacun choisit sa <b>voie</b> d'évolution."],
  menagerie: ["Bêtes fidèles et créatures étranges. Choisissez le <b>compagnon</b> qui suit la compagnie : il combat seul et obéit à un ordre par combat."],
  fonderie: ["Les creusets coulent de l'or même quand vous dormez. Passez <b>récolter</b> avant que la réserve ne déborde."],
};
function guideHTML(k, foot, first) { const G = GUIDE[k], P = (first && GUIDE_FIRST[k]) || G.p; return `<h2>${ico(G.ic, "#e8c878")} ${G.n}</h2>${P.map(t => `<p class="small">${t}</p>`).join("")}${foot || ""}`; }
function guideShow(k, then) { S.guideSeen = S.guideSeen || {}; if (S.opts.noGuide || S.guideSeen[k] || !GUIDE[k]) return false; S.guideSeen[k] = 1; save(); UI.guideThen = then;
  modal(guideHTML(k, `<p class="tiny dim">Le reste se découvre en chemin. Fiche complète : Archives › Guide.</p><div class="row" style="justify-content:flex-end;gap:6px;margin-top:10px"><button class="btn sm ghost" data-a="guideOff">Ne plus afficher</button><button class="btn main" data-a="guideOk">Compris</button></div>`, 1), { onClose: () => { const f = UI.guideThen; UI.guideThen = null; if (f) setTimeout(f, 0); } }); return true; }
ACT.guideOk = () => closeModal();
ACT.guideOff = () => { S.opts.noGuide = 1; save(); closeModal(); toast("Tutoriels désactivés. Retrouvez-les dans les Archives › Guide."); };
{ const ob9 = openBuilding; openBuilding = (k, tab) => { if (guideShow(k, () => ob9(k, tab))) return; return ob9(k, tab); }; }
{ const em0 = SCREENS.expe.mount; SCREENS.expe.mount = (...a) => { const r = em0 && em0(...a); if (!S.run) setTimeout(() => guideShow("porte"), 300); return r; }; }
ACT.guideRead = k => modal(guideHTML(k, `<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-a="closeModal">Fermer</button></div>`));
ACT.guideReset = () => { S.guideSeen = {}; S.opts.noGuide = 0; save(); toast("Le rôle de chaque bâtiment sera rappelé à la prochaine visite."); refresh(); };
function guideCodexHTML() {
  return `<p class="small dim">Le combat, puis chaque lieu du Bastion. Touchez une fiche pour la lire.</p><div class="grid" style="--min:240px">${Object.entries(GUIDE).map(([k, G]) => `<div class="card row" style="gap:10px;flex-wrap:nowrap;align-items:center;padding:11px 12px" data-a="guideRead" data-v="${k}">${ico(G.ic, "#e8c878", 28)}<b style="font-size:16.5px">${G.n}</b></div>`).join("")}</div><div class="row" style="margin-top:10px"><button class="btn sm ghost" data-a="guideReset">${S.opts.noGuide ? "Réactiver les tutoriels" : "Revoir les tutoriels à la prochaine entrée"}</button></div>`; }
{ const ch3 = SCREENS.codex.html; SCREENS.codex.html = () => { let h = ch3(); const on = UI.codexTab === "guide";
    h = h.replace('<div class="tabs">', `<div class="tabs"><button class="btn sm ${on ? "on" : ""}" data-a="codexTab" data-v="guide">${ico("book")}Guide</button>`);
    if (on) { const i = h.lastIndexOf("</div>"); h = h.slice(0, i) + guideCodexHTML() + h.slice(i); } return h; }; }
