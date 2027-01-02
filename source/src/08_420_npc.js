/* Rencontres (29 déc.) : six personnages qui reviennent d'une expédition à l'autre et se souviennent de ce que vous leur avez fait.
   S.npc[id] = { st: scène suivante, rel: −9…+9, m: { drapeau: 1 }, log: [[scène, variante, choix]], next: n° d'expédition à partir duquel il peut revenir, fate }.
   Une scène au plus par expédition, jamais en carte automatique ni en série : elle attend que le joueur joue.
   Au bout de quatre scènes, chacun a un destin : « ally » (aide une fois par expédition contre un gardien), « gone » (parti, cadeau d'adieu), « foe » (combat contre un ennemi nommé). */
const NPCS = {
  maelle: { n: "Maëlle la Pie", s: "Maëlle", f: 1, role: "Voleuse de tombes", ch: [0, 1, 3, 4], fig: "hero_ombre_t1", c: "#d8c08a" },
  odon: { n: "Frère Odon", s: "Odon", role: "Moine chassé de son ordre", ch: [0, 1, 2, 4], c: "#d8a878" },
  tam: { n: "Tam", s: "Tam", role: "Orphelin au casque trop grand", ch: [0, 1, 3, 6], c: "#a8c8d8" },
  isaure: { n: "Isaure de Valcendre", s: "Isaure", f: 1, role: "Dernière dame de sa maison", ch: [1, 2, 5, 7], c: "#c8a8e0" },
  corvin: { n: "Corvin le Borgne", s: "Corvin", role: "Chasseur de primes", ch: [1, 3, 5, 8], fig: "hero_chasseur_sorcieres_t2", c: "#d88a6a" },
  vieille: { n: "La Vieille aux Aiguilles", s: "La Vieille", f: 1, role: "Couturière de destins", ch: [2, 4, 7, 10], fig: "mon_sorciere_marais", c: "#e07a7a" },
};
const NPC_IDS = Object.keys(NPCS);
// ennemis nommés : [créature du jeu, nom]
const NPC_FOES = { pie: ["brigand", "Le Balafré, bras droit de la Pie"], odon: ["prieur", "Odon, Prieur aux épines"], aubin: ["chevalier_dechu", "Aubin de Valcendre"], isaure: ["chevalier_corbeau", "Le champion d'Isaure"], corvin: ["arbaletrier_dechu", "Corvin le Borgne"], bete: ["alpha", "La Bête de Corvin"], vieille: ["sorciere_marais", "La Couturière"] };

/* Scènes. NPC_ARC[id][scène] = variantes [condition(x) ou 0, décor, titre, texte (chaîne ou fonction), choix].
   choix = [bouton, effets, { rel, m, fate, foe }, réponse, souvenir (Archives)] */
const npcGood = x => x.rel > 0;
const NPC_ARC = {
  maelle: [
    [[0, "crypt", "La pie prise au piège", "Une jeune femme est coincée sous une dalle, un sac de bijoux volés à la main. « Je vous jure que les morts étaient d'accord. »", [
      ["Soulever la dalle", { gold: 40 }, { rel: 2, m: "free" }, "Elle s'époussette, vous lance une bague. « Maëlle. On me dit la Pie. Je vous revaudrai ça. » Votre bourse est encore à votre ceinture. De justesse.", "Vous l'avez tirée de sous une dalle."],
      ["La libérer contre son sac", { gold: 120 }, { rel: -1, m: "sac" }, "Elle vous tend le sac sans un mot. « Je n'oublie jamais un visage. Le vôtre non plus. »", "Vous avez pris son butin en échange de sa liberté."],
      ["La laisser là", {}, { rel: -2, m: "left" }, "« Ne vous pressez pas pour moi ! » Derrière vous, la dalle grince. Elle s'en sortira. Elle s'en sort toujours.", "Vous l'avez laissée sous une dalle."]]]],
    [[npcGood, "chest", "Part à deux", "Un coffre ouvert vous attend au milieu du chemin, plein à ras bord. Dessus, un mot cloué d'une plume noire et blanche : « Part à deux. M. »", [
      ["Prendre votre part", { gold: 90 }, { rel: 2, m: "half" }, "Vous laissez l'autre moitié. À l'aube, elle a disparu, et le clou avec.", "Vous avez partagé un coffre avec elle, sans la voir."],
      ["Tout prendre", { gold: 180 }, { rel: -2, m: "greed" }, "Vous videz le coffre. Quelque part au-dessus de vous, une pie jacasse. On dirait un rire. Pas un bon.", "Vous avez vidé le coffre qu'elle voulait partager."],
      ["Laisser un mot : « Dînez avec nous. »", { morale: 10 }, { rel: 3, m: "dinner" }, "Vous ne touchez pas à l'or. Au campement, une cinquième gamelle est vide au matin. Lavée.", "Vous l'avez invitée à dîner. Elle est venue."]]],
     [0, "camp", "La Pie se sert", "Au réveil, une sacoche manque. À la place, une plume noire et blanche, posée bien droite.", [
      ["La suivre", { gamble: [.6, { gold: 110 }, { light: -10 }] }, { rel: 2, m: "chase" }, "Elle vous attend, assise sur un mur. « Vous courez bien, pour des gens en armure. On est quittes ? »", "Vous l'avez poursuivie jusqu'au bout de la nuit."],
      ["Laisser filer", { light: -5 }, { rel: 1, m: "let" }, "Elle a pris le pain, pas les armes. Étrange voleuse.", "Vous l'avez laissée filer avec vos provisions."],
      ["Tendre un piège pour la nuit suivante", { gold: 70 }, { rel: -1, m: "trap" }, "Au matin, le piège s'est refermé sur un gant. Elle a laissé sa bourse, pas sa main.", "Vous lui avez tendu un piège."]]]],
    [[0, "dead", "La corde au cou", x => `Trois gardes mènent Maëlle à la potence. Elle vous voit. ${x.rel > 0 ? "« Ah, mes amis ! Dites-leur que je suis innocente. À peu près. »" : "« Vous. Évidemment. Restez donc, c'est gratuit. »"}`, [
      ["Payer sa grâce", { cost: 150 }, { rel: 3, m: "paid" }, "Les gardes comptent l'or deux fois. Maëlle, elle, ne dit rien. C'est la première fois.", "Vous avez payé sa grâce."],
      ["Couper la corde", { fight: 1 }, { rel: 4, m: "cut" }, "La corde claque. Les gardes aussi tirent l'épée. « Je prends celui de gauche ! » crie-t-elle, en partant à droite.", "Vous avez coupé la corde, l'épée à la main."],
      ["Passer votre chemin", { xp: 25 }, { rel: -4, m: "gibet" }, "Le soir, on vous raconte que la potence était vide au matin. Une plume y était nouée.", "Vous l'avez laissée monter à la potence."]]]],
    [[npcGood, "chest", "La cachette de la Pie", "Elle vous bande les yeux, puis vous les rend. Une cave, dix ans de vols rangés par couleur. « Je me range. Ou je viens avec vous. J'ai du mal à voir la différence. »", [
      ["« Viens avec nous. »", { gold: 120, loot: 1 }, { rel: 2, fate: "ally" }, "« Je préviens, je ronfle. » Elle pousse un sac vers vous. « Ma cotisation. »", "Elle a rejoint la compagnie."],
      ["« Range-toi. Tu l'as mérité. »", { gold: 260, relic: 1 }, { rel: 1, fate: "gone" }, "Elle vous laisse les clés de la cave et part les mains vides, pour voir ce que ça fait.", "Elle s'est rangée, et vous a tout laissé."]]],
     [0, "camp", "Les comptes de la Pie", "Des brigands vous encerclent. Perchée sur un mur, Maëlle balance les jambes. « Rien de personnel. Enfin, si. »", [
      ["Se battre", { fight: 1 }, { rel: -2, fate: "foe", foe: "pie" }, "« Dommage. » Elle siffle deux notes, et la nuit se remplit de lames.", "Elle a lâché sa bande sur vous."],
      ["« J'ai eu tort. »", { cost: 180 }, { rel: 5, fate: "ally" }, "Elle soupèse la bourse, longtemps. « C'est la première fois qu'on me rend quelque chose. » Elle renvoie ses hommes et reste.", "Vous vous êtes excusé. Elle est restée."]]]],
  ],
  odon: [
    [[0, "well", "Le moine qui boit", "Un gros moine est assis contre une croix, une gourde vide sur les genoux. « Le Seigneur m'a quitté. Il a emporté le vin. »", [
      ["Partager votre repas et une potion", { potionCost: 1, heal: .2 }, { rel: 2, m: "fed" }, "Il mange en pleurant, puis il bénit vos lames. Sa voix ne tremble presque plus. « Odon. Frère Odon, autrefois. »", "Vous avez partagé votre repas avec lui."],
      ["Remplir sa gourde", { morale: 6 }, { rel: 1, m: "wine" }, "« Vous êtes de braves gens. » Il boit. Il chante. Il chante très faux, mais très fort.", "Vous avez rempli sa gourde."],
      ["« Debout. C'est indigne. »", { xp: 15 }, { rel: -1, m: "shame" }, "Il se lève. Il tient droit, c'est déjà ça. « On m'a déjà dit ces mots. Juste avant de me chasser. »", "Vous lui avez fait honte."]]]],
    [[npcGood, "feast", "Une soupe pour tous", "De la fumée, une odeur d'oignon. Odon tient la louche devant trente réfugiés. « Asseyez-vous ! Il y en a pour tout le monde, si personne ne regarde au fond. »", [
      ["Manger avec eux", { heal: .35 }, { rel: 1, m: "ate" }, "Il y avait bien quelque chose au fond. Personne ne demande quoi.", "Vous avez mangé à sa table."],
      ["Payer la marmite de demain", { cost: 70, heal: .35, morale: 8 }, { rel: 3, m: "soup" }, "Il regarde l'or, puis les enfants, puis l'or. « Alors, demain, il y aura du lard. »", "Vous avez nourri ses réfugiés."],
      ["« Vous buvez encore ? »", { xp: 25 }, { rel: 2, m: "sober" }, "Il décroche sa gourde et la vide par terre, sans vous quitter des yeux. « Plus aujourd'hui. »", "Vous lui avez parlé de sa gourde. Il l'a vidée."]]],
     [0, "procession", "Le dernier rang", "Une procession de flagellants passe. Odon marche au dernier rang, un fouet neuf à la main. Il ne vous regarde pas.", [
      ["L'appeler par son nom", { morale: 6 }, { rel: 4, m: "called" }, "Il s'arrête. Le fouet tombe. La procession continue sans lui, et personne ne se retourne.", "Vous l'avez appelé par son nom."],
      ["Disperser la procession", { fight: 1 }, { rel: 2, m: "broke" }, "« Non ! Ils ne savent pas ce qu'ils font ! » Trop tard, les fouets se lèvent.", "Vous avez chargé les flagellants pour le sortir de là."],
      ["Laisser passer", { xp: 15 }, { rel: -1, m: "pass" }, "Le bruit des fouets met longtemps à disparaître.", "Vous l'avez laissé partir avec les flagellants."]]]],
    [[0, "statue", "La confession", "Odon vous attend dans une chapelle sans toit. « C'est moi qui ai ouvert les portes de Saint-Morne, la nuit de la peste. Pour les malades. Ils sont tous morts quand même. Et les autres avec. »", [
      ["« Vous avez fait ce qu'il fallait. »", { heal: .25, morale: 8 }, { rel: 2, m: "forgive" }, "Il hoche la tête. Il n'y croit pas encore. Mais il l'a entendu.", "Vous lui avez pardonné Saint-Morne."],
      ["« Alors réparez. »", { xp: 40 }, { rel: 3, m: "repair" }, "« Réparer. » Il répète le mot comme on goûte un pain. « Oui. Ça, je sais faire. »", "Vous lui avez dit de réparer."],
      ["« Des gens sont morts par votre faute. »", {}, { rel: -4, m: "blame" }, "« Je sais. Je connais tous leurs noms. » Il les récite encore quand vous partez.", "Vous l'avez accablé."]]]],
    [[npcGood, "cell", "Une prière de plus", "Odon a recousu sa robe. Sa gourde est pleine d'eau. « J'ai une place pour une prière de plus. La vôtre, si vous voulez. »", [
      ["« Marchez avec nous. »", { heal: .5 }, { rel: 2, fate: "ally" }, "« Je marche lentement, je mange beaucoup, et je prie fort. » Il a déjà son bâton à la main.", "Il marche avec la compagnie."],
      ["« Restez auprès des réfugiés. »", { relic: 1, morale: 12 }, { rel: 1, fate: "gone" }, "Il vous met dans la main la seule chose qu'il n'a jamais vendue. « Elle ne m'a pas sauvé. Vous, peut-être. »", "Il est resté auprès des réfugiés."]]],
     [0, "fire", "Le Prieur aux épines", "Odon a pris la tête des flagellants. Son sourire est effrayant de calme. « Vous m'avez montré la voie. Je vais vous la montrer aussi. »", [
      ["Tirer l'épée", { fight: 1 }, { rel: -2, fate: "foe", foe: "odon" }, "« Bien. » Il lève son fouet, et trente autres se lèvent derrière lui.", "Il s'est retourné contre vous."],
      ["Lui tendre une gourde d'eau", { potionCost: 1, morale: 10 }, { rel: 6, fate: "ally" }, "Il boit. Longtemps. Quand il rend la gourde, il pleure, et il a jeté le fouet.", "Vous lui avez tendu une gourde. Il a jeté son fouet."]]]],
  ],
  tam: [
    [[0, "child", "Un casque trop grand", "Un garçon vous suit depuis une heure, persuadé d'être discret. Son casque sonne à chaque pas. « Je ne vous suis pas. On va au même endroit. »", [
      ["Lui donner à manger", { light: -5, morale: 8 }, { rel: 2, m: "fed" }, "Il mange comme on se bat. « Moi c'est Tam. Le casque est à mon père. Il va revenir le chercher. »", "Vous l'avez nourri."],
      ["« File au Bastion. Dis que tu viens de notre part. »", { xp: 15 }, { rel: 2, m: "sent" }, "Il part en courant, revient, demande où c'est, repart en courant.", "Vous l'avez envoyé au Bastion."],
      ["Le chasser", {}, { rel: -2, m: "away" }, "Le bruit du casque s'éloigne. Puis on ne l'entend plus, et c'est pire.", "Vous l'avez chassé."]]]],
    [[npcGood, "bridge", "La besace", "Tam a couru toute la matinée pour vous rattraper, une besace serrée contre lui. « Vous aviez oublié ça ! » Vous n'aviez rien oublié.", [
      ["Le remercier", { potion: 1 }, { rel: 1, m: "thanks" }, "Il rougit jusqu'aux oreilles. On ne le voit pas, à cause du casque, mais on le devine.", "Il vous a apporté une besace. Vous l'avez remercié."],
      ["« C'est dangereux. Ne recommence pas. »", { potion: 1 }, { rel: 1, m: "scold" }, "Il baisse le nez. Puis il demande, tout bas, si la besace était bien rangée.", "Vous l'avez grondé, pour son bien."],
      ["Lui apprendre à lire la carte", { light: 15 }, { rel: 2, m: "map" }, "En une heure, il trouve un raccourci que personne n'avait vu.", "Vous lui avez appris à lire une carte."]]],
     [0, "snow", "Des pas dans la boue", "De petites traces, un quignon de pain, un casque posé sur un piquet. Il ne peut pas être allé bien loin.", [
      ["Le chercher", { light: -12 }, { rel: 5, m: "found" }, "Vous le trouvez dans un arbre creux, trempé. Il ne dit rien. Il vous prend la main.", "Vous l'avez cherché, et trouvé."],
      ["Laisser des vivres près du casque", { potionCost: 1 }, { rel: 3, m: "food" }, "Au retour, les vivres ont disparu. Le casque aussi. À la place, un caillou bien rond.", "Vous lui avez laissé des vivres."],
      ["Continuer", { xp: 15 }, { rel: -1, m: "left" }, "Vous vous retournez deux fois. Le casque n'a pas bougé.", "Vous avez passé votre chemin."]]]],
    [[0, "camp", "La question de Tam", "Il est assis près du feu, les genoux sous le menton. « Est-ce que vous allez mourir ? Ici, tout le monde meurt. »", [
      ["« Pas ce soir. »", { morale: 14 }, { rel: 2, m: "tonight" }, "« Et demain ? » « Demain non plus. » Il a l'air de tenir un registre.", "Vous lui avez promis de ne pas mourir ce soir-là."],
      ["« Peut-être. Alors on fait attention. »", { xp: 40 }, { rel: 3, m: "honest" }, "Il réfléchit longtemps. « Alors je ferai attention aussi. » Il se met à compter les torches.", "Vous lui avez dit la vérité."],
      ["Parler d'autre chose", { light: 5 }, { rel: -1, m: "dodge" }, "Il écoute poliment. Il a très bien compris.", "Vous avez changé de sujet."]]]],
    [[npcGood, "library", "Tam a grandi", "Le casque lui va presque. Il vous tend un cahier. « J'ai compté les torches, les potions, et les noms. Tous les noms. Personne ne le faisait. »", [
      ["Le nommer intendant", { potion: 1, light: 20 }, { rel: 2, fate: "ally" }, "Il se tient très droit. Le casque glisse. Il se tient très droit quand même.", "Il est l'intendant de la compagnie."],
      ["L'envoyer étudier au sud, loin d'ici", { relic: 1, morale: 15 }, { rel: 1, fate: "gone" }, "Il vous laisse le casque. « Gardez-le-moi. Je reviendrai le chercher. »", "Il étudie au sud. Son casque vous attend au Bastion."]]],
     [0, "bridge", "La caravane du sud", "Une caravane part vers le sud. Tam est assis à l'arrière, le casque sur les genoux. Il vous a vus.", [
      ["Lui faire signe", { morale: 12 }, { rel: 2, fate: "gone" }, "Il hésite, puis il lève le casque à bout de bras, aussi haut qu'il peut.", "Il est parti au sud avec une caravane."],
      ["« Reste. On a besoin de toi. »", { light: -5 }, { rel: 5, fate: "ally" }, "Il saute avant que la charrette ne s'arrête. Le casque roule jusqu'à vos pieds.", "Vous l'avez rattrapé. Il est resté."]]]],
  ],
  isaure: [
    [[0, "grave", "La dame en deuil", "Une femme en velours déchiré creuse la terre avec un chandelier d'argent. « Isaure de Valcendre. Je cherche mon frère. Aidez-moi, ou écartez-vous. »", [
      ["Creuser avec elle", { mat: 6 }, { rel: 1, m: "dig" }, "Vous trouvez un gant aux armes de Valcendre. Vide. Elle le serre contre elle. « Il est vivant. »", "Vous avez creusé à ses côtés."],
      ["Lui offrir une escorte", { light: -8, xp: 20 }, { rel: 2, m: "escort" }, "Elle ne dit pas merci. Elle vous prête sa lanterne, ce qui, chez les Valcendre, revient au même.", "Vous l'avez escortée jusqu'à la route."],
      ["« Que valent ces bijoux ? »", { gold: 120 }, { rel: -2, m: "jewel" }, "Elle détache sa broche et la laisse tomber à vos pieds. « Ramassez. »", "Vous lui avez pris ses bijoux."]]]],
    [[0, "library", "Le journal d'Aubin", "Un journal, relié aux armes de Valcendre. Aubin n'est pas mort : il a goûté au mal, et il a aimé ça. Isaure entre derrière vous. « Qu'avez-vous trouvé ? »", [
      ["Lui donner le journal", { morale: -5 }, { rel: 3, m: "truth" }, "Elle lit tout, debout, sans s'appuyer au mur. « Merci. Personne d'autre ne me l'aurait donné. »", "Vous lui avez dit la vérité sur son frère."],
      ["« Rien. Rentrez chez vous. »", { xp: 30 }, { rel: 0, m: "lie" }, "Elle vous croit. C'est pire.", "Vous lui avez menti sur son frère."],
      ["Jeter le journal au feu", { buff: 1 }, { rel: -3, m: "burn" }, "Les pages se tordent. Elle a le temps de lire son nom, sur la dernière.", "Vous avez brûlé le journal sous ses yeux."]]]],
    [[0, "throne", "Aubin", x => `Dans la cour, une bête en armure lèche une lame. À sa ceinture, le second gant. Isaure a tiré son épée. ${x.m.truth ? "« Je sais ce qu'il est. Aidez-moi. »" : x.m.lie || x.m.burn ? "« Vous saviez. » Sa voix est très calme." : "« C'est lui. Mon Dieu, c'est lui. »"}`, [
      ["L'affronter à ses côtés", { fight: 1 }, { rel: 3, m: "kill", foe: "aubin" }, "Elle frappe la première. La bête a son regard, et ses yeux.", "Vous avez affronté son frère ensemble."],
      ["La laisser lui parler", { gamble: [.6, { relic: 1 }, { hurt: .15 }] }, { rel: 2, m: "talk" }, "Elle avance, sans arme, en chantant quelque chose d'ancien. La bête baisse la tête. Puis elle s'enfuit dans la nuit.", "Vous l'avez laissée parler à son frère."],
      ["L'emmener de force", { xp: 30 }, { rel: -3, m: "drag" }, "Elle se débat, puis plus du tout. Elle ne vous adressera pas la parole de la route.", "Vous l'avez arrachée à son frère."]]]],
    [[npcGood, "throne", "La dernière des Valcendre", "Isaure a coupé sa mèche blanche. « Mon frère ne reviendra pas. Valcendre non plus. J'ai encore une épée, et une dette. »", [
      ["« Votre place est ici. »", { loot: 1, xp: 40 }, { rel: 2, fate: "ally" }, "Elle plante l'étendard de Valcendre à côté du vôtre. Un peu plus bas. Elle a insisté.", "Elle combat sous votre étendard."],
      ["« Rebâtissez Valcendre. »", { gold: 200, relic: 1 }, { rel: 1, fate: "gone" }, "« Alors il y aura une chambre pour chacun de vous. » Elle ne plaisante jamais.", "Elle rebâtit Valcendre. Une chambre vous y attend."]]],
     [0, "throne", "Le procès", "Des chevaliers aux armes de Valcendre barrent la route. Isaure lit une liste, à voix haute. Tout y est. Tout est vrai.", [
      ["Relever le gant", { fight: 1 }, { rel: -2, fate: "foe", foe: "isaure" }, "« Que l'acier tranche, alors. » Un géant à tête de corbeau s'avance pour elle.", "Elle vous a opposé son champion."],
      ["Mettre un genou à terre", { cost: 200, morale: -8 }, { rel: 6, fate: "ally" }, "Un long silence. Elle déchire la liste en deux. « Relevez-vous. J'ai besoin de gens qui savent faire ça. »", "Vous avez mis un genou à terre. Elle a déchiré la liste."]]]],
  ],
  corvin: [
    [[0, "beast", "Le chasseur borgne", "Un homme recharge son arbalète, assis sur un ours mort. Un œil vous mesure. L'autre est sous un bandeau. « Corvin. Vous marchez sur mon contrat. »", [
      ["Partager la prime", { gold: 70 }, { rel: 2, m: "share" }, "Il coupe la bourse en deux, au jugé. Les moitiés sont exactes. « On se recroisera. C'est petit, la fin du monde. »", "Vous avez partagé une prime avec lui."],
      ["« Le premier arrivé se sert. »", { gold: 140 }, { rel: -2, m: "race" }, "Il vous regarde prendre l'or. Il compte, lui aussi. Mais pas l'or.", "Vous lui avez soufflé sa prime."],
      ["Le défier au tir", { cost: 40, gamble: [.5, { gold: 150 }, { xp: 20 }] }, { rel: 1, m: "duel" }, "Il crache par terre, mais il sourit. « Pas mal, pour des gens qui ont deux yeux. »", "Vous l'avez défié au tir."]]]],
    [[0, "lanterns", "Un contrat à votre nom", x => `Corvin déplie un parchemin. Votre blason y est dessiné, très ressemblant. « On m'offre cher pour vous. ${x.rel > 0 ? "J'ai pensé que ça vous ferait plaisir de le savoir. »" : "Rien de personnel, vous comprenez. »"}`, [
      ["Racheter le contrat", { cost: 130 }, { rel: 3, m: "bought" }, "Il empoche l'or et vous tend le parchemin. « Gardez-le. Encadré, ça fait très bien. »", "Vous avez racheté le contrat mis sur votre tête."],
      ["« Qui a payé ? »", { xp: 40 }, { rel: 1, m: "who" }, "« Quelqu'un qui porte une couronne, et pas de visage. » Il déchire la moitié du parchemin. « Pour l'autre moitié, je réfléchis. »", "Vous lui avez demandé qui voulait votre tête."],
      ["Tirer les premiers", { fight: 1 }, { rel: -4, m: "shot" }, "Le carreau se plante là où était sa tête. La sienne n'y est plus. Ses chiens, si.", "Vous avez tiré les premiers."]]]],
    [[0, "forest", "Une proie commune", "Une empreinte large comme un bouclier. Corvin y a posé un genou, du sang plein la manche. « Elle a eu mon chien. Je la veux. »", [
      ["Traquer la bête avec lui", { fight: 1 }, { rel: 3, m: "hunt", foe: "bete" }, "« Je tire, vous courez. » Il sourit pour la première fois. Ce n'est pas rassurant.", "Vous avez traqué ensemble la bête qui avait tué son chien."],
      ["Le soigner d'abord", { potionCost: 1 }, { rel: 3, m: "heal" }, "Il se laisse faire en regardant ailleurs. « Il s'appelait Rustre. Le chien. »", "Vous avez soigné son bras."],
      ["Lui laisser la bête", { xp: 30 }, { rel: -1, m: "leave" }, "« Oui. Ça vaut mieux. » Il s'enfonce seul entre les arbres.", "Vous l'avez laissé chasser seul."]]]],
    [[npcGood, "fire", "Le dernier contrat", "Corvin jette son carnet de contrats au feu, page par page. « Il me reste un carreau. Dites-moi où viser. »", [
      ["« Devant nous. »", { gold: 150, xp: 40 }, { rel: 2, fate: "ally" }, "« C'est vague. Mais j'ai vu pire. » Il s'installe un peu à l'écart du feu. Pas très loin.", "Il chasse pour la compagnie."],
      ["« Nulle part. Rentre chez toi. »", { relic: 1, gold: 150 }, { rel: 1, fate: "gone" }, "Il pose l'arbalète, la reprend, la repose. « Il y avait un étang », dit-il. Puis il s'en va.", "Il a raccroché son arbalète, près d'un étang."]]],
     [0, "bridge", "L'embuscade", "Un carreau se plante entre vos pieds. « Le suivant sera pour vous. Le contrat tient toujours. » La voix de Corvin vient de partout.", [
      ["L'affronter", { fight: 1 }, { rel: -2, fate: "foe", foe: "corvin" }, "« Enfin. » Il sort de l'ombre, l'arbalète à l'épaule. Il a l'air presque soulagé.", "Il a voulu honorer son contrat."],
      ["Poser les armes, et la bourse", { cost: 220 }, { rel: 5, fate: "ally" }, "Un très long silence. « Personne n'avait jamais posé les armes. » Il descend de son perchoir. « Vous êtes fous. Il vous faut quelqu'un. »", "Vous avez posé les armes. Il est descendu vous rejoindre."]]]],
  ],
  vieille: [
    [[0, "mirror", "La couturière aux yeux clos", "Une très vieille femme coud dans le noir. Ses paupières sont fermées d'un fil rouge. « Un fil de toi, un fil de moi. Qu'est-ce que je répare ? »", [
      ["« Nos blessures. »", { heal: .6 }, { rel: 1, m: "debt" }, "L'aiguille ne fait pas mal. C'est le fil, qu'on sent. Il est chaud.", "Elle a recousu vos plaies. À crédit."],
      ["« Nos armes. »", { upgrade: 1 }, { rel: 1, m: "debt" }, "Elle reprise l'acier comme une chaussette. « Le prix ? Plus tard. C'est toujours plus tard. »", "Elle a reprisé votre acier. À crédit."],
      ["« Rien. »", { xp: 25 }, { rel: -1, m: "no" }, "« Tu reviendras. Les trous s'agrandissent. »", "Vous avez refusé son fil."]]]],
    [[x => x.m.debt, "moon", "Le prix du fil", "Elle est assise au milieu de la route, comme si la route était à elle. « J'ai recousu. Je viens tirer le fil. »", [
      ["Payer en or", { cost: 150 }, { rel: 2, m: "payg" }, "Elle pèse les pièces à l'oreille. « Le compte y est. Vous êtes rares, ceux du compte juste. »", "Vous avez payé votre dette en or."],
      ["Lui céder un objet", { lootLose: 1 }, { rel: 2, m: "payo" }, "Elle le défait maille par maille, même l'acier, et range le fil dans sa manche.", "Vous avez payé votre dette d'un objet."],
      ["« Nous ne vous devons rien. »", { curse: 1 }, { rel: -4, m: "refuse" }, "« Ah. » Elle tire, très doucement, sur quelque chose que vous ne voyez pas.", "Vous avez nié votre dette."]]],
     [0, "lanterns", "Toujours ce trou", "Elle est assise au milieu de la route, comme si la route était à elle. « Toujours ce trou. On voit le jour au travers. »", [
      ["Accepter un point de couture", { heal: .5 }, { rel: 2, m: "late" }, "Trois points, un nœud. « Voilà. Celui-là est gratuit. Il était drôle. »", "Vous avez fini par accepter un point de couture."],
      ["« Qui vous a cousu les yeux ? »", { xp: 40 }, { rel: 3, m: "ask" }, "« Moi. J'avais tout vu. » L'aiguille ne s'est pas arrêtée une seule fois.", "Vous lui avez demandé qui lui avait cousu les yeux."],
      ["Contourner", { light: -5 }, { rel: -1, m: "around" }, "Vous faites un détour d'une heure. Elle est déjà là, de l'autre côté, et ne dit rien.", "Vous avez fait un détour pour l'éviter."]]]],
    [[0, "dungeon", "Le fil rouge", "Un fil rouge court au sol, de mur en mur. Au bout, la Vieille est tombée, ses aiguilles brisées autour d'elle. « Eh bien. Personne ne recoud la couturière. »", [
      ["La porter jusqu'au feu", { light: -12 }, { rel: 4, m: "carry" }, "Elle ne pèse rien. Elle fredonne tout le chemin, une berceuse que chacun de vous croit reconnaître.", "Vous l'avez portée jusqu'au feu."],
      ["Ramasser les aiguilles d'os", { trinket: 1 }, { rel: -3, m: "needles" }, "Elle vous entend compter. « Il en manque une », dit-elle. Il en manque une.", "Vous lui avez pris ses aiguilles."],
      ["Couper le fil", { gamble: [.5, { relic: 1 }, { curse: 1 }] }, { rel: -1, m: "cut" }, "Il résiste plus qu'un câble. Quand il cède, quelqu'un, très loin, pousse un soupir.", "Vous avez coupé son fil rouge."]]]],
    [[npcGood, "mirror", "La dernière couture", "« J'ai gardé un fil pour chacun de vous. Je peux les nouer ensemble. On tient mieux, noués. »", [
      ["« Nouez-les. »", { heal: .5, xp: 50 }, { rel: 2, fate: "ally" }, "Vous ne sentez rien. Mais ce soir-là, quand l'un de vous rit, les quatre l'entendent avant le bruit.", "Elle a noué vos fils ensemble."],
      ["« Gardez ce fil pour vous. »", { relic: 1, trinket: 1 }, { rel: 1, fate: "gone" }, "Elle reste bouche ouverte. Puis elle défait, un à un, les points de ses paupières. « Tiens. Il fait jour. »", "Elle a gardé le fil, et rouvert les yeux."]]],
     [0, "grave", "Ce qu'elle a cousu", "Elle a ramassé, derrière vous, ce que vous aviez tué. Elle a cousu tout ça ensemble. « Vous m'avez fourni le tissu. »", [
      ["Se battre", { fight: 1 }, { rel: -2, fate: "foe", foe: "vieille" }, "Quelque chose se lève. Puis autre chose. « Attention aux coutures », dit-elle.", "Elle a lâché sur vous ce qu'elle avait cousu."],
      ["Lui rendre ce qu'on lui doit", { cost: 250 }, { rel: 6, fate: "ally" }, "Elle fait un nœud, coupe le fil avec ses dents. « Voilà. Soldé. » Les choses cousues se recouchent, l'une après l'autre.", "Vous avez soldé votre dette. Elle a noué vos fils."]]]],
  ],
};
// ce que fait un allié, une fois par expédition, au 3e tour face à un gardien : [phrase, effet affiché, action(B, gardien, ev)]
const NPC_HELP = {
  maelle: ["« Regardez, il a une bourse ! »", "détrousse le gardien et l'expose", (B, b, ev) => { addSt(B, b, b, { k: "vuln", v: .15, t: 3, ch: 1 }, ev); if (S.run) S.run.gold += evAmt(S.run, 60); }],
  odon: ["« Debout, mes enfants. Pas encore. »", "soigne toute la compagnie", (B, b, ev) => { for (const h of B.heroes.filter(alive)) healUnit(B, null, h, h.hpMax * .2, ev); }],
  tam: ["« Vous aviez oublié ça ! »", "apporte une potion et ravive le courage", (B, b, ev) => { if (S.run) S.run.potions = (S.run.potions || 0) + 1; if (B.potions != null) B.potions++; const l = B.heroes.filter(alive).sort((a, c) => a.hp / a.hpMax - c.hp / c.hpMax)[0]; if (l) healUnit(B, null, l, l.hpMax * .3, ev); }],
  isaure: ["« Valcendre, à moi ! »", "couvre toute la compagnie d'un bouclier", (B, b, ev) => { for (const h of B.heroes.filter(alive)) addSt(B, h, h, { k: "shield", v: .15, t: 3 }, ev); }],
  corvin: ["« Ne bougez plus. »", "un carreau dans la gorge du gardien", (B, b, ev) => { const d = Math.round(b.hpMax * .06); b.hp = Math.max(1, b.hp - d); ev.push({ k: "npcdmg", u: b.uid, v: d }); }],
  vieille: ["« Un point. Rien qu'un. »", "coud l'ombre du gardien au sol : étourdi", (B, b, ev) => { addSt(B, b, b, { k: "stun", t: 1, ch: 1 }, ev); }],
};
// au Bastion, les alliés ont aussi leur mot à dire
const NPC_SAY = {
  maelle: ["J'ai compté l'or. Deux fois. Il n'en manque presque pas.", "La serrure de la Forge ? Un enfant l'ouvrirait. Je l'ai fait changer.", "Je n'ai rien volé aujourd'hui. Demandez-moi pourquoi. Non, ne demandez pas.", "Votre blason brille. Je connais quelqu'un qui en donnerait cher. Moi."],
  odon: ["J'ai prié pour vous. Longtemps. Il y avait beaucoup à dire.", "La soupe est prête ! Ne regardez pas au fond.", "Cent douze jours sans une goutte. Je les compte comme des perles.", "Les cloches sonnent de nouveau. C'est moi. Je m'excuse pour le rythme."],
  tam: ["Il reste assez de torches. J'ai vérifié. Trois fois.", "J'ai appris un mot nouveau : « intendant ». C'est moi.", "Le casque tient mieux avec un bonnet dessous.", "J'ai écrit vos noms dans le cahier. En grand."],
  isaure: ["Tenez-vous droit. On vous regarde.", "À Valcendre, on dînait à huit heures. Ici, on dîne quand on rentre.", "Votre garde baisse à gauche. Je dis cela par amitié.", "J'ai fait recoudre l'étendard. Il était honteux."],
  corvin: ["Je n'ai pas dormi. Je ne dors pas. Je surveille.", "Il y a un chien, près de la porte. Il n'est pas à moi. Je lui ai donné un nom.", "Quelqu'un a encore mis votre tête à prix. C'est flatteur, le montant.", "Un œil suffit. On vise mieux, on voit moins de bêtises."],
  vieille: ["Il y a un accroc dans demain. Je m'en occupe.", "Vos fils tiennent. Ne tirez pas dessus.", "Quelqu'un ici pense à partir. Il ne partira pas. J'ai fait un double nœud.", "Apportez-moi du fil rouge. Non, pas du fil. Vous verrez."],
};

const npcSt = id => (S.npc = S.npc || {})[id] || { st: 0, rel: 0, m: {}, log: [], next: 0 };
// variante d'une scène selon l'histoire vécue ; les scènes déjà jouées gardent la leur (log)
function npcVar(id, s, x) { const L = NPC_ARC[id][s]; for (let i = 0; i < L.length; i++) if (!L[i][0] || L[i][0](x)) return i; return L.length - 1; }
// chaque scène est aussi un évènement ordinaire (même format, mêmes effets) : la carte, la sauvegarde et les bots n'y voient pas de différence
for (const id of NPC_IDS) NPC_ARC[id].forEach((L, s) => L.forEach((V, v) => { const [, art, n, t, ch] = V;
  EVENTS.push({ id: `npc_${id}_${s}${v}`, npc: id, sc: s, va: v, art, n, get t() { let x = { rel: 1, m: {} }; try { if (S) x = npcSt(id); } catch (e) { } return typeof t === "function" ? t(x) : t; }, ch: ch.map(c => { const fx = Object.assign({}, c[1]); return { n: c[0], fx, x: c[2], r: c[3], l: c[4] }; }) }); }));
const npcEv = evId => /^npc_/.test(evId || "") ? EVENTS.find(e => e.id === evId) : null;
// chapitre le plus avancé (0 à 19) : ouvre les scènes, quelle que soit la destination du jour
function npcReach() { let r = 0; REGIONS.forEach((R, i) => { if (R.id !== "abime" && (i === 0 || (S.prog[R.id] && S.prog[R.id].clears) || regionUnlocked(R.id))) r = Math.max(r, i); }); return r; }
function npcReady() { const runs = S.stats && S.stats.runs || 0, reach = npcReach(), open = NPC_IDS.filter(id => { const x = npcSt(id); return x.st > 0 && !x.fate; }).length;
  return NPC_IDS.filter(id => { const x = npcSt(id); return !x.fate && x.st < NPC_ARC[id].length && runs >= (x.next || 0) && reach >= NPCS[id].ch[x.st] && (x.st > 0 || open < 3); }); }
const npcAuto = run => !!(run && (run.flash || run.autoMap || S.repeat && S.repeat.n) || S && S.opts && S.opts.autoMap && typeof seriesOpen === "function" && seriesOpen());
// une scène par expédition au plus ; la toute première rencontre est certaine dès la deuxième expédition, ensuite la chance monte tant que rien n'arrive
function npcPick(run) { if (!run || run.npcDone || run.special || !S || (S.stats.runs || 0) < 1 || npcAuto(run)) return null; const L = npcReady(); if (!L.length) return null;
  if (S.npcDue && L.includes(S.npcDue)) { const id = S.npcDue, x = npcSt(id); S.npcDue = null; return `npc_${id}_${x.st}${npcVar(id, x.st, x)}`; } // annoncé au bilan : il tient parole
  const first = !Object.keys(S.npc || {}).length; if (!first && rnd() > .5 + .25 * (S.npcMiss || 0)) return null;
  const old = L.filter(id => npcSt(id).st > 0), id = old.length && rnd() < .7 ? old.sort((a, b) => (npcSt(a).next || 0) - (npcSt(b).next || 0))[0] : L.find(i => !npcSt(i).st) || L[0]; // les nouveaux venus arrivent dans l'ordre
  const x = npcSt(id); return `npc_${id}_${x.st}${npcVar(id, x.st, x)}`; }
{ const pe = pickEvent; pickEvent = function (run) { try { const k = npcPick(run); if (k) { run.npcDone = 1; S.npcMiss = 0; return k; } } catch (e) { } return pe.apply(this, arguments); }; }
{ const er = endRun; endRun = function () { const run = S && S.run, res = er.apply(this, arguments); try { if (run && !run.npcDone && !npcAuto(run) && !run.special && npcReady().length) S.npcMiss = Math.min(2, (S.npcMiss || 0) + 1); if (run && res && run.npcMet) res.npc = run.npcMet;
    if (run && !npcAuto(run)) { const L = npcReady().filter(id => npcSt(id).st > 0); if (S.npcDue && !L.includes(S.npcDue)) S.npcDue = null; if (!S.npcDue && L.length && rnd() < .7) S.npcDue = L.sort((a, b) => (npcSt(a).next || 0) - (npcSt(b).next || 0))[0]; } } catch (e) { } return res; }; }
{ const re = resolveEvent; resolveEvent = function (run, evId, ci) { const r = re.apply(this, arguments), E = npcEv(evId); if (!E) return r; const C = E.ch[ci];
    if (r.text.length === 1 && /pas assez d'or/.test(r.text[0])) return r;
    const o = npcSt(E.npc), x = S.npc[E.npc] = { st: E.sc + 1, rel: clamp(o.rel + (C.x.rel || 0), -9, 9), m: Object.assign({}, o.m), log: o.log.concat([[E.sc, E.va, ci]]), next: (S.stats.runs || 0) + 2, fate: C.x.fate || o.fate };
    if (C.x.m) x.m[C.x.m] = 1; if (C.x.foe) run.npcFoe = C.x.foe; run.npcMet = [E.npc, C.x.rel || 0, C.x.fate || ""]; r.npc = E.npc; r.say = C.r; r.rel = C.x.rel || 0; r.fate = C.x.fate || "";
    r.text = r.text.filter(t => t !== "Vous poursuivez votre route."); return r; }; }

// ennemi nommé : il prend la tête du combat suivant (hors gardien), à la force d'une élite du chapitre ; sa défaite rapporte une prime et un objet Épique
{ const nb = newBattle; newBattle = function (heroes, enemyKeys, opt = {}) { const B = nb.apply(this, arguments);
    try { const run = S && S.run, F = run && run.npcFoe && NPC_FOES[run.npcFoe]; if (F && B.enemies.length && !B.enemies.some(e => e.boss) && MONSTERS[F[0]]) { const R = regionById(run.region), ref = R && [].concat(R.elite || [])[0], f = ref && monNorm(F[0], ref) || { hp: 1, dmg: 1 }, m = monUnit(F[0], runLevel(run, null) + 1, B.mods || {});
        m.hpMax = m.hp = Math.max(10, Math.round(m.hpMax * (f.hp || 1))); m.dmgLo = Math.max(1, m.dmgLo * (f.dmg || 1)); m.dmgHi = Math.max(2, m.dmgHi * (f.dmg || 1)); m.name = F[1]; m.npcFoe = run.npcFoe; m.elite = true; B.enemies[0] = m; B.npcFoe = run.npcFoe; } } catch (e) { } return B; }; }
{ const ab = afterBattle; afterBattle = function (run, B) { const r = ab.apply(this, arguments); try { if (run && B && B.npcFoe && (B.dead || []).some(e => e.npcFoe)) { run.npcKill = B.npcFoe; run.npcFoe = null; } } catch (e) { } return r; }; }
{ const gr = grantReward; grantReward = function (run, R) { const K = run && run.npcKill; if (K && R) { run.npcKill = null; const lvl = runLevel(run, null), g = Math.round(100 + lvl * 20); R.npcFoe = { k: K, gold: g }; R.gold = (R.gold || 0) + g; (R.loot = R.loot || []).push(lootGear(lvl, .3, null, 3)); } return gr.apply(this, arguments); }; }

// un allié surgit au 3e tour face à un gardien, une fois par expédition
const npcAllies = () => S && S.npc ? NPC_IDS.filter(id => S.npc[id] && S.npc[id].fate === "ally") : [];
{ const sr = startRound; startRound = function (B) { const r = sr.apply(this, arguments);
    try { const run = S && S.run; if (!run || run.npcHelp || B.round !== 3) return r; const b = B.enemies.find(e => alive(e) && e.boss), A = b && npcAllies(); if (!A || !A.length) return r;
      const id = A[Math.floor(rnd() * A.length)], ev = []; run.npcHelp = id; NPC_HELP[id][2](B, b, ev); B.npcCut = { id, ev }; } catch (e) { } return r; }; }
