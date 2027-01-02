#!/bin/bash
# lieu.sh <région> "<url export>" [--sat= --ombre= --blancs=] : second lieu d'un chapitre → assets/bg_<région>_b.webp, essai en combat d'élite (téléphone et PC)
set -e; cd /home/claude/ash-crown/source; export NODE_PATH=$(npm root -g); r=$1; mkdir -p /home/claude/attente/lieux
[ -n "$2" ] && curl -sSf -o /home/claude/attente/lieux/${r}_raw.jpg "$2"
python3 art/pipeline/antre.py /home/claude/attente/lieux/${r}_raw.jpg assets/bg_$r.webp assets/bg_${r}_b.webp ${@:3}
sh build.sh | tail -1
curl -s -o /dev/null http://127.0.0.1:8765/ || (node test/tour/serve.js dist 8765 >/tmp/work/serve.log 2>&1 &); sleep 1
node test/tour/lieu.js /tmp/work/li_${r}_t.png t $r; node test/tour/lieu.js /tmp/work/li_${r}_p.png p $r
python3 - "$r" <<'P'
import sys; from PIL import Image
r=sys.argv[1]; g=lambda n,s: Image.open(f'/tmp/work/li_{r}_{n}.png').convert('RGB').resize(s,1)
R=Image.new('RGB',(428+6+1000,879)); R.paste(g('t',(428,879)),(0,0)); R.paste(g('p',(1000,562)),(434,0)); R.paste(Image.open(f'/home/claude/attente/lieux/{r}_raw.jpg').convert('RGB').resize((556,312),1),(434,567)); R.save(f'/tmp/work/li_{r}.jpg',quality=88)
P
