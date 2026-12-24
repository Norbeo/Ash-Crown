# Reprendre « Cinderealm » dans une nouvelle conversation

## 1. Message à coller au début de la conversation

> Je travaille sur mon jeu **Cinderealm** (dépôt GitHub `Norbeo/Ash-Crown`, jeu publié sur https://norbeo.github.io/Ash-Crown/).
> Attache le dépôt, clone-le dans `/home/claude/ash-crown`, puis lis **en entier** `CLAUDE.md` (surtout les sections de décembre 2026) et `source/REPRISE.md` avant de toucher à quoi que ce soit. Réponds toujours en français.
> Ce que je veux modifier : …

## 2. État au 25 décembre 2026 (v0.289)

- Jeu complet : 15 classes (paliers I–V + 2 voies VI–X chacune), 20 chapitres + l'Abîme, 63 compagnons, cycles de nouvelle partie, Bastion à 7 bâtiments. Illustrations en haute résolution (v0.279).
- Interface simplifiée (v0.280 à v0.284) : une seule action évidente par écran, le détail replié, aucune mécanique de pression. Butin unique au Bastion, Forge par héros, relique au choix après chaque élite, fiche du gardien courte, veillée « Faire au mieux ».
- Publication : GitHub Pages uniquement (plus d'artefact Claude, Morphy en pause).
- Vanilla JS + Canvas 2D, PWA. Code dans `source/src/` (`NN_XXX_nom.js`, concaténé par ordre de nom : 00–08 logique testable sous node, 10–39 rendu et interface). `test/dups.js` refuse une fonction déclarée deux fois : envelopper ou modifier l'original.

- Poses de combat animées (v0.286) : héros, monstres et compagnons, sans illustration de plus. Bras articulés, épaule et coude (v0.287), pour toutes les classes qui tiennent leur arme bras pendant. Les 225 illustrations ont été contrôlées une par une (v0.288, `test/tour/all.js`).
- Combat stable (v0.288) : barre du bas de hauteur fixe, récit de l'action pendant le tour des autres, textes sans chevauchement. Cartes de la Ménagerie et de la Taverne à un seul bouton, « Voir la suite » dans les longues listes.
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
- **Décrire la consigne avant de lancer Canva**, une seule génération par « Go », montrer un aperçu avant d'intégrer. Si Canva répond « cooling down », attendre le Go suivant. Aucune tâche planifiée automatique.
- Planche paysage 16:9 de 5 figures = 1 crédit. Pour une voie VI–X : référence = le **palier V seul** (image isolée poussée dans `source/art/ref/`, importée par `upload-asset-from-url` depuis `https://norbeo.github.io/Ash-Crown/source/art/ref/…`), et chaque palier ajoute de **grandes pièces bien visibles** + une arme qui change.
- Personnage entier, deux pieds, pas de trou, silhouette étroite, cape intacte, casque jamais perdu, 3–4 zones de couleur pour les tenues.
- Document d'export : `DAHcKJo9J4U` (81 pages, 100 éditables au maximum). Exporter en png pro 3840, sans crédit.

Outils (dans `source/art/pipeline/`) — attention, `/tmp` est vidé d'une session à l'autre :
- `cut.py` a besoin du modèle ISNet `/tmp/claude-0/models/isnet.onnx` (à retélécharger, ex. `isnet-general-use.onnx` des versions de rembg sur GitHub) et de `onnxruntime`.
- `integ.py "<url export>" <préfixe> nom:a-b …` → `fixcut.py <nom>` → garder la plus grande composante, hauteurs de la section « Haute résolution » de CLAUDE.md → `cx.py`, `headtop.py`.
- **Poses de combat** (v0.286) : après toute nouvelle illustration de héros, refaire son masque d'arme (`rig/points.py` → `rig/masks.py '^classe'` → `rig/arms.py '^classe'` → `rig/view.py` → `rig/build.py`, puis pellicule `test/tour/strip.js`). Il faut MobileSAM dans `/tmp/sam` (dépôt ChaoningZhang/MobileSAM + `mobile_sam.pt`). Détail dans CLAUDE.md, section « Poses de combat ».
- Tenues : `HUEMAP` / `HUEZ` dans `src/37_250_chroma5_ui.js`. Trous : `holefill.py <noms>`. Agrandissement : `hd/sr.py`.
- Captures de test : `source/test/tour/` (Playwright + Chrome : `tour.js`, `combat.js`, `poses.js` (planche de poses), `all.js` (toute une classe), `film.js` (combat réel), `neuf.js` (nouveau joueur), `avance.js` (tous les écrans + relevé automatique), servir `dist/` sur le port 8765).

## 5. Limites à connaître

- Canva : 100 pages éditables par document → en créer un nouveau quand `DAHcKJo9J4U` sera plein.
- Sauvegarde du joueur : localStorage `couronne-de-cendres-v1` (ne pas changer la clé), ni les noms de cache du service worker, ni l'adresse du site.
