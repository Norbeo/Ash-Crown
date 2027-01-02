/* Une recrue passe la porte : ses premiers mots, selon sa classe, un trait de caractère, son surnom, ou son rang de légende. */
const HIRE_SAY = {
  templier: ["Mon bouclier est à vous. Restez derrière.", "J'ai juré de tenir. Dites-moi seulement où.", "On disait que la lumière avait quitté cet endroit. Je l'ai rapportée."],
  revenant: ["Je suis déjà mort une fois. La seconde sera pour vous.", "Ne me demandez pas ce qu'il y a de l'autre côté.", "Je ne dors plus. Je monterai la garde."],
  pretresse: ["L'Aube m'envoie. Elle est en retard, comme toujours.", "Je soigne. Je ne fais pas de miracles. Enfin, pas souvent.", "Qui est blessé ? Commençons par là."],
  sorciere: ["J'ai des herbes pour la fièvre. Et d'autres pour vos ennemis.", "On m'a chassée de trois villages. Ici, on verra.", "Les ronces m'écoutent. Vous devriez aussi."],
  menestrel: ["Je chanterai vos victoires. Tâchez d'en avoir.", "Il me manque un dernier couplet. Je le trouverai chez vous.", "On dit que mes chansons portent malheur. Reste à savoir à qui."],
  berserker: ["Montrez-moi l'ennemi. Le reste m'ennuie.", "Je frappe d'abord. Je m'excuse rarement.", "Il y a de la bière ? Alors je reste."],
  ombre: ["Vous ne m'avez pas entendue entrer. C'est bon signe.", "Donnez-moi un nom. Il ne verra pas l'aube.", "Je préfère l'ombre. On y voit mieux les dos."],
  arbaletriere: ["Un carreau, une tombe. Je suis économe.", "Donnez-moi de la distance et un peu de silence.", "Je ne rate pas. Parfois, je visais autre chose."],
  pyromancien: ["Reculez un peu. Encore. Voilà.", "Le royaume est en cendres. Ce n'était pas moi. Pas tout.", "Vous cherchiez de la lumière ? J'en ai trop."],
  necromancien: ["Vos morts sont si mal employés…", "Surtout, ne jetez pas les os.", "Je ne viens jamais seul. Vous verrez."],
  gardien_runes: ["La pierre se souvient. Moi aussi.", "Mon peuple a bâti pire, et ça tient encore.", "Où faut-il se mettre ? Je n'en bougerai plus."],
  medecin_peste: ["Tirez la langue. Hmm. Vous vivrez. Sans doute.", "J'ai un remède. Il a un goût affreux, et c'est un poison.", "Gardez vos distances. C'est pour vous que je dis ça."],
  chasseur_sorcieres: ["J'ai une liste. Elle est longue.", "Je reconnais le mal à l'odeur. Ici, ça sent fort.", "On me paie au nombre. Pour vous, je ferai un prix."],
  hallebardier: ["Une bonne hampe, et personne n'approche.", "J'ai servi trois rois. Ils sont morts, pas moi.", "Le rang tient si chacun tient. Je tiens."],
  exorciste: ["Quelque chose vous suit. Non, ne vous retournez pas.", "Je parle aux démons. Ils n'aiment pas ce que je dis.", "Vous dormez mal ? C'est pour ça que je suis là."],
};
const HIRE_TRAIT = { // [masculin, féminin] quand l'accord change
  pieux: "Je prierai pour vous. Vous en aurez besoin.", colosse: "Il me faudra un lit plus grand.", vif: "Vous parlez lentement. On y va ?", oeil_aigu: "Il y a un corbeau sur votre toit. Troisième tuile.",
  sanguinaire: "J'espère que ce sera sanglant.", insaisissable: ["On ne m'a jamais touché. Presque jamais.", "On ne m'a jamais touchée. Presque jamais."], tenace: "Trois poisons, deux malédictions. Et me voilà.",
  veteran: "J'ai enterré deux compagnies. Faisons durer celle-ci.", chanceux: "J'ai trouvé une pièce en entrant. C'est bon signe.", ferveur: "Je brûle de commencer.", fragile: "J'ai les os fins. Ne riez pas.",
  lent: "J'arrive toujours. Pas toujours à l'heure.", maladroit: "Pardon pour la chope. Et pour l'autre.", peureux: "Je n'ai pas peur. Laissez juste la lanterne allumée.", hemophile: "Évitez-moi les lames, si possible.",
};
const HIRE_NAME = [[/Gibet/, "La corde a cassé. J'y ai vu un signe."], [/Borgne/, "Un seul œil suffit pour viser."], [/-Vivante?$/, "Ne cherchez pas mon pouls."], [/Exilé/, "Je n'ai plus de pays. J'ai encore une arme."],
  [/Veuf|Veuve/, "Il ne me reste personne. Ça simplifie les départs."], [/Croc-Noir/, "On m'appelle Croc-Noir. Vous verrez pourquoi."], [/Sans-Terre/, "Un toit, un feu : c'est plus que je n'espérais."], [/Maudit|Damné/, "Ne vous tenez pas trop près de moi les soirs d'orage."]];
const HIRE_LEG = ["On raconte beaucoup de choses sur moi. Les pires sont vraies.", "Je croyais en avoir fini. Puis j'ai entendu votre nom.", "J'ai refusé des rois. Ne me faites pas regretter."];
// renvoie [texte, dit ?] : un héros muet salue sans un mot
const hirePick = L => L[Math.floor(Math.random() * L.length)]; // hors du hasard du jeu (RNG) : une parole ne doit changer ni butin ni combat
function hireSay(h) {
  const f = CLASS_FEMALE.has(h.cls), nm = h.name.split(" ").slice(1).join(" "), T = (h.traits || []).filter(t => HIRE_TRAIT[t]);
  if (/Muet|Silencieu/.test(nm)) return [(f ? "Elle" : "Il") + " hoche la tête. C'est tout ce que vous obtiendrez.", 0];
  if (h.legend) return [hirePick(HIRE_LEG), 1];
  const N = HIRE_NAME.find(x => x[0].test(nm)); if (N && Math.random() < .6) return [N[1], 1];
  if (T.length && Math.random() < .35) { const t = HIRE_TRAIT[hirePick(T)]; return [Array.isArray(t) ? t[f ? 1 : 0] : t, 1]; }
  return [hirePick(HIRE_SAY[h.cls] || ["Me voici."]), 1];
}
/* Adoption d'un compagnon : ce qu'il fait en arrivant, selon son corps (sans « il » ni « elle » : ces phrases servent à tous). */
const ADOPT_SAY = {
  quad: ["Un museau froid dans votre main. C'est décidé.", "Trois tours sur le tapis, puis le sommeil, contre votre botte.", "Un grognement, un reniflement, et la moitié de votre repas disparaît."],
  charge: ["Un coup de tête dans la porte. Elle tiendra. Peut-être.", "Le plancher gémit. L'auge est déjà vide."],
  cheval: ["Un souffle tiède sur votre joue, et le bruit du Bastion s'éloigne.", "Un sabot frappe le pavé, une fois. L'accord est conclu."],
  tortue: ["Une tête sort de la carapace, vous juge, et rentre. C'est un oui."],
  saut: ["Un bond, et votre épaule est prise. Définitivement.", "Deux yeux ronds vous fixent sans ciller. Vous perdez."],
  arach: ["Des pattes légères montent le long de votre bras. Ne bougez pas.", "Votre poche semble convenir pour la nuit."],
  serpent: ["Des anneaux froids autour de votre poignet. Ils serrent à peine.", "La caisse de paille est vide. Regardez plutôt sous votre manteau."],
  vol: ["Un battement d'ailes, un courant d'air, et la chandelle s'éteint.", "Le plafond est désormais occupé."],
  oiseau: ["Des serres se posent sur votre gant, et n'en bougent plus.", "Vous tendez le bras. Inutile d'appeler deux fois."],
  lueur: ["Une lueur tourne autour de vous, hésite, et reste.", "La nuit, dans la Ménagerie, il fera un peu moins noir."],
  autre: ["Un long regard. Puis un pas vers vous.", "Le sol tremble un peu. Vous vous y ferez."],
};
function adoptSay(id) { const T = typeof beastType === "function" ? beastType("pet_" + id) : "quad", k = ADOPT_SAY[T] ? T : /spectre|objet|essaim|tenta/.test(T) ? "lueur" : "autre"; return hirePick(ADOPT_SAY[k]); }
