# fete.py FE1 a b c d : découpe une planche 2 × 2 (/tmp/work/canva/FE1.png) en peintures de fête entières (assets/in_fete_<id>.webp, 1680 de large) ; « - » saute une case
import sys
from PIL import Image
B=Image.open(f'/tmp/work/canva/{sys.argv[1]}.png').convert('RGB'); D='/home/claude/ash-crown/source/assets/'
for i,k in enumerate(sys.argv[2:6]):
    if k=='-': continue
    x=6 if i%2==0 else 1932; y=4 if i<2 else 1092; q=B.crop((x,y,x+1898,y+1064)).resize((1680,942),Image.LANCZOS); q.save(D+f'in_fete_{k}.webp','WEBP',quality=76,method=6); print(k,q.size)
