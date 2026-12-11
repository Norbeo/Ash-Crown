# Reprendre « Le Royaume des Cendres » dans une nouvelle conversation

## 1. Message à coller au début de la conversation

> Je travaille sur mon jeu **Le Royaume des Cendres** (dépôt GitHub `Norbeo/Ash-Crown`, jeu publié sur https://norbeo.github.io/Ash-Crown/ et sur l'artefact Claude 3TpnX8Uvf8GysDsHdz82PU).
> Attache le dépôt, clone-le dans `/home/claude/ash-crown`, puis lis **en entier** `CLAUDE.md` (surtout les sections « Reprise ») et `source/REPRISE.md` avant de toucher à quoi que ce soit. Réponds toujours en français.
> Ce que je veux modifier : …

## 2. État au 7 décembre 2026 (v0.273)

- Jeu complet : 15 classes (paliers I–V + 2 voies VI–X chacune, toutes repeintes), 20 chapitres + l'Abîme, 63 compagnons, cycles de nouvelle partie, Bastion à 7 bâtiments.
- Vanilla JS + Canvas 2D, PWA. Code dans `source/src/` (concaténé par ordre de nom : 00–08 logique testable sous node, 10–39 rendu et interface). La dernière déclaration d'une fonction l'emporte : beaucoup de fichiers `37z…` enveloppent ou redéfinissent des fonctions plus anciennes.
- Tour du jeu du 7 déc. : aucune erreur JavaScript sur téléphone ni PC (titre, nouvelle partie, Bastion, les 7 bâtiments, Compagnie, Archives, Options, préparation, carte, combat) ; `sim.js 20 40 5` et `deep.js 6 120 3` sans erreur.
- Derniers correctifs : têtes des héros alignées en combat (`art/meta.json` = haut de tête mesuré, `HERO_TOP_MAX` .25 dans `17_000_art_images.js`), bouclier du duo Rempart plafonné.

## 3. Commandes

Sous Windows (Git Bash) : voir la section « Reprise (12 déc. 2026) » de CLAUDE.md (node de Morphy, outils dans C:UsersPC_Gamercc-tools, tours visuels avec Edge).
Tests ajoutés : `node test/saves.js` (sauvegardes anciennes), `node test/stack.js` (cumul des bonus), `test/dups.js` (lancé par build.sh).

```sh
cd /home/claude/ash-crown/source
sh build.sh                         # produit index.html (aperçu) et dist/
cd test && node sim.js 5 15 4       # bots rapides : doit finir par « Erreurs : aucune »
node deep.js 6 120 3                # bots longue durée (menaces, chapitres, boucliers)
node bosslvl.js                     # calibrage des gardiens
# publier (autorisé sans redemander, après un lot testé) :
cd /home/claude/ash-crown && rm -rf assets sfx && cp -r source/dist/* .
git add -A && git -c user.name=Norbeo -c user.email=norbeo@users.noreply.github.com commit -m "vX.YYY : …

Co-Authored-By: Claude …"
git -c push.negotiate=true push origin HEAD:main
# puis republier l'artefact 3TpnX8Uvf8GysDsHdz82PU avec les fichiers de dist/ qui ont changé (au minimum index.html et sw.js)
```

À chaque publication : monter `GAME_VERSION` et ajouter une entrée à `CHANGELOG` (`src/37_160_changes_ui.js`).

## 4. Illustrations (Canva)

Règles validées par l'utilisateur :
- **Décrire la consigne avant de lancer Canva**, une seule génération par « Go », montrer un aperçu avant d'intégrer. Si Canva répond « cooling down », attendre le Go suivant. Aucune tâche planifiée automatique.
- Planche paysage 16:9 de 5 figures = 1 crédit. Pour une voie VI–X : référence = le **palier V seul** (image isolée poussée dans `source/art/ref/`, importée par `upload-asset-from-url` depuis `https://norbeo.github.io/Ash-Crown/source/art/ref/…`), et chaque palier ajoute de **grandes pièces bien visibles** (couleur claire/contrastée) + une arme qui change ; sinon Canva recopie la même figure.
- Personnage entier, deux pieds, pas de trou, silhouette étroite, cape intacte, casque jamais perdu, 3–4 zones de couleur pour les tenues.
- Document d'export : `DAHcKJo9J4U`, page 40 (élément `PBC1SLF1d9Hx9cjc-LB7hNbL8wvyZqymH` : update_fill + crop_media 0,0,1920,1080 → commit → export png pro 3840).

Outils (dans `source/art/pipeline/`) — attention, `/tmp` est vidé d'une session à l'autre :
- `cut.py` a besoin du modèle ISNet `/tmp/claude-0/models/isnet.onnx` (à retélécharger, ex. `isnet-general-use.onnx` des versions de rembg sur GitHub) et de `onnxruntime`.
- `integ.py "<url export>" <préfixe> nom:a-b …` (fenêtres sur une échelle 0–600) → `fixcut.py <nom>` → garder la plus grande composante, hauteur 430 (héros) → mettre à jour `art/hface.json`, `art/skin.json`, puis `python3 art/pipeline/cx.py` et `python3 art/pipeline/headtop.py`.
- Tenues : `HUEMAP` / `HUEZ` dans `src/37_250_chroma5_ui.js`.
- Trous dans une découpe : `holefill.py <noms>` (sauvegarde dans /tmp/work/holefix_bak).
- Captures de test : `source/test/tour/` (Playwright + Chrome : `tour.js`, `combat.js`, servir `dist/` sur le port 8765).

## 5. Limites à connaître

- Artefact : 511 fichiers maximum par version, `dist/` en compte 508 → regrouper des images (planches `mx_`, `px_`, `hx_` via `art/mkatlas2.py`) avant d'en ajouter.
- Canva : 100 pages éditables par document → en créer un nouveau quand `DAHcKJo9J4U` sera plein.
- Sauvegarde du joueur : localStorage `couronne-de-cendres-v1` (ne pas changer la clé).
