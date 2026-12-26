# Lisibilité des icônes d'interface : les icônes trop sombres pour le fond brun du jeu sont éclaircies et cernées d'un filet clair.
#   python3 art/pipeline/icones.py            planche avant / après (/tmp/work/icones.jpg), rien n'est écrit
#   --motif=tr_,wpn_ --force=.68 : icônes d'objets (planche it_atlas), plus légèrement (montrées plus grand)
#   python3 art/pipeline/icones.py --ecrire   réécrit assets/ui_*.webp ; relancer ensuite build.sh (planche ui_atlas)
# Mesure : 92e centile de la clarté, à 44 px, posée sur le fond du jeu. Sous SEUIL, l'icône est reprise.
import sys, glob, os, numpy as np, cv2
from PIL import Image, ImageDraw
SEUIL, BUT, FOND = 104, 214, 18
def note(a):
    x=np.asarray(a.resize((44,44),Image.LANCZOS)).astype(float); al=x[...,3]/255; return float(np.percentile((x[...,:3]@[.299,.587,.114])*al+FOND*(1-al),92))
def reprise(a,force=1.):
    x=np.asarray(a).astype(np.float32); al=x[...,3]/255; rgb=x[...,:3]/255; m=al>.35
    if m.sum()<30: return a
    L=rgb.max(2)*.75+rgb@np.array([.299,.587,.114],np.float32)*.25; hi=max(np.percentile(L[m],96),.08); lo=np.percentile(L[m],4)
    t=np.clip((L-lo)/(hi-lo),0,1.25); n=note(a); g=.62 if n<45 else .72 if n<75 else .84            # ombres ouvertes d'autant plus que l'icône est sombre
    cible=(.10+.90*np.power(np.clip(t,0,1),g))*BUT/255; cible=np.where(t>1,cible+(t-1)*.2,cible); cible=np.maximum(L+(cible-L)*force,L)
    k=(cible/np.maximum(L,.02))[...,None]; out=rgb*np.minimum(k,9); gris=out@np.array([.299,.587,.114],np.float32); sat=.92+.14*np.clip((rgb.max(2)-rgb.min(2))/np.maximum(rgb.max(2),.02),0,1)[...,None]
    out=gris[...,None]+(out-gris[...,None])*sat; out=np.clip(out,0,1)
    # filet clair autour de la silhouette
    s=max(1,round(a.width/96)); d=cv2.dilate(al,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*s+1,2*s+1))); d=cv2.GaussianBlur(d,(0,0),.7*s); f=np.clip(d-al,0,1)*(.75 if n<60 else .5)
    A=al+f*(1-al); C=(out*al[...,None]+np.array([.80,.66,.44],np.float32)*(f*(1-al))[...,None])/np.maximum(A,1e-4)[...,None]
    return Image.fromarray(np.dstack([np.clip(C,0,1)*255,np.clip(A,0,1)*255]).astype(np.uint8),'RGBA')
if __name__=='__main__':
    R=[]; FO=next((float(a.split('=')[1]) for a in sys.argv if a.startswith('--force=')),1.)
    M=next((a.split('=')[1] for a in sys.argv if a.startswith('--motif=')),'ui_')
    for f in sorted(g for m in M.split(',') for g in glob.glob(f'assets/{m}*.webp')):
        if 'atlas' in f: continue
        a=Image.open(f).convert('RGBA'); n=note(a)
        if n<SEUIL: R.append((n,f,a,reprise(a,FO)))
    R.sort(key=lambda r:r[0]); print(len(R),'icônes reprises ; clarté', round(np.mean([r[0] for r in R])),'→',round(np.mean([note(r[3]) for r in R])))
    N=24; W=70; I=Image.new('RGB',(N*W,((len(R)+N-1)//N)*112),(22,17,14)); d=ImageDraw.Draw(I)
    for i,(n,f,a,b) in enumerate(R):
        x,y=i%N*W+12,i//N*112; p=a.resize((44,44),Image.LANCZOS); q=b.resize((44,44),Image.LANCZOS); I.paste(p,(x,y+2),p); I.paste(q,(x,y+50),q); d.text((x-10,y+96),os.path.basename(f)[:-5].split('_',1)[1][:11],fill=(150,150,90))
    os.makedirs('/tmp/work',exist_ok=True); I.save('/tmp/work/icones.jpg',quality=92)
    if '--ecrire' in sys.argv:
        for n,f,a,b in R: b.save(f,quality=92,method=6)
