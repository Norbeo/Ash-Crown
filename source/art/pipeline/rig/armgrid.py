import sys
from PIL import Image, ImageOps, ImageDraw
A='/home/claude/ash-crown/source/assets/hero_'; flip=set(l.strip() for l in open('/home/claude/ash-crown/source/art/flip.txt'))
out=sys.argv[1]; K=sys.argv[2].split(','); y0,y1=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (40,230); s=2.7; cw=int(205*s); W=Image.new('RGB',(len(K)*cw,int((y1-y0)*s)),(120,120,128)); d=ImageDraw.Draw(W)
for i,k in enumerate(K):
    im=Image.open(A+k+'.webp').convert('RGBA'); 
    if 'hero_'+k in flip: im=ImageOps.mirror(im)
    im=im.resize((int(im.width*300*s/im.height),int(300*s)),Image.LANCZOS); im=im.point(lambda v:v)
    r,g,b,a=im.split(); f=lambda v:min(255,int(v*1.5+14)); im=Image.merge('RGBA',(r.point(f),g.point(f),b.point(f),a)); im=im.crop((0,int(y0*s),cw,int(y1*s))); W.paste(im,(i*cw,0),im)
    for q in range(0,205,20): d.line((i*cw+q*s,0,i*cw+q*s,W.height),fill=(200,200,90) if q%100==0 else (150,150,70)); d.text((i*cw+q*s+2,0),str(q),fill=(255,255,0))
    for q in range(y0-y0%20+20,y1,20): d.line((i*cw,(q-y0)*s,i*cw+cw,(q-y0)*s),fill=(70,150,150)); d.text((i*cw+1,(q-y0)*s+1),str(q),fill=(0,255,255))
    d.text((i*cw+60,14),k,fill=(255,255,255))
W.save(out,quality=88); print(W.size)
