# Poches de fond gris oubliées dans une découpe (entre un bras et le corps, sous une aile, dans l'anneau d'une hache…).
#   python3 restes.py planche.jpg assets/mon_x.webp …            planche de contrôle sur fond vif, chaque poche numérotée
#   python3 restes.py --retire 0,3 assets/mon_x.webp              retire les poches 0 et 3 de cette image (réécrite sur place)
# Toujours regarder la planche avant de retirer : un drap, une lame ou une armure grise ressemble à du fond.
# Le défaut ne se voit PAS sur fond sombre : contrôler toute nouvelle découpe sur fond magenta ou vert vif.
import sys, numpy as np, cv2
from PIL import Image, ImageDraw
def poches(a):
    H=a.shape[0]; rgb=a[...,:3].astype(np.float32); L=rgb.mean(2); S=np.ptp(rgb,axis=2); f=lambda k:np.sqrt(np.maximum(cv2.blur(L*L,(k,k))-cv2.blur(L,(k,k))**2,0)); s5,s3=f(5),f(3)
    m=((a[...,3]>120)&(L>70)&(L<175)&(S<13)&(s5<4)).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); R=[]
    for k in range(1,n):
        if st[k,4]<H*H*1e-4: continue
        z=lab==k; e=cv2.erode(z.astype(np.uint8),np.ones((3,3),np.uint8))>0; e=e if e.sum()>5 else z
        if s3[e].mean()<1.25 and S[e].mean()<6 and L[e].std()<4.5 and 84<L[e].mean()<165: R.append((int(st[k,4]),*[int(v) for v in st[k,:4]]))
    return sorted(R,reverse=True)
def retire(a,zones,tol=9):
    rgb=a[...,:3].astype(np.float32); al=a[...,3]; L=rgb.mean(2); sd=np.sqrt(np.maximum(cv2.blur(L*L,(3,3))-cv2.blur(L,(3,3))**2,0)); out=np.zeros(L.shape,np.float32)
    for s,x,y,w,h in zones:
        z=np.zeros(L.shape,bool); z[y:y+h,x:x+w]=1; core=z&(sd<1.3)&(al>200)&(np.ptp(rgb,axis=2)<14)&(L>80)&(L<170)
        if core.sum()<5: continue
        c=np.median(rgb[core],0); m=cv2.morphologyEx(((np.abs(rgb-c).max(2)<tol)&(al>60)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8)); n,lab,_,_=cv2.connectedComponentsWithStats(m,connectivity=4)
        for j in range(1,n):
            q=lab==j; i=(q&core).sum()
            if i>.25*core.sum() or i>.5*q.sum(): out[q]=1
    fr=(cv2.dilate(out,np.ones((3,3),np.uint8))>0)&(out==0)&(L>58); out[fr]=.55; out=np.maximum(cv2.GaussianBlur(out,(3,3),0),(out>=1)*1.)
    b=a.copy(); b[...,3]=(al*(1-np.clip(out,0,1))).astype(np.uint8); return b
if __name__=='__main__':
    A=sys.argv[1:]
    if A[0]=='--retire':
        a=np.array(Image.open(A[2]).convert('RGBA')); R=poches(a); Image.fromarray(retire(a,[R[int(i)] for i in A[1].split(',')])).save(A[2],quality=90,method=6); sys.exit()
    T=[]
    for f in A[1:]:
        a=np.array(Image.open(f).convert('RGBA'))
        for i,(s,x,y,w,h) in enumerate(poches(a)):
            im=Image.fromarray(a); bg=Image.new('RGB',im.size,(0,190,60)); bg.paste(im,(0,0),im); r=int(max(w,h)*.8+25); T.append((f"{i} {f.split('/')[-1][:-5]}",bg.crop((x+w//2-r,y+h//2-r,x+w//2+r,y+h//2+r)).resize((260,260),3)))
    N=7; I=Image.new('RGB',(N*264,max(1,(len(T)+N-1)//N)*276)); d=ImageDraw.Draw(I)
    for j,(t,c) in enumerate(T): I.paste(c,(j%N*264,j//N*276+14)); d.text((j%N*264,j//N*276+1),t,fill=(255,255,120))
    I.save(A[0],quality=88); print(len(T),'poches')
