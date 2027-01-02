# Antres des gardiens : file Canva (accord du 30 déc. 2026, 22 h 17)

Une image 16:9 par gardien, UNE toutes les 30 min environ. « cooling down » = réessayer 30 min plus tard, sans changer la consigne. Montrer par groupes de quatre ou cinq avant d'intégrer (le n° I est intégré, v0.345).

## Marche à suivre
1. `upload-asset-from-url` : https://norbeo.github.io/Ash-Crown/assets/bg_<région>.webp → média de référence (gratuit).
2. `generate-image`, LANDSCAPE_16_9, référence = ce média, consigne = DÉBUT + sujet + FIN.
3. Page 100 de DAHcKJo9J4U (`PB4bNfPF6D7dNjP6`) : `read-design` (open_transaction) → `remove` + `add_image` top 0 left 0 1920 × 1080 → `commit` → `export-design` jpg pro 3840 × 2160 qualité 95.
4. `curl` → `/home/claude/attente/antres/<région>_raw.jpg` → `python3 art/pipeline/antre.py brut assets/bg_<région>.webp art/attente/bg_<région>_boss.webp`.
5. Essai en combat (dist local seulement) : `test/tour/antre.js`. Noter ici le média et l'état.
6. Après accord : déplacer dans `assets/`, version, build, tests, publier.

DÉBUT : « Same painter, same dark gothic ink-and-oil style, same light and same colour palette as the reference image, but a completely DIFFERENT and more majestic place: the lair of <gardien>, final boss arena of <lieu>. Empty scene, no character, no creature, no person. Frontal symmetrical view, wide 16:9 video game battle background. »
FIN : « The whole lower third of the image is a flat, wide, completely empty floor of <sol>, clear of any object, dimly lit. Dark edges, strong depth, painterly texture. No text, no letters, no frame, no border, no watermark. »
Règle : un grand motif lumineux au centre, à un TIERS de la hauteur (il encadre le gardien sur téléphone), jamais trop clair : le jeu relève déjà la lumière. Le cinquième du haut est caché par la barre de vie du gardien ou coupé sur PC : rien d'important là-haut. Ajouter à chaque consigne : « The bright motif is large and sits at one third of the height from the top, not touching the top edge ; the top fifth of the image is only dark vault. »

Raccourci pour 4 et 5 : `sh art/pipeline/antre.sh <région> "<url d'export>"` → `/tmp/work/an_<région>.jpg` (téléphone, PC, brut).

## Contraste gardien / décor (à respecter dans chaque consigne)
- Gardiens CLAIRS → décor sombre, lumière étouffée : Reine de l'Hiver (bleu pâle), Reine de Sel (blanche : palais de sel la nuit, murs gris sombre), Enfant de la Graine (ivoire).
- Gardiens SOMBRES → lumière derrière eux : Roi Noyé, Roi sans Couronne (violet noir : vitraux pâles), Mère des Racines (sève d'or), Seigneur du Gibet (nuages de lune), Jardinier (verrière laiteuse), La Voix (gris : bleu).
- Même couleur que leur chapitre → changer la lumière : Cœur de la Montagne (orange : cristaux froids bleu-gris, pas de lave), Astre Noir (violet : couronne d'éclipse blanc froid, abîme rouge éteint), Amiral des Cendres et Pape d'En-Bas : à surveiller, sinon `--sat=.55 --ombre=1.16`.
- Décor trop clair une fois éclairé par le jeu : `--ombre=1.4`. Blancs éclatants (fleurs, neige) : `--blancs=.72` adoucit seulement les hautes lumières.

## File
| N° | Région | Gardien | Sujet (motif lumineux en haut au centre) | Sol | État |
|---|---|---|---|---|---|
| I | bourg | Docteur Peste | lazaret, rosace verte, lits de fer, alambics, corbeaux | pavés | intégré v0.345, MAHfPCo85rs |
| II | foret | Mère des Ronces | cathédrale de ronces géantes, pleine lune dans une rosace d'épines, autel de roses, armures prises dans les épines | terre et feuilles | PRÊT, MAHfPRBuZvM, essayé en combat (très bien ; lune un peu haute) |
| III | catacombes | Liche couronnée | crypte royale, mur de crânes en demi-cercle, soleil d'os aux flammes bleues, sarcophages debout, chandelles | dalles | PRÊT, MAHfPTP6wwo |
| IV | marais | Mère des Noyés | nef d'église engloutie, vitrail turquoise à travers l'eau, filets, barques et cloches pendues, cierges flottants | dalles mouillées | PRÊT, MAHfPrHpiTs |
| V | citadelle | Roi de Cendres | salle du trône en feu, couronne de fer géante suspendue et incandescente, statues de rois calcinées, bannières brûlées | dalles fissurées de braise | PRÊT, MAHfPilFiyE |
| VI | terres | Cardinal Écarlate | cathédrale à ciel ouvert, soleil rouge derrière une croix brisée, bûchers éteints, tentures écarlates | cendre et dalles | PRÊT, MAHfP72O32E (--sat=.55 --ombre=1.16 : cardinal rouge sur fond rouge) |
| VII | cimes | Reine de l'Hiver | palais de glace, rosace de givre éclairée par la lune, soldats pris dans la glace, stalactites | glace lisse | PRÊT, MAHfQFOGYQA |
| VIII | cite | Roi Noyé | salle du trône engloutie, dôme brisé d'où tombe une colonne de lumière verte, statues couvertes d'algues, trésor rouillé sur les côtés | dalles et vase | PRÊT, MAHfQM4AWTg |
| IX | mines | Cœur de la Montagne | grotte forge, énorme cœur de cristal et de lave battant dans la roche, chaînes, enclumes naines | roche plate | PRÊT, MAHfQe1lM7k |
| X | trone | Roi sans Couronne | trône vide sous un cercle de vitraux violets, couronne brisée flottante en lumière, géants de pierre agenouillés | marbre noir | PRÊT, MAHfQR_J2iI |
| XI | racines | Mère des Racines | matrice de racines tressées, sève d'or luisante au centre, cocons, champignons lumineux | racines plates et mousse | PRÊT, MAHfQrqcsYs |
| XII | sel | Reine de Sel | palais de sel blanc, grand miroir solaire voilé, courtisans changés en statues de sel sur les côtés | sel craquelé | PRÊT, MAHfQmO-sLI (--ombre=1.06) |
| XIII | pendus | Seigneur du Gibet | tribunal en ruine sous l’orage, cloche de fer colossale devant une trouée de lune, cages vides, sièges de juges (ni corde ni corps) | terre battue | PRÊT, MAHfQyaKlZk (bg_pendus refusé comme référence par le filtre de Canva : référence = l'antre de sel) |
| XIV | monastere | Dernier Abbé | chœur du monastère noir, grande rosace violette, stalles vides, lampes violettes, livres enchaînés | dalles noires | PRÊT, MAHfQ6mdaow |
| XV | echo | La Voix | amphithéâtre de miroirs brisés, immense anneau de lumière bleue, tuyaux d'orgue | verre noir | PRÊT, MAHfRLHzCwI |
| XVI | mer_cendres | Amiral des Cendres | pont d'un vaisseau amiral échoué, voiles brûlées, grande lanterne de poupe en feu, figures de proue | pont de bois noirci | PRÊT, MAHfREytRVQ --sat=.62 |
| XVII | cathedrale | Pape d'En-Bas | cathédrale renversée, trône papal pendu, soleil d'or inversé, encensoirs | dalles dorées sombres | PRÊT, MAHfRbVEJNk --sat=.68 --ombre=1.4 |
| XVIII | jardin_os | Le Jardinier | serre d'os et de verre, arbre d'ossements en fleurs blanches, lune laiteuse derrière la verrière | gravier gris | PRÊT, MAHfRaD-Kpw --ombre=1.4 --blancs=.72 |
| XIX | faille | Astre Noir | sanctuaire flottant au bord du vide, éclipse noire à couronne violette, roches brisées | roche plate | PRÊT, MAHfRtODbIY |
| XX | coeur | Enfant de la Graine | berceau de la Graine, voûte de veines, grand œuf de lumière rouge fendu, racines-cathédrale | chair pétrifiée sombre | PRÊT, MAHfRhDHNw4 |

FILE TERMINÉE le 31 déc. 2026 (7 h 35) : I en jeu, II à XX prêts dans `art/attente/`. Quatre planches envoyées à l'utilisateur ; intégration (copie dans `assets/`, build, tests, version, publication) seulement après son accord.
