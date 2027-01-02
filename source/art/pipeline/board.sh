# board.sh NOM URL clé1 … clé6 : télécharge, découpe, planche de contrôle (découpes sur fond sombre et clair)
n=$1; u=$2; shift 2; cd /tmp/work/canva; curl -sS -o $n.png "$u"; python3 -c "from PIL import Image; print(Image.open('$n.png').size)"
rm -rf cut_$n; python3 /home/claude/ash-crown/source/art/pipeline/greycut.py $n.png cut_$n "$@" --cols 3 --rows 2
python3 - $n "$@" <<'P'
import sys
from PIL import Image
n=sys.argv[1];K=sys.argv[2:];S=Image.new('RGB',(3*640,4*520))
for i,k in enumerate(K):
    im=Image.open(f'/tmp/work/canva/cut_{n}/{k}.png'); print(k,im.size); im.thumbnail((620,500))
    for j,c in enumerate([(40,24,20),(150,150,165)]):
        t=Image.new('RGB',(640,520),c); t.paste(im,((640-im.width)//2,510-im.height),im); S.paste(t,((i%3)*640,(i//3)*520+j*1040))
S.save(f'/tmp/work/canva/chk_{n}.jpg',quality=88)
P
