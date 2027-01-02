# Planches du 31 déc. 2026 (accord de l'utilisateur à 15 h 18 : une image toutes les 30 min si besoin, tout intégrer à la fin, jusqu'à 21 h)
Même chaîne que `PLANCHES_INTERIEURS.md` et `ANTRES.md`. Page d'export : `DAHcKJo9J4U` page 100.

| Planche | Contenu | État |
|---|---|---|
| U4 | 20 objets uniques des gardiens XI–XX et de leurs gardiens cachés (5 × 4 ; réf. U3 MAHe4KqjxXo ; `cells.py`, objets pleins par `plein.py`) | FAITE 15 h 18, MAHfTg0aawU, intégrée en v0.347 |
| N1 | `in_fete_an` : la cour du Bastion, la Nuit de l'An (feux d'artifice, table dressée, une chaise vide) ; réf. I1 MAHe3JIAgOE | FAITE 16 h 04, MAHfT3PHG-o, dans assets |
| V1 | 22 trophées d'élites `tr_f_<élite>` + 2 icônes (6 × 4 ; réf. U4 MAHfTg0aawU). Ordre : boucher alpha chevalier_os prieur hydre ogre / bourreau colosse_braise jarl_mort leviathan contremaitre champion_roi / arbre_pendu colosse_sel juge_cordes prieur_silence double_capitaine navire_fantome / cloche_vivante arbre_cotes gardien_faille valve lair_foret lair_terres (`ui_`) | FAITE 17 h 33, MAHfUPvBkL8 ; 22 trophées dans assets (`cells.py`, couperet par `plein.py`), les deux emblèmes de lieux écartés |
| A1 | `bg_arene` : arène de sable sous la pierre, pour les duels, l'arène des échos, les épreuves de classe et l'Épreuve de la garde (réf. catacombes MAHfTwxdZm0) | FAITE 17 h 03, MAHfUPi-1o0, dans assets |
| F3 | `bg_camp` : la halte, grand feu au centre, ruines de chapelle, yeux dans le noir (réf. clairière MAHfT6CsD0o). Base du feu aux deux tiers de la hauteur, flammes animées par bandes (37_992) | FAITE 1er janv. 1 h 55, MAHfWDVPeik, dans assets |
| N3 | huit bustes de visiteurs (4 × 2, fond noir ; réf. N2 MAHfI93qSJc) : alchimiste orfevre dresseuse chroniqueur / rebouteuse pelerine antiquaire messager → `hostcut.py … --seuil=9 --ferme=34` puis `hostfit.py` | FAITE 1er janv. 3 h 42, MAHfWrJAGzc, dans assets |

## Seconds lieux de combat (`assets/bg_<région>_b.webp`, 16:9 comme les antres) — LES VINGT SONT FAITS (1er janv. 2027, 8 h)
Pourquoi : vingt chapitres, un seul décor chacun ; un joueur voyait dix fois la même rue. `altOf` (17_000) y place les élites et une salle sur deux, et la marche entre les salles suit.
Même chaîne que les antres : `antre.sh <région>_b "<url>"` (voir ANTRES.md), une image par chapitre, réf. = le décor du chapitre, lieu très différent, lumière d'une autre couleur.

| N° | région | lieu | état |
|---|---|---|---|
| I | bourg | la halle aux bouchers, la nuit : étals, crochets, lanternes de cuivre, pluie | FAITE 15 h 41, MAHfTlQzPgA, dans assets |
| II | foret | la clairière gelée d'une meute : arbre abattu, tanières, brume bleue, croissant de lune | FAITE 16 h 33, MAHfT6CsD0o, dans assets (`--ombre=1.25`) |
| III | catacombes | crypte inondée : gisants de chevaliers, eau verte, cierges | FAITE 18 h 03, MAHfUYxJffo, dans assets |
| IV | marais | village sur pilotis effondré, feux follets, couchant pourpre | FAITE 18 h 33, MAHfUU6Zets, dans assets |
| V | citadelle | cour des exécutions sous la neige de cendre : billot, tribunes, ciel gris acier | FAITE 19 h 04, MAHfUkTHfcA, dans assets (`--ombre=1.3`) |
| VI | terres | pont de pierre au-dessus d'un fleuve de lave, statues brisées | FAITE 20 h 00, MAHfU11cUGM, dans assets (`--ombre=1.2`) |
| VII | cimes | grande salle d'un jarl, ensevelie : drakkar pris dans la glace, foyer mourant | FAITE 1er janv. 1 h 33, MAHfWFWbgYQ, dans assets |
| VIII | cite | citerne royale engloutie : colonnes, puits de lumière, chaînes d'ancre | FAITE 1er janv. 2 h 12, MAHfWS_wVNI, dans assets (`--ombre=1.1` ; quai étiré ×2 en hauteur, il était trop mince : haut 3–73,5 % → 76,5 %, quai 73,5–85,3 % → le reste) |
| IX | mines | salle des machines : roues à godets, grande roue, lampes vertes au gaz | FAITE 1er janv. 2 h 34, MAHfWW-xIvQ, dans assets |
| X | trone | galerie des portraits : cadres lacérés, damier, lustres tombés, lumière d'or pâle | FAITE 1er janv. 2 h 55, MAHfWb3yrpA, dans assets (`--ombre=1.2`) |
| XI | racines | village avalé par les racines : maisons à colombages, clocher à l'envers, lanternes | FAITE 1er janv. 3 h 13, MAHfWkwXZow, dans assets (`--ombre=1.35`) |
| XII | sel | mine de sel sous le palais : échafaudages, wagonnets, lanternes, lac de saumure | FAITE 1er janv. 4 h 06, MAHfW3M3rXM, dans assets (`--ombre=1.1`) |
| XIII | pendus | la cour du juge : cages vides, tour effondrée, siège de pierre, ciel de cuivre | FAITE 1er janv. 5 h 01, MAHfXNoLk20, dans assets (bords rognés de 2 %, `--ombre=1.2`) |
| XV | echo | la salle des orgues muettes : tuyaux de bronze, diapasons géants, cloches fendues | FAITE 1er janv. 5 h 26, MAHfXOKtJ3s, dans assets (bords rognés, `--ombre=.86`) |
| XIV | monastere | bibliothèque des crânes : livres enchaînés, astrolabe de fer, puits de lune | FAITE 1er janv. 4 h 31, MAHfWyWOxyc, dans assets (`--ombre=.74`, trop sombre à l'origine) |
| XVI | mer_cendres | la coque renversée : nervures de bois en voûte, hamacs, filets, barre de navire en autel, rais de lune, lanternes | FAITE 1er janv. 5 h 56, MAHfXKiXAJo, dans assets (bords rognés, `--ombre=.9`) |
| XVII | cathedrale | le toit de la cathédrale renversée : grande rosace brisée, lune d'argent, flèches à l'envers, éclats de vitrail | FAITE 1er janv. 6 h 26, MAHfXdQep5o, dans assets (`sol.py … .797 .73` : sol trop mince ; `--ombre=1.55 --sat=.9`) |
| XVIII | jardin_os | la cour de la fontaine aux mains d'os : haies de côtes, grille, braseros, mausolée, couchant d'ambre | FAITE 1er janv. 6 h 56, MAHfXUjxOVQ, dans assets (bords rognés, `--ombre=1.5 --sat=.62`) |
| XIX | faille | un bout de rue pavée flottant dans le vide : maisons penchées, pont brisé, réverbère turquoise, aurore en spirale | FAITE 1er janv. 7 h 25, MAHfXvDbXP4, dans assets (`sol.py … .752 .71 .905`, `--ombre=1.25 --sat=.84`) |
| XX | coeur | la chambre pétrifiée : artères de pierre pâle, lumière bleue, sang changé en grenat | FAITE 1er janv. 7 h 56, MAHfXq4SZQY, dans assets (`--ombre=2.5 --sat=.9`, très claire à l'origine) |
| F4 | adieux | cimetière sous la neige, pierre et épée, lanterne, Bastion au loin | FAITE 1er janv. 2 h 45, MAHfWcWXuHA → `bg_adieux` (1920 × 1080) |

Références importées dans Canva : marais MAHfUUHD06w · citadelle MAHfUdUG90c · terres MAHfUQXwl3Y · cimes MAHfUWlamRk · cite MAHfUbzZUE4 (foret MAHfTsjyTRY, catacombes MAHfTwxdZm0).
Ajout du 1er janv. : mines MAHfWZOKwMM · trone MAHfWRtMipA · racines MAHfWbzT1lE · sel MAHfWRe3Ghk · monastere MAHfWV5uTxg.
Importées le 1er janv. à 5 h : echo MAHfXCvTG54 · mer_cendres MAHfXD84Aj0 · cathedrale MAHfXEcaT34 · jardin_os MAHfXOegKiY · faille MAHfXFVBlHQ · coeur MAHfXN8CLms.

## Nouvelles scènes d'événements (1er janv. 2027) — 2 × 2 scènes par planche, comme E1–E3 (`PLANCHES_NOEL.md`, même consigne E)
Pourquoi : 18 événements partageaient la même chapelle, 17 la même forêt. Thèmes déjà branchés en tête de `EV_THEMES` (37_590) et leur air dans `ALT_AIR` (37_987) ; une image absente est simplement sautée.
| Planche | Scènes (haut gauche, haut droite, bas gauche, bas droite) | État |
|---|---|---|
| E4 | bell (cloche géante tombée) · statue (sainte de pierre qui pleure) · procession (pénitents au loin, torches) · grave (fosses ouvertes, lanterne, pelle) | FAITE 8 h 26, MAHfXz9wauU, dans assets (`ev.py E4 bell statue procession grave`) |
| E5 | witch (cabane et chaudron) · moon (lune rouge sur un cercle de pierres) · drowned (clocher noyé, barque) · lanterns (arbre aux lanternes) | FAITE 8 h 56, MAHfX47COng (réf. E4), dans assets (`ev.py E5 …` puis `lift(tm=.135, gmax=1.5)`) |
| E6 | cell (cellule de moine, crânes, écritoire) · stag (cerf blanc dans la brume) · runes (pierres levées, runes bleues, neige) · ashrain (village sous la pluie de cendres) | FAITE 9 h 26, MAHfYBoRm-o (réf. E4), dans assets (`ev.py E6 … --clair`) |
| E7 | dog (chien noir qui attend sur la route) · wolves (yeux de la meute dans la neige) · mushrooms (cercle de champignons qui luisent) · seed (graine rouge qui bat dans un arbre creux) | FAITE 9 h 56, MAHfYPxdBIE (réf. E4), dans assets ; les yeux des loups clignent (`PLUS` dans lumieres.py) |
| E8 | banner (bannière déchirée sur un champ de bataille) · boat (barque échouée dans la brume) · dice (osselets, crâne et chandelle sur un tonneau) · star (étoile tombée dans son cratère) | FAITE 10 h 29, MAHfYQn7wBQ (réf. E4), dans assets |
| C1 | chest_open (le même coffre grand ouvert, or et lumière) · chest_trap (le même, pointes sorties) · door (porte de fer noir murée) · vault (salle secrète) ; référence = `ev_chest` (MAHfYmbm6eA) | FAITE 11 h 30, MAHfYl53DYI, dans assets (`ev.py C1 chest_open chest_trap door vault --clair`) |
| E9 | crown (éclat de couronne sur un socle fendu) · tomb (sarcophage scellé de chaînes) · cart (chariot renversé sur la route, lanterne) · cage (cages de fer suspendues, oubliettes) | FAITE 12 h 30, MAHfY3oquXA (réf. E4), dans assets |
| P1 | PROLOGUE, trois panneaux verticaux : ev_pro1 (le roi et la Couronne) · ev_pro2 (la Cendre tombe, les morts se lèvent) · ev_pro3 (le dernier capitaine sur le rempart) ; référence = l'écran-titre (MAHfZNqe08Q) ; découpe `tri.py P1 pro1 pro2 pro3` | FAITE 14 h, MAHfZYkPkc4, dans assets |
| P3 | ÉPILOGUE (après le chapitre XX), même format, référence = P1 (MAHfZYkPkc4) : ev_fin1 (l'Enfant de la Graine endormi dans les racines, sans couronne) · ev_fin2 (premier lever de soleil doré sur le Bastion, la cendre ne tombe plus) · ev_fin3 (l'épée et la lanterne éteinte accrochées à la Porte, une pousse verte entre les pavés) ; `tri.py P3 fin1 fin2 fin3` | FAITE 15 h 22, MAHfZjtnNIE, dans assets |
| P2 | ACTE II (avant le chapitre XI), même format, référence = P1 : ev_act1 (la Couronne dans son coffre de plomb) · ev_act2 (la cour de la Citadelle fendue, racines géantes) · ev_act3 (le capitaine descend avec sa lanterne vers l'Envers) ; `tri.py P2 act1 act2 act3` | MAHfZwvo0Zc ✓ intégré |
| E10 | tower (tour de guet, une seule fenêtre allumée) · thorns (mur de ronces, outils de jardinier) · hunter (cabane du chasseur, peaux et piège) · fog (brume rouge sur la tourbière, cabane sur pilotis) | MAHfaJU02pY ✓ intégré |
| E11 | house (maison condamnée, planches clouées, croix rouge, lueur sous la porte : `maison_close`) · blind (file de pèlerins aux yeux bandés, le dernier tend la main : `pelerins_aveugles`, `suite_mendiant`, prêtresse aveugle) · digger (fossoyeur appuyé sur sa pelle, tombes ouvertes : `fossoyeur`, `tombe_ouverte`) · mural (fresque : un roi couronné de cendres et quatre héros, une lanterne devant : `fresque`, `visions`) | FAITE 2 janv. 0 h 46, MAHfbykMInc (réf. E4), dans assets (`ev.py E11 house blind digger mural --clair`) |
| E12 | lute (ménestrel aveugle assis sur une borne, lanterne : `joueur_luth`) · wreck (épave qui brûle sans se consumer au bord de la mer de cendres : `epave_braise`) · drum (tambour de guerre seul sur une butte, étendards brisés : `tambour_lointain`) · heart (cœur immense pris dans la roche : `coeur_abime`, `voix_abime`) | FAITE 2 janv. 1 h 17, MAHfcCqR15U (réf. E11), dans assets (`ev.py E12 lute wreck drum heart --clair`) |
| E13 | fountain (source claire dans une vasque de pierre moussue, pièces au fond : `source`, `source_claire`, `fontaine`, `abreuvoir`) · veteran (vieux soldat manchot assis près d'un feu, qui affûte une épée : `vieux_soldat`, `deserteur`, `ecuyer`, `suite_ecuyer`) · soulmarket (étals sans marchand, bocaux qui luisent : `marche_ames`, `marche_ombre`, `apothicaire`) · doubles (quatre silhouettes armées, le reflet de la compagnie, debout en travers d'un chemin de brume : `cy_double`, `echo_soi`) | FAITE 2 janv. 1 h 43, MAHfcIGTwX4, dans assets (`ev.py E13 fountain veteran soulmarket doubles --clair`) |
| FE1 | la cour du Bastion, les jours de fête : chandelles (cent bougies sur les marches) · renouveau (premier soleil de mars, neige qui fond) · sorcieres (feu aux flammes vertes, balais, chat noir) · saintjean (grand feu, guirlandes) ; réf. N1 MAHfT3PHG-o pour la cour, E11 pour la grille ; `fete.py FE1 chandelles renouveau sorcieres saintjean` | FAITE 2 janv. 2 h 13, MAHfceX9rns, dans assets |
| FE2 | suite : moissons (tables chargées, gerbes, citrouilles) · morts (chaise vide, lanternes, voiles pâles) · hiver (cour sous la neige, creusets fumants, grand sapin noir) · banniere (l'anniversaire de la compagnie : grande bannière tendue entre les tours, gâteau et gobelets, pétales) ; `fete.py FE2 moissons morts hiver banniere` | fait le 2 janv. (MAHfcUP3SoE) |

## Haltes par lieu (1er janv. au soir) — référence `bg_camp` = MAHfWDVPeik, LANDSCAPE_16_9
Consigne commune : garder EXACTEMENT la même composition (même feu, même taille, même place au centre, même sol vide éclairé, deux petites tentes), ne changer QUE le lieu derrière et autour. Une image pleine par lieu, exportée en 3840, réduite à 1920 × 1080 (`camp.py`). Sans l'image, le jeu garde `bg_camp`. Chapitres : `CAMP_BG` dans `37_992`.

| Image | Lieu | Chapitres | État |
|---|---|---|---|
| F5 `bg_camp_voute` | crypte voûtée, piliers, murs d'ossements, sarcophages | III, IX, X, XIV, XVII | fait (MAHfai8A4XQ) |
| F6 `bg_camp_plaine` | étendue blanche (neige, sel ou cendre) sous un ciel immense, pics déchiquetés, carcasse de navire | VII, XII, XVI | fait (MAHfa2qiSQg) |
| F7 `bg_camp_eau` | îlot de boue au milieu d'une eau noire, roseaux, arches à demi noyées | IV, VIII | fait (MAHfbcU4IYM) |
| F8 `bg_camp_envers` | racines géantes, ville renversée au plafond, lueur verte venue d'en bas | XI, XV, XVIII à XX, Abîme | fait (MAHfbjK0JjY) |
