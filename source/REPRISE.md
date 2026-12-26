# Reprendre « Cinderealm » dans une nouvelle conversation

## 1. Message à coller au début de la conversation

> Je travaille sur mon jeu **Cinderealm** (dépôt GitHub `Norbeo/Ash-Crown`, jeu publié sur https://norbeo.github.io/Ash-Crown/).
> Attache le dépôt, clone-le dans `/home/claude/ash-crown`, puis lis **en entier** `CLAUDE.md` (surtout les sections de décembre 2026) et `source/REPRISE.md` avant de toucher à quoi que ce soit. Réponds toujours en français.
> Ce que je veux modifier : …

## 2. État au 26 décembre 2026 (v0.312)

- Jeu complet : 15 classes (paliers I–V + 2 voies VI–X chacune), 20 chapitres + l'Abîme, 63 compagnons, cycles de nouvelle partie, Bastion à 7 bâtiments. Illustrations en haute résolution (v0.279).
- Interface simplifiée (v0.280 à v0.284) : une seule action évidente par écran, le détail replié, aucune mécanique de pression. Butin unique au Bastion, Forge par héros, relique au choix après chaque élite, fiche du gardien courte, veillée « Faire au mieux ».
- Publication : GitHub Pages uniquement (plus d'artefact Claude, Morphy en pause).
- Vanilla JS + Canvas 2D, PWA. Code dans `source/src/` (`NN_XXX_nom.js`, concaténé par ordre de nom : 00–08 logique testable sous node, 10–39 rendu et interface). `test/dups.js` refuse une fonction déclarée deux fois : envelopper ou modifier l'original.

- Poses de combat animées (v0.286) : héros, monstres et compagnons, sans illustration de plus. Bras articulés, épaule et coude (v0.287), pour toutes les classes qui tiennent leur arme bras pendant. Les 225 illustrations ont été contrôlées une par une (v0.288, `test/tour/all.js`).
- Combat stable (v0.288) : barre du bas de hauteur fixe, récit de l'action pendant le tour des autres, textes sans chevauchement. Cartes de la Ménagerie et de la Taverne à un seul bouton, « Voir la suite » dans les longues listes.
- Finitions (v0.290) : messages un par un et nouvelles réunies au Bastion, carte de chapitre qui montre ce qui s'ouvre, « Acheter et équiper » chez le colporteur, compétence apprise dans la fenêtre de victoire, première ouverture deux fois plus légère.
- v0.291 : combat à un pouce (compétence conseillée déjà choisie, la retoucher la lance sur l'anneau d'or), marchand en deux onglets, compagnie en pied sur PC, compétences au combat et réserve.
- v0.307 : combat plus vif (toucher l'écran accélère les tours des autres), temps morts réduits, décor dessiné moins souvent derrière les fenêtres. Planches Canva en cours : `source/art/pipeline/PLANCHES_INTERIEURS.md` (intérieurs du Bastion prêts, en attente d'accord).
- v0.308 : butin résumé, fenêtre de victoire qui revient après la fiche d'un objet, fiche des héros à la création, test « singe » (touchers au hasard). Planches G1 et I2 prêtes, en attente d'accord (voir `art/pipeline/PLANCHES_INTERIEURS.md`).
- v0.309 : exploits de combat, ouverture des grandes trouvailles, chargement de l'écran d'abord.
- v0.310 : chefs de bande (plus deux fois la même élite). Planche U1 prête (icônes des bibelots uniques), W1–W3 en cours (armes qui changent d'allure selon le palier).
- v0.311 : cérémonie d'évolution (héros, compagnons) et « nouvelles allures » au retour au Bastion.
- v0.312 : bâtiments qui se transforment sous les yeux du joueur.
- v0.306 : bandeaux peints en tête des bâtiments et fenêtres, 278 icônes rendues lisibles, mur des trophées, récompense du jour en images. Planche Canva suivante proposée : les 6 intérieurs du Bastion (images `in_<bâtiment>.webp`), en attente du « Go ».
- v0.305 : tour complet du jeu, libellé manquant corrigé dans le détail des bonus, test `texte.js` (cherche undefined/NaN dans tous les textes).
- v0.304 : 96 illustrations de Noël intégrées, poches de gris retirées de 30 anciennes images, ménage des fichiers inutilisés, historique de `main` repris à zéro (cloner avec `--single-branch` ; 11 vieilles branches d'essai restent à supprimer sur github.com/Norbeo/Ash-Crown/branches : l'utilisateur est d'accord, mais l'espace de travail ne peut pas le faire).
- v0.303 : fins de raid, d'Arène, d'Épreuve et d'Abîme dites clairement, bilan plus court, test automatique des modes spéciaux.
- v0.302 : ennemi juré mis en avant (entrée, prime, carte « Venger »), butin des premiers niveaux toujours utile, fiche du héros à quatre onglets avant le niveau 15.
- v0.301 : fiche de compagnon refaite, synergies à former d'un bouton, défis de classe.
- v0.300 : fiche d'objet refaite, butin équipable tout de suite, inventaire en grille.
- v0.299 : album des compagnons et bestiaire en images, quêtes de la Taverne lisibles, accords corrigés.
- v0.298 : tablette lisible (portrait et couchée), options d'expédition en tuiles à interrupteur.
- v0.297 : illustrations des armes Épiques et mieux réparées, silhouettes au bestiaire, scènes d'événements éclaircies, raccourci d'entraînement à la Porte.
- v0.296 : icônes de compétences recadrées et éclaircies, album d'icônes (Reliques, Bibelots, Uniques), succès à portée d'abord, gemmes serties par « Renforcer ».
- v0.295 : durée des combats remise d'aplomb (gardiens tués en 11 à 17 tours au lieu d'attendre l'effondrement, Abîme qui monte régulièrement), bibelot équipé d'un seul geste.
- v0.294 : compétences au-delà du rang V, Saison et Constellations relues, galerie de tenues, « Renforcer » au bilan de victoire.
- v0.293 : Salle des maîtres qui monte les compétences sur place, « Renforcer la compagnie » (équipement, talents, tomes), événements à l'échelle du chapitre, fiche de l'Abîme, téléphone couché.
- v0.292 : feu de camp et coffres avec un conseil et des chances chiffrées, « Renforcer » après une déroute.
- Planches Canva de Noël : TERMINÉES et intégrées en v0.304 (96 images). Marche à suivre pour une nouvelle planche : fin de `source/art/pipeline/PLANCHES_NOEL.md`. Horloger fou, Père des corbeaux et L'Enfant de la Graine gardent leur ancienne image (meilleure). Le document Canva DAHcKJo9J4U est plein (99 pages) : en créer un nouveau. Contrôle obligatoire d'une découpe : `source/art/pipeline/restes.py`.
- Interface (v0.289) : un seul écran « Butin » (récompenses, objectifs, défis, saison, collections), Archives en table des matières, cadres allégés avec un seul bouton rouge par écran, textes agrandis, vraie mise en page sur PC, premier Bastion éclairé.

### Monstres refaits avec Canva
- **Rien n'est intégré sans l'accord de l'utilisateur.**
  - Planche A (MAHeoy5yEKU, page 81 de `DAHcKJo9J4U`) : 8 monstres intégrés ; L'Enfant de la Graine garde son image actuelle.
  - Planche B (MAHepCh7cbA, page 82) : 7 monstres intégrés le 24 déc. (v0.286). Horloger fou et Père des corbeaux gardés tels quels.
  - Chaîne : `greycut.py` → `mkmon.py` → `cx1.py` (voir CLAUDE.md).
- Après intégration d'un monstre : hauteur 800 (gardiens 1280), `cx.json`, cadrage de la tête dans `art/faces_fix.json` et `faces.json`, `flip.txt`.

## 3. Commandes

Sous Windows (Git Bash) : voir la section « Reprise (12 déc. 2026) » de CLAUDE.md.

```sh
cd /home/claude/ash-crown/source
sh build.sh                         # produit index.html (aperçu) et dist/
node test/saves.js                  # anciennes sauvegardes : 18/18
cd test && node sim.js 5 15 4       # bots rapides : doit finir par « Erreurs : aucune »
node deep.js 6 120 3                # bots longue durée (menaces, chapitres, boucliers)
node bosslvl.js                     # calibrage des gardiens
# publier (autorisé sans redemander, après un lot testé) :
cd /home/claude/ash-crown && rm -rf assets sfx && cp -r source/dist/* .
git add -A && git -c user.name=Norbeo -c user.email=norbeo@users.noreply.github.com commit -m "vX.YYY : …"
git -c push.negotiate=true push origin HEAD:main
```

À chaque publication : monter `GAME_VERSION` et ajouter une entrée à `CHANGELOG` (`src/37_160_changes_ui.js`), puis vérifier la version en ligne.

## 4. Illustrations (Canva)

Règles validées par l'utilisateur :
- **Décrire la consigne avant de lancer Canva**, montrer un aperçu avant d'intégrer. Une seule génération par « Go » ; Si Canva répond « cooling down », attendre la suivante.
- Planche paysage 16:9 de 5 figures = 1 crédit. Pour une voie VI–X : référence = le **palier V seul** (image isolée poussée dans `source/art/ref/`, dossier à recréer, importée par `upload-asset-from-url` depuis `https://norbeo.github.io/Ash-Crown/source/art/ref/…`, puis à supprimer), et chaque palier ajoute de **grandes pièces bien visibles** + une arme qui change.
- Personnage entier, deux pieds, pas de trou, silhouette étroite, cape intacte, casque jamais perdu, 3–4 zones de couleur pour les tenues.
- Document d'export : `DAHcKJo9J4U` (99 pages, plein : en créer un nouveau pour la prochaine planche). Exporter en png pro 3840, sans crédit.

Outils (dans `source/art/pipeline/`) — attention, `/tmp` est vidé d'une session à l'autre :
- `cut.py` a besoin du modèle ISNet `/tmp/claude-0/models/isnet.onnx` (à retélécharger, ex. `isnet-general-use.onnx` des versions de rembg sur GitHub) et de `onnxruntime`.
- `integ.py "<url export>" <préfixe> nom:a-b …` → `fixcut.py <nom>` → garder la plus grande composante, hauteurs de la section « Haute résolution » de CLAUDE.md → `cx.py`, `headtop.py`.
- **Poses de combat** (v0.286) : après toute nouvelle illustration de héros, refaire son masque d'arme (`rig/points.py` → `rig/masks.py '^classe'` → `rig/arms.py '^classe'` → `rig/view.py` → `rig/build.py`, puis pellicule `test/tour/strip.js`). Il faut MobileSAM dans `/tmp/sam` (dépôt ChaoningZhang/MobileSAM + `mobile_sam.pt`). Détail dans CLAUDE.md, section « Poses de combat ».
- Tenues : `HUEMAP` / `HUEZ` dans `src/37_250_chroma5_ui.js`. Trous : `holefill.py <noms>`. Agrandissement : `hd/sr.py`.
- Captures de test : `source/test/tour/` (Playwright + Chrome : `tour.js`, `combat.js`, `poses.js` (planche de poses), `all.js` (toute une classe), `film.js` (combat réel), `neuf.js` (nouveau joueur), `avance.js` (tous les écrans + relevé automatique), `modes.js` (raid, Arène, Épreuve, Abîme…), servir `dist/` sur le port 8765).

## 5. Limites à connaître

- Canva : 100 pages éditables par document → en créer un nouveau quand `DAHcKJo9J4U` sera plein.
- Sauvegarde du joueur : localStorage `couronne-de-cendres-v1` (ne pas changer la clé), ni les noms de cache du service worker, ni l'adresse du site.
