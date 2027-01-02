# Cinderealm — notes pour reprendre le projet

Toujours répondre en **français**. Pas de Unity tant que le jeu n'est pas finalisé.
Ces notes sont relues à chaque conversation : **les garder courtes** (moins de 20 Ko). Le détail de chaque système et de chaque version est dans `source/HISTORIQUE.md` : y chercher par mot (`grep -n`), ne pas le lire en entier. Guide pour une nouvelle conversation : `source/REPRISE.md`.

## Le jeu
RPG tactique dark fantasy médiéval façon Darkest Dungeon, vanilla JS + Canvas 2D, PWA installable (mobile + PC), en français. https://norbeo.github.io/Ash-Crown/
- Combat au tour par tour : 4 héros (rangs 1–4) contre 1 à 4 ennemis, intentions affichées, agonie à 0 PV, résolution, ultimes, parade au bon moment.
- 15 classes (paliers d'armure I–V, 2 voies VI–X chacune), 63 compagnons, 20 chapitres + l'Abîme, menaces I–V, nouveaux cycles, duels, rencontres, fêtes.
- Bastion : Taverne, Forge, Chapelle, Salle des maîtres, Ménagerie, Fonderie, Porte ; marchand et visiteur du jour.

## Publier et committer
- UNIQUEMENT GitHub Pages (plus d'artefact Claude, Morphy en pause), après chaque lot testé, sans redemander : `cd source && sh build.sh`, tests, copier `source/dist/*` à la racine, commit, push sur `main`.
- À chaque publication : `GAME_VERSION` + une entrée de `CHANGELOG` (`src/37_160_changes_ui.js`, champ `hl` = grande nouveauté annoncée au Bastion), une entrée courte dans `source/HISTORIQUE.md`, puis vérifier la version en ligne.
- Auteur `Norbeo`, messages terminés par : `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
- Ne jamais changer : l'adresse du site et le dépôt `Ash-Crown`, la clé de sauvegarde `couronne-de-cendres-v1`, les noms de cache du service worker (les joueurs perdraient leur partie). La « Couronne de Cendres » est l'artefact de l'histoire, pas l'ancien nom du jeu.

## Principes validés par l'utilisateur
- Une seule action évidente par écran (un seul `.btn.main` rouge), le détail derrière un repli, pas de fenêtre d'explication avant une action.
- UN SEUL style de cadre, peint, dans tout le jeu (v0.442) : bouton = plaque de fer (rouge = action de l'écran, `.gold` bronze = importante ou payante, fer = le reste) ; onglet, filtre, compteur = `uk_tab` ; panneau ou carte = `.card` / `.pnl` ; jamais un simple trait CSS. Contrôle : `CADRE=1 node test/tour/chevauche.js` (menus) et `CADRE=1 node test/tour/tour2.js` (partie).
- L'image d'abord : un personnage se montre en pied, grand (`object-fit: contain`, jamais `cover`), le texte à côté.
- Aucune mécanique de pression (compte à rebours, perte si on ne revient pas). Nouveau système au Bastion = une tuile dans le Butin, jamais une icône de plus.
- Textes jamais sous 13 px au téléphone ; 6 onglets au plus par rangée ; Cinzel pour titres et chiffres, `--f-body` pour lire, gothique pour les grands moments du combat.
- Têtes des héros au même niveau en combat. Pas de fumées de cheminée. Accorder au féminin (`CLASS_FEMALE`, `femU`, `MONSTERS[k].fem`).

## Code
`source/src/NN_XXX_nom.js`, concaténé dans l'ordre des noms (+ `head.html` = CSS, `body.html`, `ios.js`). `test/dups.js` refuse une fonction déclarée deux fois : envelopper (`const _f = f; f = function…`) ou modifier l'original ; attention, beaucoup de fonctions sont enveloppées plus loin (`grep -n "nom = function"`).
- **00–08 logique pure**, testable sous node : 01 classes et compétences, 02 monstres, chapitres, compagnons, 03 objets, reliques, synergies, événements, histoire, 04 état (`S`, `heroStats`, `migrate`), 05 combat (`B`, `act`, `strike`, `addSt`), 06 expédition (`run`, butin, défis), 07 salles et événements, 08 systèmes (un fichier par système).
- **10–21** rendu, images (`17_000`, priorités de téléchargement `17_010`), sons (`20_000`, tambours et ambiances de lieu `20_010`), icônes.
- **30–38** interface : écrans `SCREENS`, actions `data-a` → `ACT`. 30 cœur, 31 titre, 32 Bastion, 33 héros, 34 expédition, 35 combat (poses `35_020`, parade `35_030`, effets peints `35_040`, ultimes `35_050`, gestes des créatures `35_060` ; `lunge` = seul moyen d'envoyer un combattant vers sa cible), 36–38 le reste.
- Écrans uniques, à compléter plutôt qu'à envelopper : Butin `37_710`, Archives `37_720`, fiche d'objet `37_760`, fiche de compagnon `37_770`, blason et compagnie `37_850`, figures vivantes et fiche de créature `37_986`, arrivées (recrue, compagnon, objet forgé) `37_825`, clavier et manette `38_020`, bilan `37_970`, tuiles du jour et visiteur `38_050`.

### Pièges connus
- Combat : `v` d'un saignement, poison ou brûlure = PART des dégâts moyens du lanceur (`abs: 1` si montant) ; jamais `avgDmg(u) * …`. Après une victoire `B.enemies` est vide : lire `[...B.enemies, ...(B.dead || [])]`. `B.order` = ordre des tours, `B.tactic` = ordre tactique. `hooks.vsTags` = { nature: bonus }.
- Ne jamais tirer une donnée permanente d'un objet ou d'un héros par `hash % liste.length` : elle change chez tous les joueurs dès que la liste grandit (`UNIQ_TR` fige les bibelots uniques).
- Chiffres affichés : toujours écrits à partir des données (`lairText`, `skillNums`, `pasText`, `hpN`, `costIc`), jamais à la main.
- Images : `artUrl(n)` est la SEULE façon d'écrire une adresse d'illustration ; `artHas(n)` avant d'utiliser une image facultative ; toute nouvelle famille d'images a sa place dans `artFar`. Pas de `filter` CSS sur les peintures. Ne pas éclaircir les décors de combat (`sceneLift` le fait).
- Lumières des décors : trouvées toutes seules à l'assemblage (`art/pipeline/lumieres.py`, besoin de Pillow) ; tout nouvel écran qui dessine un décor appelle `drawLights` juste après.
- Canevas : `mkCanvas` rend un OffscreenCanvas sans `toDataURL` ; passer par `slotHTML` (jamais `itemArt` en boucle), `artFit`, `fillCanvases` (une vignette n'est pas peinte juste après l'appel ; fenêtre avec `canvasSlot` = `mount: m => fillCanvases(…)`) ; `sizeScene` seule change la scène ; rendre tout grand canevas dans `37_999`. Une grande image réduite à chaque image d'animation = copie à la bonne taille. Effets de combat : avancer avec `fxDt` / `txDt`.
- Fenêtres : pile `MNAV` (37_150) ; `MNAV_LOOK` = consultation seulement, jamais un choix ; `MNAV.cur.skip = true` avant d'ouvrir la suite d'une liste périmée ou d'une offre déjà prise (sinon la fenêtre revient et la propose encore). `cbBar` seule écrit la barre de combat. `.card` a un fond en `!important` : `body:not(.ukoff) #view .card.…`.
- Messages : un seul `toast` à la fois, jamais sur un bouton ; `NEWS_RE` les garde pour le Bastion. Écran du Bastion = `UI.screen === "bastion"`.
- iPhone : marges `--sat` / `--sab` partout (jamais `env(safe-area-…)`), voir `src/ios.js`. Safari ne vibre pas. Un haut-parleur de téléphone ne rend rien sous 250 Hz (`audio/phone_mix.py --mesure`).
- Duels : ne jamais afficher un champ d'un lien sans `duelRead`.

## Tests (depuis `source/`, `export NODE_PATH=$(npm root -g)`)
- Avant chaque publication : `sh test/tout.sh` (une ligne par contrôle, une minute : images, chiffres, entrées écrasées, sauvegardes, contenu, effets, camp, robots…). Tout ajout de contenu touche souvent un test voisin (un souvenir sans réponse au camp, v0.410) : ne pas choisir. Détail de chacun dans REPRISE.md. Puis, selon le sujet, `outliers.js cls`.
- Équilibre : `node test/deep.js 10 120 7` (deux graines au moins ; cible : gardiens vaincus à 85–97 %), `bosslvl.js`, `pace.js` (durée des combats). Toujours mesurer avec les bots.
- Interface : `node test/tour/serve.js dist 8765`, puis `tour2.js` (doit finir par `"tel": []` et `"pc": []` ; `L=360 H=640` pour un petit téléphone), `singe.js` (touchers au hasard), `singe_clavier.js` (touches au hasard), `safari.js` et `MOTEUR=webkit` (moteur de l'iPhone), `firefox.js` (Firefox sur PC), `iphone.js` (captures de l'iPhone de l'utilisateur), `texte.js`, `sauve.js` (après tout changement de `save`/`load`/`migrate`), `neuf.js` (partie neuve), `avance.js`, `chevauche.js` (texte sous un bouton ou un autre texte), `retour.js` (revenir en arrière rend la bonne fenêtre, à jour). Regarder tout nouvel écran en téléphone, PC, téléphone couché et 1920 × 1080.

## Illustrations (Canva)
- Une image à la fois, environ toutes les 30 min ; « cooling down » = attendre ; ne jamais relancer une approche qui a échoué (crédits). Montrer ce qui est intégré.
- Chaîne : `generate-image` (référence MEDIA) → page 100 de `DAHcKJo9J4U` (remplacer l'image, valider) → export pro 3840 → outils de `source/art/pipeline/`. État et consignes : `PLANCHES_31DEC.md` (seconds lieux de combat, tous faits ; un nouveau : `lieu2.sh <région> "<url>"`, `sol.py` si le sol est trop mince, son nom dans `PLACE_B`), `PLANCHES_INTERIEURS.md`, `ANTRES.md`.
- Découpes : créatures `greycut.py` + `prep.py`, bustes `hostcut.py` + `hostfit.py`, icônes `cells.py` + `icones.py`, objets pleins `plein.py`, effets `fxcut.py` ; contrôle `restes.py`. Hauteurs : héros et monstres 800, gardiens 1280, bâtiments 1008, décors 2912 × 1632.
- Nouvelle illustration de héros : référence = le palier V SEUL, chaque palier ajoute de grandes pièces visibles ; personnage entier, silhouette étroite, cape intacte, 3–4 zones de couleur. Puis `headtop.py`, `cx.py`, masque d'arme (`rig/`), `HUEMAP`/`HUEZ`.
- Nouveau monstre ou compagnon : son genre de corps dans `BEAST_OF` (`35_060`), puis `node test/tour/betes.js` ; `cx1.py`, tête dans `art/faces_fix.json` et `faces.json`, `flip.txt`. Horloger fou, Père des corbeaux et L'Enfant de la Graine gardent leur ancienne image.

## Reste à faire
- Par l'utilisateur : supprimer les 11 vieilles branches d'essai (github.com/Norbeo/Ash-Crown/branches), refusé depuis l'espace de travail. D'ici là, cloner avec `--single-branch`.
