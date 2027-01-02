# recut.py : redécoupe les 15 planches d'icônes de compétences case par case, en haute définition.
# Pour chaque case de l'ancienne planche (bien cadrée, 128 px), on retrouve sa place exacte dans la page Canva exportée en 3840.
import sys, json, subprocess, numpy as np, cv2, io
from PIL import Image
P=dict(arbaletriere='B099',berserker='B094',chasseur_sorcieres='C007',exorciste='C009',gardien_runes='C005',hallebardier='C008',medecin_peste='C006',menestrel='B092',necromancien='C004',ombre='B097',pretresse='B087',pyromancien='B101',revenant='B085',sorciere='B089',templier='B083')
M=json.load(open('/home/claude/ash-crown/source/art/pipeline/hd/match.json'))
S=208
for c in (sys.argv[1:] or P):
    old=Image.open(io.BytesIO(subprocess.check_output(['git','-C','/home/claude/ash-crown','show',f'a71bd88:source/assets/sk_{c}.webp']))).convert('RGB'); o=np.asarray(old)
    pg=cv2.cvtColor(cv2.imread(f'/tmp/hd/pages/{P[c]}.jpg'),cv2.COLOR_BGR2RGB); H,W=pg.shape[:2]; k=W/1920
    # recherche à l'échelle réduite : case de 128 px → taille t dans la page réduite (largeur 1920)
    sm=cv2.resize(pg,(1920,round(H/k)),interpolation=cv2.INTER_AREA); g=cv2.cvtColor(sm,cv2.COLOR_RGB2GRAY)
    gq=cv2.resize(g,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); boxes=[];sc=[]
    for i in range(20):
        r,q=divmod(i,5); t=cv2.cvtColor(o[r*128:r*128+128,q*128:q*128+128],cv2.COLOR_RGB2GRAY)[6:122,6:122]
        def look(img,z,ss,win=None):
            best=(-1,)
            for s in ss:
                n=round(116*s*z); T=cv2.resize(t,(n,n),interpolation=cv2.INTER_AREA if s*z<1 else cv2.INTER_CUBIC); ox=oy=0; im=img
                if win: ox,oy=[max(0,int(v*z-14)) for v in win]; im=img[oy:oy+n+40,ox:ox+n+40]
                if n>=min(im.shape):continue
                R=cv2.matchTemplate(im,T,cv2.TM_CCOEFF_NORMED); _,v,_,l=cv2.minMaxLoc(R)
                if v>best[0]: best=(v,s,(l[0]+ox)/z-6*s,(l[1]+oy)/z-6*s)
            return best
        c0=look(gq,.25,np.arange(1.2,2.5,.03)); best=look(g,1,np.arange(c0[1]-.08,c0[1]+.081,.01),(c0[2]+6*c0[1],c0[3]+6*c0[1]))
        boxes.append(best); sc.append(round(best[0],2))
    out=Image.new('RGB',(5*S,4*S)); pim=Image.fromarray(pg)
    for i,(v,s,x,y) in enumerate(boxes):
        r,q=divmod(i,5); b=(x*k,y*k,(x+128*s)*k,(y+128*s)*k); out.paste(pim.crop(tuple(round(z) for z in b)).resize((S,S),Image.LANCZOS),(q*S,r*S))
    out.save(f'/tmp/work/sk/{c}.png'); print(c,'min',min(sc),'éch',sorted(set(round(b[1],2) for b in boxes)),flush=True)
