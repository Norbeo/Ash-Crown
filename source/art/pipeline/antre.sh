#!/bin/bash
# antre.sh <région> "<url export>" : télécharge, prépare et essaie un antre en combat (rien n'est publié)
set -e; cd /home/claude/ash-crown/source; export NODE_PATH=$(npm root -g); r=$1; mkdir -p art/attente /home/claude/attente/antres
[ -n "$2" ] && curl -sSf -o /home/claude/attente/antres/${r}_raw.jpg "$2"
python3 art/pipeline/antre.py /home/claude/attente/antres/${r}_raw.jpg assets/bg_$r.webp art/attente/bg_${r}_boss.webp ${@:3}
sh build.sh | tail -1; for f in art/attente/bg_*_boss.webp; do b=$(basename $f .webp); cp $f dist/assets/; sed -i "s/window.ART_LIST=\[/window.ART_LIST=[\"$b\",/" dist/index.html; done
curl -s -o /dev/null http://127.0.0.1:8765/ || (node test/tour/serve.js dist 8765 >/tmp/work/serve.log 2>&1 &); sleep 1
node test/tour/antre.js /tmp/work/an_${r}_t t $r x; node test/tour/antre.js /tmp/work/an_${r}_p p $r x
python3 - "$r" <<'P'
import sys; from PIL import Image
r=sys.argv[1]; g=lambda n,s: Image.open(f'/tmp/work/an_{r}_{n}_c.png').convert('RGB').resize(s,1)
R=Image.new('RGB',(428+6+1000,879)); R.paste(g('t',(428,879)),(0,0)); R.paste(g('p',(1000,562)),(434,0)); R.paste(Image.open(f'/home/claude/attente/antres/{r}_raw.jpg').convert('RGB').resize((556,312),1),(434,567)); R.save(f'/tmp/work/an_{r}.jpg',quality=88)
P
