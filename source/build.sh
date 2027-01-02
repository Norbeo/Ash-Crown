#!/bin/sh
# Assemble le jeu : index.html (aperçu publié) et dist/ (appli installable)
cd "$(dirname "$0")"
TMPB="${TMPDIR:-/tmp}/cc-build"; mkdir -p "$TMPB"; OUT="$TMPB/all.js"
# liste des illustrations livrées et de celles à retourner (lues par 17_000_art_images.js)
# planches d'illustrations (icônes d'objets, armures de voie) régénérées à chaque assemblage
# (seulement si Python est disponible ; sinon les planches déjà présentes dans assets/ sont livrées telles quelles)
if python3 -c "import PIL" >/dev/null 2>&1; then
  python3 art/mkatlas.py >/dev/null 2>&1
  python3 art/mkatlas2.py >/dev/null 2>&1
  python3 art/pipeline/lumieres.py >/dev/null || exit 1 # lumières des décors (17_020)
fi
# noms listés dans une planche (lecture JSON par node, Python n'est pas toujours installé)
atlasNames() { node -e "try{const n=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8')).n;console.log((Array.isArray(n)?n:Object.keys(n)).join(' '))}catch(e){}" "$1"; }
# contrôle : fonctions déclarées deux fois (la dernière l'emporte, la première est du code mort)
node test/dups.js || exit 1
# bruitages en trop (variantes 3 et 4) : non livrés, pour rester sous la limite de fichiers de l'artefact
SFX_SKIP="^fx_[a-z]+_[34]\.mp3$"
ARTV=$(cd assets && md5sum *.webp 2>/dev/null | awk '{n=$2; sub(/\.webp$/,"",n); printf "%s\"%s\":\"%s\"", (c++?",":""), n, substr($1,1,7)}')
ARTJS="window.ART_V={$ARTV};window.ART_LIST=Object.keys(window.ART_V);window.RIG=$(cat art/rig.json 2>/dev/null || echo {});window.ART_META=$(cat art/meta.json 2>/dev/null | tr -d '\n' || echo {});window.ART_CX=$(cat art/cx.json 2>/dev/null || echo {});window.ART_LIGHT=$(cat art/lights.json 2>/dev/null || echo {});window.ART_FACE=$(cat art/faces.json 2>/dev/null || echo {});window.ART_HFACE=$(cat art/hface.json 2>/dev/null || echo {});window.ART_SKIN=$(cat art/skin.json 2>/dev/null || echo {});window.UI_ATLAS=$(cat art/ui_atlas.json 2>/dev/null || echo null);window.IT_ATLAS=$(cat art/it_atlas.json 2>/dev/null || echo null);window.SFX_LIST=[$(ls sfx 2>/dev/null | grep -Ev "$SFX_SKIP" | sed -n 's/\.mp3$//p' | sed 's/.*/"&"/' | paste -sd,)];window.ART_FLIP=[$(grep -v '^#' art/flip.txt 2>/dev/null | grep . | sed 's/.*/"&"/' | paste -sd,)];"
{ echo "$ARTJS"; cat src/0*.js src/1*.js src/2*.js src/3*.js; } > $OUT && node --check $OUT || exit 1
PWAHEAD='<meta name="theme-color" content="#07060a">
<meta name="color-scheme" content="dark">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Cinderealm">
<link rel="manifest" href="manifest.webmanifest?v=3">
<link rel="apple-touch-icon" href="apple-touch-icon.png?v=3">
<link rel="icon" type="image/png" href="favicon-64.png?v=3">'
{ echo "$PWAHEAD"; cat src/head.html src/body.html; echo "<script>"; cat $OUT; echo "</script>"; } > index.html
VER=$(md5sum $OUT src/head.html | md5sum | cut -c1-10)
rm -rf dist && mkdir -p dist
{ echo '<!doctype html><html lang="fr"><head><meta charset="utf-8">'
  echo '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">'
  # tablette en portrait : mise en page du téléphone, agrandie (640 px de large), au lieu de la mise en page PC en tout petit
  echo '<script>(function(){var M=document.querySelector("meta[name=viewport]"),D=M.content,q=matchMedia("(orientation:portrait)");function f(){var w=Math.min(screen.width,screen.height),t=matchMedia("(pointer:coarse)").matches&&w>=700&&w<1200&&q.matches;window.VPK=t?w/640:1;var c=t?"width=640, viewport-fit=cover, user-scalable=no":D;if(M.content!==c)M.content=c}f();if(q.addEventListener)q.addEventListener("change",f);else if(q.addListener)q.addListener(f)})()</script>'
  echo "$PWAHEAD"; cat src/head.html; echo '<script>'; cat src/ios.js; echo '</script></head><body>'; cat src/body.html
  echo '<script>window.CC_SW = 1;</script><script>'; cat $OUT; echo '</script></body></html>'; } > dist/index.html
node tools/pack.js dist/index.html "{$ARTV}" || exit 1
cp pwa/manifest.webmanifest pwa/*.png dist/ 2>/dev/null
[ -d assets ] && cp -r assets dist/
# icônes d'interface regroupées dans assets/ui_atlas.webp : les fichiers séparés ne sont pas livrés
[ -f art/ui_atlas.json ] && for n in $(atlasNames art/ui_atlas.json); do rm -f dist/assets/ui_$n.webp; done
[ -d sfx ] && cp -r sfx dist/ && for f in $(ls sfx | grep -E "$SFX_SKIP"); do rm -f dist/sfx/$f; done
# icônes d'objets regroupées dans assets/it_atlas.webp
[ -f art/it_atlas.json ] && for n in $(atlasNames art/it_atlas.json); do rm -f dist/assets/$n.webp; done
# empreintes du CONTENU (et non des dates : une copie du dépôt sur une autre machine ne doit pas vider le cache des joueurs)
ARTVER=$(echo "$ARTV" | md5sum | cut -c1-8); SFXVER=$( (cd sfx 2>/dev/null && md5sum *.mp3) | md5sum | cut -c1-8)
sed "s/__VERSION__/$VER/;s/__ARTVER__/$ARTVER/;s/__SFXVER__/$SFXVER/" pwa/sw.template.js > dist/sw.js
echo "build ok · $(wc -c < index.html) octets · v$VER"
