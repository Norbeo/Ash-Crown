#!/bin/bash
# lieu2.sh <région> "<url>" [options] : comme lieu.sh, mais rogne d'abord les bords (2,2 %)
cd /home/claude/ash-crown/source; curl -sSf -o /home/claude/attente/lieux/$1_raw.jpg "$2" && python3 - "$1" <<'P'
import sys; from PIL import Image
p=f'/home/claude/attente/lieux/{sys.argv[1]}_raw.jpg'; im=Image.open(p); w,h=im.size; m=.022; im.crop((int(w*m),int(h*m),int(w*(1-m)),int(h*(1-m)))).resize((3840,2160),Image.LANCZOS).save(p,quality=95)
P
bash /tmp/work/lieu.sh $1 "" ${@:3}
