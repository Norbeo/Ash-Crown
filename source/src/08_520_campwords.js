/* AU COIN DU FEU (1er janv. 2027) : ce que se disent les héros pendant une halte.
   campWords(run) rend { k, L: [[héros, texte], …] } : un court échange entre deux héros encore debout, choisi selon ce qu'ils vivent
   (un des leurs est tombé, une plaie, le stress, une amitié, un souvenir, leur métier, le chapitre, le compagnon). Jamais deux fois le même avant longtemps (S.campHeard).
   Écriture : a et b parlent à tour de rôle ; {a} {b} prénoms, {x} héros tombé, {p} compagnon, {n} nombre de héros, {a?m|f} accord selon le sexe du héros a. Test : node test/camp.js */
const CAMP_BY_REG = {
  bourg: [["Ils ont peint des croix sur les portes. Même sur celle du puits.", "Surtout sur celle du puits."], ["Tu entends tousser, toi aussi ?", "Ça vient de la cave. On ne descend pas.", "Le docteur, si. Toutes les nuits."]],
  foret: [["J'ai compté les pendus. J'ai arrêté à cent.", "Eux aussi comptaient. À l'envers."], ["Le bois d'ici brûle mal.", "Il n'aime pas mourir deux fois."]],
  catacombes: [["Dix mille moines là-dessous, et pas un ne ronfle.", "C'est bien ce qui m'empêche de dormir."], ["Qui a allumé les cierges, au fond ?", "Pas nous.", "Alors parlons bas."]],
  marais: [["Ne bois pas l'eau.", "Je n'ai pas soif.", "Elle, si."], ["Mes bottes sont pleines.", "D'eau ?", "J'ai préféré ne pas regarder."]],
  citadelle: [["Cent ans que ce trône brûle. Qui apporte le bois ?", "Les rois. Un par un."], ["La cendre tombe comme de la neige.", "Ne tire pas la langue. C'était quelqu'un."]],
  terres: [["On pouvait se passer de feu, ce soir. Le sol est chaud.", "Le feu, c'est pour voir venir."], ["Le Cardinal bénit ses bûchers, paraît-il.", "Et qui bénit le Cardinal ?", "Personne n'a osé demander."]],
  cimes: [["Si je m'endors, secoue-moi.", "Et si tu ne te réveilles pas ?", "Alors éloigne-toi. Vite."], ["J'ai salué un homme assis au bord du chemin.", "Et alors ?", "Il y est assis depuis trente hivers. Il a répondu."]],
  cite: [["Les cloches ont encore sonné.", "Nous sommes sous un lac.", "Je sais."], ["Tout est resté sur les tables. Les assiettes, le pain.", "Et les gens ?", "Aux fenêtres."]],
  mines: [["J'ai trouvé une lampe allumée, au fond.", "Il reste un mineur ?", "Il reste une lampe."], ["Ce bruit de marteau…", "C'est la montagne.", "Une montagne ne s'arrête pas pour reprendre son souffle."]],
  trone: [["J'ai failli m'asseoir dessus. Juste pour rire.", "Tu as bien fait de ne pas rire."], ["Sur tous ces portraits, on a gratté les yeux.", "Pour qu'ils ne voient plus ?", "Pour qu'on ne voie pas ce qu'ils ont vu."]],
  racines: [["Les racines ont bougé.", "Le vent.", "Sous terre ?"], ["Ne plante pas ta lame dans le sol.", "Pourquoi ?", "La dernière fois, il a saigné."]],
  sel: [["Ma gourde est vide.", "La mienne aussi.", "Alors parlons de la pluie."], ["La statue, là-bas. Elle regardait de l'autre côté, tout à l'heure.", "Elle a dû entendre ton ventre."]],
  pendus: [["Les cordes sont neuves, là-haut.", "Quelqu'un s'en occupe.", "Quelqu'un attend."], ["Il y a {n} potences vides au sommet.", "Et nous sommes {n}.", "J'espérais que tu ne compterais pas."]],
  monastere: [["Ils prient encore, en bas. Tu les entends ?", "Non.", "Moi non plus. Depuis une heure."], ["Ce moine a fait vœu de silence.", "Il te l'a dit ?", "Il l'a gravé. Avec l'ongle."]],
  echo: [["Bonne nuit.", "Bonne nuit.", "Je n'ai rien dit."], ["Combien sommes-nous autour du feu ?", "{n}.", "Recompte."]],
  mer_cendres: [["Un navire est passé, pendant mon tour de garde.", "Il a vu notre feu ?", "Il a baissé son pavillon."], ["J'ai de la cendre jusque dans les dents.", "Cuisine du bord."]],
  cathedrale: [["J'ai le vertige.", "Tu es {a?assis|assise}.", "Justement. Au plafond."], ["J'ai fait une prière. Elle est tombée.", "Où ça ?", "Quelqu'un l'a ramassée."]],
  jardin_os: [["Il y a une plate-bande fraîche, derrière. À ma taille.", "Simple hasard.", "Mon nom est sur l'étiquette."], ["Ces fleurs sentent bon.", "Ce sont des vertèbres.", "J'ai dit ce que j'ai dit."]],
  faille: [["Une étoile est tombée près du camp.", "Fais un vœu.", "Elle en a fait un, elle."], ["D'ici, on voit le ciel d'en dessous.", "Et lui, il nous voit ?", "Il ne regarde que nous."]],
  coeur: [["Ça bat.", "Ton cœur ?", "Non. Le mien s'est calé dessus."], ["Si on en revient, je dors une semaine.", "Si on en revient, je paie la chambre."]],
  abime: [["Nous sommes descendus de combien ?", "Assez pour que la lumière renonce."], ["Il y a des marques sur le mur. Des jours, je crois.", "Combien ?", "Elles continuent plus bas."]],
};
// a exerce ce métier
const CAMP_BY_CLS = {
  templier: [["Mon ordre comptait deux cents épées.", "Et maintenant ?", "Il compte sur moi."], ["J'ai prié pour ceux d'en face.", "Pour eux ? Pourquoi ?", "Nous, nous avons des boucliers."]],
  revenant: [["Tu veux savoir ce que ça fait, de mourir.", "Je n'ai rien demandé.", "C'est froid. Puis c'est long. Puis on s'ennuie."], ["Dormez. Je garde mon tour et les vôtres.", "Pratique, un mort.", "De mon vivant, on me le disait moins."]],
  pretresse: [["L'aube viendra. Elle est toujours venue.", "Et si elle ne vient pas ?", "Nous irons la chercher."], ["Mes mains brillent encore.", "Tu as trop donné, aujourd'hui.", "Il en reste un peu. Approche."]],
  sorciere: [["La soupe est prête.", "Qu'est-ce qu'il y a dedans ?", "Tu veux dormir, ou tu veux savoir ?"], ["Un crapaud vient de me dire que nous allons survivre.", "Il s'y connaît ?", "Il a survécu à la soupe."]],
  menestrel: [["J'ai trouvé une rime à ton nom.", "Laquelle ?", "Attendons la fin du voyage. Je ne voudrais pas la gâcher."], ["Alors, cette chanson ?", "Joue plutôt quelque chose de gai.", "C'était gai."]],
  berserker: [["J'ai eu peur, tout à l'heure.", "Toi ?", "Ça fait partie de l'élan."], ["J'ai perdu ma colère.", "Depuis quand ?", "Depuis le dîner. Elle va revenir."]],
  ombre: [["Le camp est monté ? Bien.", "Et toi, où étais-tu ?", "Derrière toi."], ["J'ai compté les sorties.", "Nous venons de nous asseoir.", "Il y en a trois. Et demie."]],
  arbaletriere: [["À cent pas, sans vent, je touche une pièce.", "Et avec du vent ?", "Je touche celui qui la tient."], ["Oui, je parle à mon arbalète.", "Je n'ai rien dit.", "Elle non plus. C'est ce que j'aime chez elle."]],
  pyromancien: [["J'ai allumé le feu.", "On avait dit un petit feu.", "C'est un petit feu."], ["Regarde, mes sourcils repoussent.", "Ne t'y attache pas."]],
  necromancien: [["Ton grand-père te salue.", "Arrête.", "Il trouve que tu tiens mal ton arme."], ["Ne t'inquiète pas pour les os.", "Ils bougent !", "Ils se font une place près du feu."]],
  gardien_runes: [["J'ai gravé un mot à l'entrée du camp.", "Lequel ?", "« Non. »"], ["Cette rune veut dire « ne pas toucher ».", "Je m'en doutais.", "Comment va ta main ?"]],
  medecin_peste: [["Tire la langue.", "Je n'ai rien.", "C'est ce que disent les plus beaux cas."], ["Je garde mon masque. C'est pour ton bien.", "C'est contagieux ?", "Non. C'est ma tête du soir."]],
  chasseur_sorcieres: [["J'ai une liste.", "Je suis dessus ?", "Plus maintenant."], ["J'ai dormi dans une grange, autrefois.", "Et alors ?", "Elle volait."]],
  hallebardier: [["Vingt ans de garde devant la même porte.", "Et derrière, il y avait quoi ?", "On ne m'a jamais laissé entrer."], ["Je dors debout. L'habitude.", "Et si tu tombes ?", "La hallebarde, elle, reste debout."]],
  exorciste: [["J'ai parlé à ce qui rôde dehors.", "Et ?", "Il préfère attendre que vous dormiez. Je veillerai."], ["Je n'ai chassé qu'un seul démon, dans ma vie.", "Un seul ?", "Il revient."]],
};
// a et b exercent ces deux métiers
const CAMP_PAIRS = [
  ["sorciere", "chasseur_sorcieres", "Tu vas me surveiller toute la nuit ?", "Seulement la marmite."],
  ["pretresse", "necromancien", "Ceux que tu relèves… ils souffrent ?", "Non. Ils râlent.", "Alors couvre-les. La nuit est froide."],
  ["templier", "necromancien", "Range tes morts.", "Ils ont tenu la ligne, aujourd'hui.", "Alors qu'ils prennent le premier tour de garde."],
  ["ombre", "templier", "Tu as perdu ceci.", "Ma bourse ? Où l'as-tu trouvée ?", "Dans ta poche."],
  ["pyromancien", "sorciere", "Je peux réchauffer la soupe.", "Non. La dernière fois, nous avons mangé le chaudron."],
  ["revenant", "pretresse", "Ta lumière me brûle un peu.", "Pardon.", "Ne t'excuse pas. C'est bon de sentir quelque chose."],
  ["menestrel", "berserker", "Ma ballade sur toi a douze couplets.", "Et le refrain ?", "Tu cries."],
  ["medecin_peste", "exorciste", "Notre malade a de la fièvre.", "Il est possédé.", "Je prends le haut, tu prends le bas ?"],
  ["hallebardier", "arbaletriere", "Ne tire pas par-dessus mon épaule.", "Je tire à côté de ton oreille. C'est plus court."],
  ["gardien_runes", "pyromancien", "Pas de flammes près de mes runes.", "Elles craignent le feu ?", "Non. Elles répondent."],
  ["chasseur_sorcieres", "revenant", "Normalement, je brûle les gens comme toi.", "Normalement, je suis déjà mort.", "… Bonne nuit."],
  ["menestrel", "revenant", "Tu as connu le roi Aldemar ? Il chantait bien ?", "Mieux que toi. Une seule fois."],
  ["ombre", "arbaletriere", "J'étais dans ta ligne de mire, tout à l'heure.", "Je sais. J'ai attendu un peu.", "Un peu ?"],
  ["exorciste", "necromancien", "Je renvoie les morts. Toi, tu les rappelles.", "Nous devrions nous organiser."],
  ["templier", "berserker", "Un jour, il faudra parer, aussi.", "Pourquoi ? Tu le fais très bien."],
];
// a et b sont liés (08_040, 08_530)
const CAMP_BOND = {
  ami: [["Tu as gardé ma part ?", "Et la moitié de la mienne.", "On m'avait dit de me méfier de toi."], ["Si je tombe demain, prends mes bottes.", "Elles sont trop grandes.", "Alors je ne tomberai pas."], ["Tu te rappelles le pont ?", "J'essaie encore d'oublier.", "Tu criais plus fort que lui."], ["Réveille-moi à mon tour de garde.", "Dors. Je prends les deux."], ["Avant, je comptais mes ennemis.", "Et maintenant ?", "Je compte qui me couvre. C'est plus court."], ["Tu ronfles.", "Et toi, tu parles en dormant.", "Qu'est-ce que je dis ?", "Mon nom. Et « attention »."]],
  rival: [["Demain, j'en abats plus que toi.", "Compte-les bien. Ce sera vite fait."], ["Tu tiens ton arme comme une cuillère.", "Approche ta soupe, je te montre."], ["Tu as peur que je te dépasse ?", "J'ai surtout peur que tu me gênes."], ["Tu m'as sauvé la vie, tout à l'heure.", "Ne le répète pas.", "Je vais le faire graver."], ["Pourquoi tu me regardes ?", "Je cherche ce que les autres te trouvent.", "Et ?", "Je cherche encore."], ["Si tu tombes, je garde ta gourde.", "Si tu la touches, je me relève."]],
};
// ce qu'ils vivent ce soir ; [poids, condition(x), lignes] ; x = { a, b, run, hp(h), n, x (tombé), pet }
const CAMP_NOW = [
  ["fallen", 9, x => x.x, "Nous devrions être quatre, ce soir.", "{x} dirait que ça fait plus de soupe.", "Et {x} aurait raison. Je déteste ça."],
  ["fallen2", 9, x => x.x, "{x} prenait toujours cette place, près du feu.", "Laissons-la vide."],
  ["fallen3", 9, x => x.x, "Tu crois que {x} va s'en remettre ?", "Je crois que {x} n'a jamais su rester {x?couché|couchée}."],
  ["hurt", 6, x => x.hp(x.a) < .45, "Ce n'est rien.", "Ce « rien » a traversé ton manteau."],
  ["hurt2", 6, x => x.hp(x.a) < .45, "Si je ferme les yeux, réveille-moi.", "Toutes les heures.", "Toutes les demi-heures."],
  ["hurt3", 5, x => x.hp(x.a) < .6, "Tu couds bien, pour quelqu'un qui tremble.", "Je couds bien parce que tu ne regardes pas."],
  ["fine", 3, x => x.all > .97, "Pas une égratignure.", "Ne le dis pas si fort."],
  ["stress", 7, x => (x.a.stress || 0) >= 45, "Elles ne se taisent pas.", "Qui ça ?", "… Personne. Passe-moi le pain."],
  ["stress2", 7, x => (x.a.stress || 0) >= 45, "J'ai rêvé que le feu s'éteignait.", "Il tient.", "Alors tenons aussi."],
  ["dark", 5, x => (x.run.light || 0) < 35, "Il reste peu de torches.", "Alors marchons vite.", "Ce qui nous suit marche vite aussi."],
  ["night", 5, x => x.run.night, "On ne part jamais la nuit, disait mon père.", "Qu'est-il devenu ?", "Il est parti un matin."],
  ["elan", 4, x => (x.run.elan || 0) >= 3, "Nous n'avons pas perdu un combat depuis le départ.", "Touche du bois.", "Touche plutôt ton bouclier."],
  ["vet", 4, x => x.a.lvl <= x.b.lvl - 4, "C'est toujours comme ça ?", "Non. Parfois, il pleut."],
  ["new", 9, x => x.runs < 4, "C'est donc ça, l'aventure.", "Non. Ça, c'est la pause."],
  ["pet", 3, x => x.pet, "{p} a mangé ma part.", "Et tu n'as rien dit ?", "Tu as vu ses dents ?"],
  ["pet2", 3, x => x.pet, "{p} regarde dans le noir depuis une heure.", "Et alors ?", "D'habitude, {p} regarde la soupe."],
  ["boss", 3, x => x.late, "Demain, le gardien.", "Demain. Ce soir, la soupe."],
  ["boss2", 3, x => x.late, "Et s'il n'en restait qu'un, demain ?", "Il en restera {n}. Mange."],
  ["any1", 1, () => 1, "À quoi tu penses ?", "À un lit. Et toi ?", "À la porte du lit. Fermée à clé."],
  ["any2", 1, () => 1, "Un jour, tout ceci sera une belle histoire.", "Un jour, oui. Raconte-la sans l'odeur."],
  ["any3", 1, () => 1, "Le premier qui entend un bruit réveille les autres.", "Et si c'est toi qui ronfles ?", "Alors vous êtes en sécurité."],
  ["any4", 1, () => 1, "Il reste du pain.", "Il est dur.", "Garde-le. On pourra toujours le lancer."],
  ["any5", 1, () => 1, "Tu crois que le Bastion tient toujours ?", "Il y a une lumière à la tour. Il y en a toujours une."],
  ["any6", 1, () => 1, "Raconte quelque chose de drôle.", "On part à l'aube.", "… Autre chose."],
];
// après un souvenir de a (MEMO_SAY), ce que répond b
const CAMP_REPLY = { virt: ["Garde-nous-en un peu, pour les mauvais soirs.", "On t'a {a?vu|vue} te relever. Ça nous a relevés aussi."], crack: ["Ça nous arrivera à tous. Mange.", "La prochaine fois, réveille-moi."], boss: ["Raconte encore. Sans les gestes, cette fois.", "Et demain, on recommence."], elite: ["Je ne demande pas.", "Montre. Non, ne montre pas."], alone: ["Pas ce soir. Ce soir, nous sommes {n}.", "Mange. Tu as le droit de t'asseoir."], edge: ["La prochaine fois, reste debout. Ça m'épargnera une frayeur.", "Elle n'a pas intérêt à revenir."], hit: ["Tu l'as déjà raconté. Deux fois.", "Je l'ai vu. Il l'a senti."], save: ["Tu aurais fait pareil.", "Tu étais sur mon chemin."] };
const CAMP_HOME = new Set(["stress", "stress2", "vet", "pet", "pet2", "any1", "any2", "any4", "any6"]); // ce qui peut aussi se dire au Bastion, autour du feu de la cour (run.home)
const CAMP_NUM = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six"];
const campName = h => String(h.name || "").split(" ")[0];
function campFill(s, x) { const up = t => t.charAt(0).toUpperCase() + t.slice(1), F = h => h && CLASS_FEMALE.has(h.cls);
  const o = s.replace(/\{(a|b|x)\?([^|}]*)\|([^}]*)\}/g, (m, k, a, b) => F(x[k]) ? b : a).replace(/\{a\}/g, () => campName(x.a)).replace(/\{b\}/g, () => campName(x.b)).replace(/\{x\}/g, () => x.x ? campName(x.x) : "").replace(/\{p\}/g, () => x.pn || "").replace(/\{n\}/g, () => CAMP_NUM[x.n] || String(x.n)); return up(o); }
// toutes les conversations possibles ce soir : [identifiant, poids, a, b, lignes]
function campPool(run, party) { const O = [], rh = typeof relicHooks === "function" ? relicHooks(run) : null, mx = new Map(party.map(h => [h.id, heroStats(h, rh).hp])), hp = h => h.hp == null ? 1 : h.hp / Math.max(1, mx.get(h.id));
  const fx = (run.fallen || []).map(heroById).find(Boolean), all = Math.min(...party.map(hp)), pet = S.pet && PETS[S.pet] && !(S.petHurt && S.petHurt[S.pet]) ? S.pet : null, pn = pet ? (typeof petName === "function" ? petName(pet) : PETS[pet].n) : "", N = run.map ? run.map.length : 0;
  const add = (id, w, a, b, L) => O.push([id, w, a, b, L]), runs = (S.stats && S.stats.runs) || 0;
  for (const a of party) for (const b of party) { if (a === b) continue; const x = { a, b, run, hp, all, x: fx, pet, n: party.length, runs, late: N && (run.pos ? run.pos.c : 0) >= N - 3 };
    for (const [id, w, c, ...L] of CAMP_NOW) { if (run.home && !CAMP_HOME.has(id)) continue; let ok = false; try { ok = c(x); } catch (e) { } if (ok) add(id, w, a, b, L); }
    (CAMP_BY_REG[run.region] || []).forEach((L, i) => add("r:" + run.region + i, 5, a, b, L));
    (CAMP_BY_CLS[a.cls] || []).forEach((L, i) => add("c:" + a.cls + i, 3, a, b, L));
    { const b0 = typeof bondOf === "function" && bondOf(a.id, b.id); if (b0) CAMP_BOND[b0.t].forEach((L, i) => add("b:" + b0.t + i, 6, a, b, L)); }
    CAMP_PAIRS.forEach(([p, q, ...L], i) => { if (a.cls === p && b.cls === q) add("p" + i, 9, a, b, L); });
    for (const m of a.memo || []) { const say = typeof MEMO_SAY !== "undefined" && MEMO_SAY[m.t]; if (!say || m.t === "save" && m.o !== b.id) continue; const R = say(a, m), i = (m.at || 0) % R.length; add("m:" + a.id + m.t + (m.k || m.o || ""), 4, a, b, [R[i], (CAMP_REPLY[m.t] || CAMP_REPLY.alone)[(m.at || 0) % 2]]); } }
  return { O, fx, n: party.length, pn }; }
function campWords(run, k) { const party = run && run.party ? run.party.map(heroById).filter(h => h && !(run.fallen || []).includes(h.id)) : []; if (party.length < 2) return null;
  const P = campPool(run, party), H = S.campHeard || (S.campHeard = []), ids = [...new Set(P.O.map(o => o[0]))], fresh = ids.filter(i => !H.includes(i)), from = fresh.length ? fresh : ids.slice().sort((a, b) => H.indexOf(a) - H.indexOf(b)).slice(0, 4);
  const W = {}; for (const o of P.O) W[o[0]] = o[1]; const id = k && ids.includes(k) ? k : from.length > 1 ? campRoll(from, i => W[i]) : from[0]; if (!id) return null;
  const C = P.O.filter(o => o[0] === id), o = C[Math.floor(Math.random() * C.length)], x = { a: o[2], b: o[3], x: P.fx, n: P.n, pn: P.pn };
  S.campHeard = [...H.filter(i => i !== id), id].slice(-60);
  return { k: id, L: o[4].map((t, i) => [(i % 2 ? o[3] : o[2]).id, campFill(t, x)]) }; }
function campRoll(L, w) { let t = 0; for (const l of L) t += w(l); let r = Math.random() * t; for (const l of L) { r -= w(l); if (r <= 0) return l; } return L[L.length - 1]; }
