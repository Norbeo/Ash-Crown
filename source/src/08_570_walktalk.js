/* En chemin, un héros dit un mot du lieu qu'il traverse (à la place de la phrase d'ambiance, quatre fois sur dix, jamais devant un gardien). */
const WALK_SAY = {
  bourg: ["Fermez vos manches. La peste entre par là.", "Les cloches sonnent. Personne ne les tire.", "J'ai connu ce marché plein de monde."],
  foret: ["Ne regardez pas en haut.", "Les cordes bougent. Il n'y a pas de vent.", "Comptez les pendus. Il y en a un de plus."],
  catacombes: ["Marchez sur les dalles. Pas entre.", "Quelqu'un a refait ces murs avec des os.", "Ça résonne. Combien sommes-nous, déjà ?"],
  marais: ["Tenez vos bottes. Le marais les veut.", "Ces bulles… quelque chose respire.", "Une main dans l'eau. Non, une racine. Non."],
  citadelle: ["La cendre tombe encore. Après tout ce temps.", "Ces murs ont brûlé de l'intérieur.", "On dirait que le feu nous regarde."],
  terres: ["Ne posez rien par terre. Ça fond.", "Mes semelles fument.", "Même les corbeaux ont renoncé."],
  cimes: ["Parlez moins fort. L'avalanche écoute.", "Je ne sens plus mes doigts. Tant mieux.", "Il y a des visages dans la glace."],
  cite: ["Retenez votre souffle. On ne sait jamais.", "Les poissons ont des dents, ici.", "Des rues sous l'eau. Et de la lumière aux fenêtres."],
  mines: ["Si la lanterne baisse, on court.", "Ils creusaient vers quelque chose.", "Ces coups de pioche… La mine est fermée, pourtant."],
  trone: ["Surtout, ne vous asseyez pas.", "Le trône est vide. Alors qui nous attend ?", "Tant de portes, et toutes ouvertes."],
  racines: ["Les racines bougent quand on se tait.", "Écoutez. On marche sur un cœur.", "Ne coupez rien. Elle le sentirait."],
  sel: ["Cette statue avait l'air triste. Et l'air vivante.", "J'ai soif rien qu'à regarder.", "Nos traces s'effacent déjà."],
  pendus: ["Le juge siège encore. On va nous appeler.", "Je plaide non coupable. De tout.", "Ces cordes sont neuves."],
  monastere: ["Ils prient toujours. Sans bouche.", "Plus un mot. C'est la règle, ici.", "Quelqu'un vient de tourner cette page."],
  echo: ["Ne dites pas votre nom. Ça le répète.", "Quelqu'un a répondu avant moi.", "Écoutez. C'est notre voix, hier."],
  mer_cendres: ["Un bateau. Au milieu de la cendre.", "La marée monte. Il n'y a pas d'eau.", "On s'enfonce. Marchez plus vite."],
  cathedrale: ["Les vitraux nous suivent des yeux.", "Qui allume tous ces cierges ?", "Baissez la tête. Pas par respect : le plafond."],
  jardin_os: ["Tout pousse, ici. Surtout les os.", "Ne cueillez rien.", "Le jardinier est passé ce matin."],
  faille: ["Ne regardez pas en bas. Ni en haut.", "Mon ombre est de l'autre côté.", "Il manque un morceau du ciel."],
  coeur: ["Le sol bat. Vous le sentez ?", "On y est presque. Restez groupés.", "Si on en revient, je paie la tournée."],
  abime: ["Plus bas ? Encore plus bas ?", "J'ai déjà vu cette pierre. Hier. Ou demain.", "Même la lumière a peur, ici."],
};
// [prénom, phrase] ou null ; retenu sur `a` : la même marche dit toujours la même chose
function walkSay(run, a) {
  if (a.say !== undefined) return a.say; a.say = null; const L = WALK_SAY[run.region]; if (!L || /^(boss|camp)$/.test(a.node.type) || Math.random() > .4) return null;
  const H = runParty().filter(h => !run.fallen.includes(h.id) && !/Muet|Silencieu/.test(h.name)), M = walkSay.m || (walkSay.m = []), q = L.filter(t => !M.includes(t)); if (!H.length || !q.length) { M.length = 0; return null; }
  const t = hirePick(q); M.push(t); if (M.length > 8) M.shift(); return a.say = [hirePick(H).name.split(" ")[0], t]; }
