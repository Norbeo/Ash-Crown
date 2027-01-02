import sys,os,re,glob,numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps
sys.path.insert(0,'/home/claude/ash-crown/source/art/pipeline/rig'); from points import expand
R=expand(); A='/home/claude/ash-crown/source/assets/hero_'; M='/tmp/work/rig/mask/'; flip=set(l.strip() for l in open('/home/claude/ash-crown/source/art/flip.txt'))
out,pat=sys.argv[1],sys.argv[2]; C=int(sys.argv[3]) if len(sys.argv)>3 else 11
K=[k for k in sorted(R) if re.search(pat,k)]; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); h=330; cw=230
W=Image.new('RGB',(C*cw,-(-len(K)//C)*(h+16)),(70,70,78)); d=ImageDraw.Draw(W)
for i,k in enumerate(K):
    im=Image.open(A+k+'.webp').convert('RGBA'); 
    if 'hero_'+k in flip: im=ImageOps.mirror(im)
    a=np.array(im).astype(float); 
    for j,w in enumerate(R[k]):
        f=f'{M}{k}_{j}.png'
        g=f'{M}{k}_b{j}.png'
        if os.path.exists(g): m=np.array(Image.open(g))/255.; a[...,:3]=a[...,:3]*(1-m[...,None]*.5)+np.array((60,255,90))*m[...,None]*.5
        if os.path.exists(f): m=np.array(Image.open(f))/255.; a[...,:3]=a[...,:3]*(1-m[...,None]*.6)+np.array([(255,40,200),(60,230,255)][j])*m[...,None]*.6
    im=Image.fromarray(a.astype(np.uint8)); s=h/im.height; im=im.resize((int(im.width*s),h)); x=(i%C)*cw; y=(i//C)*(h+16)+14; W.paste(im,(x,y),im); d.text((x+2,y-13),k,font=F,fill=(255,230,150))
    for w in R[k]:
        q=h/300; gx,gy=w['g']; tx,ty=w['t']; d.ellipse((x+gx*q-4,y+gy*q-4,x+gx*q+4,y+gy*q+4),fill=(255,240,0)); d.ellipse((x+tx*q-4,y+ty*q-4,x+tx*q+4,y+ty*q+4),fill=(0,255,0))
W.save(out,quality=88); print(W.size)
