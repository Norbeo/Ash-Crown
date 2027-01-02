/* SEPT VISITEURS DE PLUS AU BASTION (1er janv. 2027). Ils n'étaient que trois : un joueur assidu revoyait le même tous les trois jours.
   Chacun a un métier et deux offres que l'on ne trouve nulle part ailleurs. Un visiteur ne revient pas avant que quatre autres soient passés.
   offers[i] = { n, d, cost (or, à l'échelle de la partie : visCost), ok() = l'offre a un sens aujourd'hui, why = ce qu'on lit sinon, buy() → texte du résultat ou héros }.
   Dans le navigateur, un nouveau visiteur ne vient que si son portrait est peint (assets/host_<id>.webp). */
const visScale = () => typeof progressScale === "function" ? Math.max(1, progressScale() / 2) : 1;
const visCost = c => Math.round(c * visScale() / 10) * 10;
const visTeam = () => { const ids = (S.mainParty || []).filter(id => heroById(id)); return (ids.length ? ids.map(heroById) : S.heroes.slice().sort((a, b) => b.lvl - a.lvl)).slice(0, 4); };
const visGem = () => { let b = null; for (const id in S.gems || {}) { const l = +id.split(":")[1]; if (S.gems[id] > 0 && l < GEM_MAX && (!b || l > b.l || l === b.l && S.gems[id] > S.gems[b.id])) b = { id, k: id.split(":")[0], l }; } return b; }; // la plus belle gemme libre
const gemTxt = (k, l) => `${GEMS[k].n} ${typeof roman === "function" ? roman(l) : l}`;
if (VISITORS.alchimiste && typeof window !== "undefined" && window.ART_LIST && window.ART_LIST.includes("host_alchimiste")) VISITORS.alchimiste.host = "alchimiste"; // avant : le visage du marchand
Object.assign(VISITORS, {
  orfevre: { n: "L'orfèvre aveugle", host: "orfevre", add: 1, d: "Ses doigts lisent les pierres. « Ne me dites pas sa couleur. Je l'entends. »",
    offers: [
      { k: "taille", n: "Taille fine", d: "Votre plus belle gemme libre gagne un rang.", cost: 500, ok: () => !!visGem(), why: "Aucune gemme libre à lui confier.", buy: () => { const g = visGem(); S.gems[g.id]--; if (S.gems[g.id] <= 0) delete S.gems[g.id]; gemAdd(g.k, g.l + 1); return gemTxt(g.k, g.l + 1); } },
      { k: "pierre", n: "Pierre de choix", d: "Une gemme de rang III, tirée de sa propre bourse.", cost: 900, buy: () => { const k = gemRoll(RNG, 1).split(":")[0]; gemAdd(k, 3); return gemTxt(k, 3); } }] },
  dresseuse: { n: "La dresseuse errante", host: "dresseuse", add: 1, d: "Des cicatrices de crocs jusqu'aux coudes, et elle en rit. « Il ne mord pas. Enfin, pas moi. »",
    offers: [
      { k: "lecon", n: "Leçon de chasse", d: "+2 tomes de compagnon.", cost: 400, buy: () => { S.ptomes = (S.ptomes || 0) + 2; return "+2 tomes de compagnon"; } },
      { k: "meute", n: "Onguent de meute", d: "Vos compagnons blessés se relèvent, et celui qui vous suit s'attache à vous.", cost: 250, ok: () => !!S.pet, why: "Vous n'avez pas encore de compagnon.", buy: () => { S.petHurt = {}; const id = S.pet; if (id && typeof petAffAdd === "function") petAffAdd(id, 4); return id ? petName(id) + " ne vous quitte plus" : "Tous sur pied"; } }] },
  chroniqueur: { n: "Le chroniqueur", host: "chroniqueur", add: 1, d: "De l'encre jusque dans la barbe. « Racontez. Lentement. Je veux le bruit que faisait la pluie. »",
    offers: [
      { k: "recit", n: "Dicter vos exploits", d: "Vos quatre héros de tête tirent les leçons du récit : un quart de niveau chacun.", cost: 0, buy: () => { for (const h of visTeam()) giveXp(h, Math.round(xpNeed(h.lvl) * .25)); return "Le récit est écrit"; } },
      { k: "feuillets", n: "Feuillets d'autrefois", d: "+3 tomes d'expérience.", cost: 900, buy: () => { S.tomes = (S.tomes || 0) + 3; return "+3 tomes d'expérience"; } }] },
  rebouteuse: { n: "La rebouteuse", host: "rebouteuse", add: 1, d: "Des mains comme des tenailles, une voix de berceuse. « Ça va craquer. C'est bon signe. »",
    offers: [
      { k: "os", n: "Remettre les os en place", d: "Tous vos blessés sont guéris sur-le-champ, et plus personne n'est stressé.", cost: 300, ok: () => S.heroes.some(h => isInjured(h) || (h.stress || 0) > 0), why: "Votre compagnie se porte bien.", buy: () => { let n = 0; for (const h of S.heroes) { if (isInjured(h)) { h.injured = 0; h.hp = null; n++; } h.stress = 0; } return n ? `${n} héros remis sur pied` : "Les esprits sont apaisés"; } },
      { k: "flacon", n: "Flacons amers", d: "+1 potion à chacune de vos trois prochaines expéditions.", cost: 350, buy: () => { S.visPot = (S.visPot || 0) + 3; return "Trois flacons de côté"; } }] },
  pelerine: { n: "La pèlerine aux cierges", host: "pelerine", add: 1, d: "Cent cierges sur le dos, un seul allumé. « Celui-là est pour vous. Ne me demandez pas pourquoi. »",
    offers: [
      { k: "cierge", n: "Cierge béni", d: "+20 % d'expérience pendant trois expéditions.", cost: 450, ok: () => typeof AD === "function", buy: () => { AD().buff.push({ k: "xp", v: .2, n: "+20 % d'expérience", runs: 3, left: 3 }); return "La flamme ne vacille pas"; } },
      { k: "priere", n: "Prière pour les vôtres", d: "Votre prochaine expédition part avec +25 de résolution au premier combat et +20 lueur, en réserve au-delà de 100.", cost: 200, buy: () => { const N = S.nextRun = S.nextRun || {}; N.morale = 25; N.light = (N.light || 0) + 20; return "Elle prie encore quand vous sortez"; } }] },
  antiquaire: { n: "L'antiquaire", host: "antiquaire", add: 1, d: "Tout ce qu'il vend a déjà servi à quelqu'un de mort. « Comme neuf. Presque pas de sang. »",
    offers: [
      { k: "relique", n: "Relique prêtée", d: "Votre prochaine expédition commence avec une relique.", cost: 600, buy: () => { (S.nextRun = S.nextRun || {}).relic = 1; return "À rendre… si vous revenez"; } },
      { k: "vitrine", n: "Bibelot sous vitrine", d: "Un bibelot Épique, au moins.", cost: 1100, buy: () => { const it = makeGear("tr", null, 1, rollRarity(.3, 3)); S.inv.push(it); return gearName(it); } }] },
  messager: { n: "Le messager", host: "messager", add: 1, d: "De la boue jusqu'aux yeux, et pas une lettre perdue. « Je cours plus vite que les mauvaises nouvelles. »",
    offers: [
      { k: "nouvelles", n: "Nouvelles du front", d: "Le gardien de votre prochaine expédition vous attendra affaibli : −12 % de PV.", cost: 500, buy: () => { (S.nextRun = S.nextRun || {}).weak = .12; return "Vous savez par où frapper"; } },
      { k: "cle", n: "Clé sous la cire", d: "Une clé de salle secrète, cachée dans le sceau.", cost: 400, ok: () => typeof AD === "function", buy: () => { AD().keys++; return "+1 clé de salle secrète"; } }] },
});
// les trois premiers visiteurs suivent la même échelle de prix (300 or n'étaient plus rien après quelques chapitres)
for (const k in VISITORS) for (const o of VISITORS[k].offers) if (!o.price) { const c = o.cost; o.price = () => visCost(c); }
const visOpen = k => !VISITORS[k].add || typeof window === "undefined" || !window.ART_LIST || window.ART_LIST.includes("host_" + VISITORS[k].host);
{ const vt = visitorToday; visitorToday = function () { const day = new Date().toDateString(); if (S.visitor && S.visitor.day === day && VISITORS[S.visitor.k]) return S.visitor;
    const all = Object.keys(VISITORS).filter(visOpen), H = S.visHist = (S.visHist || (S.visitor ? [S.visitor.k] : [])).slice(-Math.min(4, all.length - 1)), L = all.filter(k => !H.includes(k)), r = mkRng(hashStr("visiteur" + day)), good = L.filter(k => VISITORS[k].offers.every(o => !o.ok || o.ok())); // de préférence, quelqu'un dont les deux offres servent aujourd'hui
    const k = r.pick(good.length ? good : L); S.visHist.push(k); return S.visitor = { day, k, bought: [] }; }; }
{ const vb = visitorBuy; visitorBuy = function (i) { const V = visitorToday(), O = VISITORS[V.k].offers[i]; if (O && O.ok && !O.ok()) return { err: O.why || "Rien à faire aujourd'hui." }; return vb.apply(this, arguments); }; }
{ const sr = startRun; startRun = function (reg) { const nb = S.nextRun, run = sr.apply(this, arguments); if (!run) return run; if (run.duel || run.arena) return run;
    if (nb && nb.morale) run.morale = clamp((run.morale || 0) + nb.morale, -30, 30); if (nb && nb.relic) { const r = randRelic(run); if (r) addRelic(run, r); }
    if (nb && nb.weak && reg !== "abime") run.bossWeak = Math.max(run.bossWeak || 0, nb.weak);
    if (S.visPot > 0) { S.visPot--; run.potions++; } return run; }; }
// une réplique différente à chaque passage (la première est celle de la fiche)
const VIS_SAY = {
  alchimiste: ["Ce flacon-ci fait pousser les cheveux. Celui-là fait pousser autre chose.", "Buvez d'un trait. Ne demandez pas ce qui flotte.", "J'ai perdu trois apprentis. Le quatrième court vite."],
  cartographe: ["Cette tache ? Ce n'est pas une île. Ne marchez pas dessus.", "Ma carte est juste. C'est le royaume qui a bougé.", "J'ai dessiné votre Bastion de mémoire. Il y manque une tour. Bientôt, peut-être."],
  mercenaire: ["Payée d'avance. J'ai appris.", "Vos murs tiennent debout. C'est déjà mieux que mes trois derniers employeurs.", "Je ne pose pas de questions. Ne m'en posez pas."],
  orfevre: ["Celle-ci a été portée par quelqu'un qu'on aimait. Elle est plus lourde.", "Les yeux mentent. Le pouce, jamais.", "Je taillais pour le roi. Il n'a jamais dit merci. La pierre, si."],
  dresseuse: ["Parlez-lui bas. Il entend déjà tout le reste.", "Un loup ne trahit pas. Il part. C'est différent.", "La première morsure, c'est bonjour."],
  chroniqueur: ["On a écrit que vous étiez morts. J'ai corrigé au crayon.", "Combien étaient-ils ? … J'écrirai le double.", "Les rois ont des statues. Vous, vous aurez une page. Elle dure plus longtemps."],
  rebouteuse: ["Respirez. Non, pas comme ça.", "J'ai remis l'épaule d'un géant. Il a pleuré. Gentiment.", "Mordez là-dedans. Oui, c'est propre. Presque."],
  pelerine: ["Je marche depuis le premier mort. Je m'arrêterai au dernier.", "Il pleuvait hier. Elle ne s'est pas éteinte. Gardez ça pour vous.", "Je n'ai pas de dieu. J'ai de la cire."],
  antiquaire: ["La tache ne part pas. Elle ajoute du caractère.", "Son dernier propriétaire en était très content. Jusqu'au bout.", "Je rachète tout. Revenez me voir après. Ou qu'on revienne pour vous."],
  messager: ["Celle-ci est pour vous. Elle a cent ans. Désolé du retard.", "Ne signez rien. Les morts demandent toujours une signature.", "J'ai croisé votre ennemi. Il dort mal."],
};
for (const k in VIS_SAY) if (VISITORS[k]) { const b = VISITORS[k].d, q0 = (b.match(/«\s*(.*?)\s*»/) || [])[1], head = b.replace(/«[\s\S]*$/, ""), L = [q0, ...VIS_SAY[k]]; Object.defineProperty(VISITORS[k], "d", { enumerable: true, get() { const s = typeof S !== "undefined" && S && S.visitor ? S.visitor.say | 0 : 0; return `${head}« ${L[s % L.length]} »`; } }); }
{ const vt = visitorToday; visitorToday = function () { const V = vt.apply(this, arguments); if (V.say == null) { const N = S.visSay = S.visSay || {}; V.say = N[V.k] || 0; N[V.k] = V.say + 1; } return V; }; }
