# Reprendre « Cinderealm » dans une nouvelle conversation

## 1. Message à coller au début de la conversation

> Je travaille sur mon jeu **Cinderealm** (dépôt GitHub `Norbeo/Ash-Crown`, jeu publié sur https://norbeo.github.io/Ash-Crown/).
> Attache le dépôt, clone-le dans `/home/claude/ash-crown`, puis lis `CLAUDE.md` et `source/REPRISE.md` avant de toucher à quoi que ce soit (le détail de chaque système se cherche dans `source/HISTORIQUE.md`). Réponds toujours en français.
> Ce que je veux modifier : …

## 2. État au 2 janvier 2027 (v0.441, en pause à la demande de l'utilisateur)

- **Jeu complet** : 15 classes (paliers I–V + 2 voies VI–X), 20 chapitres + l'Abîme, 63 compagnons, nouveaux cycles, Bastion à 7 bâtiments, duels, rencontres, fêtes, rétrospective. Toutes les illustrations sont peintes et en haute résolution.
- **Publication** : GitHub Pages uniquement (plus d'artefact Claude, Morphy en pause). Le détail de chaque version est dans `source/HISTORIQUE.md` et dans `CHANGELOG`.
- **Code** : vanilla JS + Canvas 2D, PWA. `source/src/NN_XXX_nom.js`, concaténé par ordre de nom (00–08 logique testable sous node, 10–39 rendu et interface). `test/dups.js` refuse une fonction déclarée deux fois : envelopper, ou modifier l'original.
- **Principes validés** : une seule action évidente par écran, le détail replié, l'image d'abord (personnage en pied, grand), aucune mécanique de pression, aucune icône de plus sur le Bastion.

Dernière période (31 déc. – 1er janv.) :
- antres des 20 gardiens, cœur de l'antre, grand coup des élites ; seconds lieux de combat des vingt chapitres (`art/pipeline/PLANCHES_31DEC.md`) ;
- le feu de camp et ses conversations, les liens à trois niveaux, les adieux en mode Hardi, les Archives en images, les ambiances des bâtiments ;
- « Aujourd'hui au Bastion » en images et visiteurs du jour (`08_540_visitors.js`, `38_050_today_ui.js`) ;
- sons refaits pour les haut-parleurs de téléphone (`audio/phone_mix.py`) ;
- **tout le monde est vivant** : gestes propres à chaque créature (`35_060_beast_ui.js`), figures vivantes sur les fiches, dans les listes, à la taverne et en duel (`37_986_live_ui.js`), vraie marche, hôtes qui parlent, cour du Bastion animée (`37_930_court_ui.js`) ;
- **les lieux aussi** : lumières qui vacillent (`17_020_lights.js`, placées à l'assemblage par `art/pipeline/lumieres.py`), brume (`MIST`), événements et carte du monde animés (`37_987_paintings_ui.js`), le gardien debout au bout du chemin et à la Porte (`37_988_mapboss_ui.js`) ;
- **les moments qui comptent ont leur scène** : recrue, compagnon adopté ou offert, objet forgé (`37_825_hire_ui.js`, textes `08_550_hire.js`), coffre qui s'ouvre et salle secrète (`37_826_chest_ui.js`), évolution dont le héros prend vie (`37_820`), nouvelles créatures et nouveautés du chapitre en image dans le butin et le bilan ;
- **les héros parlent** : premiers mots gardés (`h.hi`), un mot après chaque événement (`08_560_evreact.js`), une phrase sur le lieu traversé (`08_570_walktalk.js`) ;
- **clavier et manette** dans tout le jeu (`38_020_keys_ui.js`), effet peint sur chaque petit geste du Bastion (`FX_ACT`, `37_980`) ;
- **l'histoire en grands tableaux** : prologue (`ev_pro1`–`3`) et épilogue (`ev_fin1`–`3`) peints, acte II (`ev_act1`–`3`, avant le chapitre XI) peints ; tout est dans `31_010_prologue_ui.js` (`TRI`, `triShow`) et `37_005_tri_ui.js` ; une série sans images est simplement sautée ;
- scènes d'événements : planches E4 à E13 et C1 faites (`EV_THEMES`, 37_590 : un thème par événement ; son air dans 37_987) ; **haltes par lieu** : les quatre sont faites (`bg_camp_voute`, `plaine`, `eau`, `envers`, `CAMP_BG` dans 17_010) ;
- **la résolution se voit** : à 100 de stress un héros craque ou se révèle, en scène (`37_828_resolve_ui.js`), barre de stress sur la carte, « Apaiser » au Bastion et sur la fiche, souvenirs et légende ;
- **chasse à la panoplie** (`08_620_sethunt.js`, `37_092_sethunt_ui.js`), Mythes qui disent comment les appeler (`37_795`), pastilles de route (`37_023`), dixième coffre, Serment de fer (Options, en mode Hardi), gardien déchaîné ;
- **mystères** : un choix déjà tenté dit ce qu'il vaut (`08_630_evknow.js`, `37_745_evknow_ui.js`, Archives › Trésors › Mystères) ;
- **trois sceaux** par gardien (`08_640_seals.js`), affichés avant le combat, sur la carte et dans l'Atlas ; limites de tours mesurées avec les bots, contrôle `sceaux.js` ;
- **bilans** : chaque mode a son titre et sa phrase, victoire comme déroute (`37_800_ends_ui.js`) ; quand le chapitre suivant est trop dur, le bilan le dit ;
- **plus rien ne tombe en silence** : au bilan, le niveau d'aventure et le compagnon avancent (`08_580`, `37_972`), les succès, les paliers du Bestiaire et les nouvelles tenues se montrent (`08_590_achnews.js`, `08_600_miles.js`, `37_974_achnews_ui.js`), la victoire d'un chapitre tient en un écran (`unlocksHTML`, 34_000) ;
- **combat** : bulles de parole des héros et des ennemis (`barkDraw`, `BARKS_PLUS`), crânes qui comptent les agonies (`AGONY_MAX`), bouton « Reprendre la main » en automatique ;
- **nouveau cycle** : une seule fenêtre, tous ses chiffres calculés (`cycleModal`, `cycleGains`) ;
- **contrôles automatiques de contenu** : `contenu.js`, `effets.js`, `passifs.js`, `calendrier.js`, `counters.js`. Ils ont trouvé une dizaine d'effets annoncés mais jamais appliqués : les lancer après tout ajout.

- **fêtes** : les huit de l'année et le Jour de la Bannière (anniversaire de la compagnie, `feastOwn` dans 08_500) ont leur peinture (`in_fete_*`, planches FE1 et FE2, `art/pipeline/fete.py`) ;
- **fenêtres** : bandeaux peints partout où c'est utile (`BAN_TITLE`, 37_810), choix d'un héros ou d'un compagnon en pied avec ce que l'échange change (`.xpk`, 37_540), confirmations qui nomment l'action (`confirmBox`, options `title`, `no`, `pic`), guide du jeu récrit (37_100).

Idées restées ouvertes (rien d'urgent) : planche E14 (crapaud roi, os du dragon, escalier sans fin, cor gelé) ; sur la carte du monde, téléphone couché, le nom « Faille Stellaire » touche l'étiquette du chapitre XX (`chevauche.js carriere_riche l`). Historique Git repris à zéro le 2 janv. (ancien : branche locale `historique-avant-2-janv`, seulement dans l'espace de travail).

À faire par l'utilisateur : supprimer les 11 vieilles branches d'essai sur github.com/Norbeo/Ash-Crown/branches (refusé depuis l'espace de travail), garder `main`. D'ici là, cloner avec `--single-branch`.

### Images à ne pas refaire
Horloger fou, Père des corbeaux et L'Enfant de la Graine gardent leur ancienne image (meilleure). Après intégration d'un monstre : hauteur 800 (gardiens 1280), `cx.json`, cadrage de la tête dans `art/faces_fix.json` et `faces.json`, `flip.txt`.

## 3. Commandes

Sous Windows (Git Bash) : voir la section « Reprise (12 déc. 2026) » de HISTORIQUE.md.

```sh
cd /home/claude/ash-crown/source && export NODE_PATH=$(npm root -g)
sh build.sh                         # produit index.html (aperçu) et dist/
# contenu et règles (une dizaine de secondes chacun au plus)
node test/images.js                 # toutes les illustrations attendues sont là, aucune n'a disparu
node test/chiffres.js               # chaque pourcentage écrit dans une description est dans ses données
sh test/tout.sh                     # TOUS les contrôles ci-dessous en une minute : à lancer avant chaque publication
node test/saves.js                  # anciennes sauvegardes : 30/30 ; mkriche.js refait carriere_riche (souvenirs, tombes, liens, blessés…) et carriere_cycle (3e cycle), à donner à sw.js, texte.js et singe.js
node test/contenu.js                # chaque propriété de compétence, chaque conséquence d'événement agit
node test/effets.js                 # chaque passif, relique, synergie, météo, présage… agit et tient ses chiffres
node test/passifs.js                # effets lus par le combat, protection des gardiens
node test/calendrier.js             # 400 jours : défis, marchand, visiteurs, semaine, saison
node test/counters.js               # tout compteur lu par un succès est bien écrit
node test/elites.js                 # le défaut annoncé de chaque élite change vraiment les dégâts
node test/invariants.js 3000 7       # gestes au hasard sur quatre parties riches : rien en double, rien de négatif, rien de perdu
node test/ecrases.js                # aucune entrée de table écrasée par une autre, aucun nom en double
node test/stress.js ; node test/panoplie.js   # épreuve de la résolution ; chasse à la panoplie
node test/depart.js                 # ce qui est promis « au départ » (arbre, visiteurs, présages) est bien là
node test/npc.js ; node test/duel.js ; node test/camp.js ; node test/dots.js
node test/outliers.js cls           # écarts de puissance (cls, cls one, tr, trait, rel) : ×2 ou plus = défaut probable
# équilibre
cd test && node sim.js 5 15 4       # bots rapides : doit finir par « Erreurs : aucune »
node deep.js 6 120 3                # bots longue durée ; node bosslvl.js : calibrage des gardiens ; node pace.js : durée des combats
# interface (serveur : node test/tour/serve.js dist 8765)
node test/tour/tour2.js             # tous les écrans, téléphone et PC : doit finir par "tel": [] et "pc": []
node test/tour/chevauche.js         # texte sous un bouton ou un autre texte, texte coupé, onglets empilés ; EVT=1 : les 229 événements
node test/tour/singe.js neuf 5 t 1  # touchers au hasard ; MOTEUR=webkit = le moteur de l'iPhone
node test/tour/singe_clavier.js carriere_fin 5 1   # touches au hasard (clavier)
node test/tour/safari.js <dossier>  # tous les écrans dans WebKit ; firefox.js : dans Firefox
# publier (autorisé sans redemander, après un lot testé) :
cd /home/claude/ash-crown && rm -rf assets sfx && cp -r source/dist/* .
git add -A && git -c user.name=Norbeo -c user.email=norbeo@users.noreply.github.com commit -m "vX.YYY : …"
git -c push.negotiate=true push origin HEAD:main
```

À chaque publication : monter `GAME_VERSION` et ajouter une entrée à `CHANGELOG` (`src/37_160_changes_ui.js`), puis vérifier la version en ligne.

## 4. Illustrations (Canva)

Règles validées par l'utilisateur :
- **Décrire la consigne avant de lancer Canva**, montrer un aperçu. Une image à la fois, toutes les 30 min environ. Si Canva répond « cooling down », attendre la suivante.
- Planche paysage 16:9 de 5 figures = 1 crédit. Pour une voie VI–X : référence = le **palier V seul** (image isolée poussée dans `source/art/ref/`, dossier à recréer, importée par `upload-asset-from-url` depuis `https://norbeo.github.io/Ash-Crown/source/art/ref/…`, puis à supprimer), et chaque palier ajoute de **grandes pièces bien visibles** + une arme qui change.
- Personnage entier, deux pieds, pas de trou, silhouette étroite, cape intacte, casque jamais perdu, 3–4 zones de couleur pour les tenues.
- Document d'export : `DAHcKJo9J4U`, page 100 réutilisée à chaque planche (remplacer l'image, valider, exporter en png pro 3840, sans crédit). File et consignes : `source/art/pipeline/PLANCHES_INTERIEURS.md`, puis `PLANCHES_31DEC.md` (seconds lieux : `art/pipeline/lieu.sh <région> "<url>"` prépare l'image et l'essaie en combat).
- Icônes serrées : `cells.py planche.png dossier colonnes rangées clé…`, puis `wfin.py` (petits trous, éclaircissement). Scènes : `scenes.py`. Créatures : `greycut.py` + `prep.py`.

Outils (dans `source/art/pipeline/`) — attention, `/tmp` est vidé d'une session à l'autre :
- `cut.py` a besoin du modèle ISNet `/tmp/claude-0/models/isnet.onnx` (à retélécharger, ex. `isnet-general-use.onnx` des versions de rembg sur GitHub) et de `onnxruntime`.
- `integ.py "<url export>" <préfixe> nom:a-b …` → `fixcut.py <nom>` → garder la plus grande composante, hauteurs indiquées dans CLAUDE.md → `cx.py`, `headtop.py`.
- **Poses de combat** (v0.286) : après toute nouvelle illustration de héros, refaire son masque d'arme (`rig/points.py` → `rig/masks.py '^classe'` → `rig/arms.py '^classe'` → `rig/view.py` → `rig/build.py`, puis pellicule `test/tour/strip.js`). Il faut MobileSAM dans `/tmp/sam` (dépôt ChaoningZhang/MobileSAM + `mobile_sam.pt`). Détail dans HISTORIQUE.md, section « Poses de combat ».
- Tenues : `HUEMAP` / `HUEZ` dans `src/37_250_chroma5_ui.js`. Trous : `holefill.py <noms>`. Agrandissement : `hd/sr.py`.
- Captures de test : `source/test/tour/` (Playwright + Chrome : `tour.js`, `combat.js`, `poses.js` (planche de poses), `all.js` (toute une classe), `film.js` (combat réel), `neuf.js` (nouveau joueur), `avance.js` (tous les écrans + relevé automatique), `modes.js` (raid, Arène, Épreuve, Abîme… joués jusqu'au bilan), `fins.js` (déroute et retraite dans chaque mode), `singe.js` (touchers au hasard : erreurs et blocages), `texte.js` (undefined/NaN), servir `dist/` sur le port 8765).

## 5. Limites à connaître

- Canva : 100 pages éditables par document ; `DAHcKJo9J4U` est plein, sa page 100 sert de page d'export.
- Sauvegarde du joueur : localStorage `couronne-de-cendres-v1` (ne pas changer la clé), ni les noms de cache du service worker, ni l'adresse du site.
