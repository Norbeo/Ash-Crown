# integ.py <url> <prefix_out> name1:a-b name2:a-b ...  (fenêtres en coordonnées 0-600)
import sys, subprocess, numpy as np
from PIL import Image
from scipy import ndimage as ndi
url, pre = sys.argv[1], sys.argv[2]; specs=[(s.split(':')[0], *map(float, s.split(':')[1].split('-'))) for s in sys.argv[3:]]
R='/tmp/claude-0/canva/raw/'; A='/home/claude/ash-crown/source/assets/'
subprocess.run(['curl','-sS','-o',R+pre+'.png',url],check=True)
im=Image.open(R+pre+'.png').convert('RGB'); W,H=im.size; k=W/600
for n,a,b in specs:
    c=im.crop((int(a*k),0,min(W,int(b*k)),H)); s=max(c.width,H); sq=Image.new('RGB',(s,s),im.getpixel((5,5))); sq.paste(c,((s-c.width)//2,(s-H)//2)); sq.save(R+n+'.png')
subprocess.run(['python3','cut.py']+[n for n,_,_ in specs],cwd='/home/claude/ash-crown/source/art/pipeline',check=True,stdout=subprocess.DEVNULL)
import os,shutil; os.makedirs('/tmp/work/bak',exist_ok=True); ims=[]
for n,_,_ in specs:
    if os.path.exists(A+n+'.webp') and not os.path.exists('/tmp/work/bak/'+n+'.webp'): shutil.copy(A+n+'.webp','/tmp/work/bak/')
    c=Image.open(f'/tmp/claude-0/canva/cut/{n}.png').convert('RGBA'); m=np.asarray(c)[...,3]>40; lab,kk=ndi.label(m)
    if kk>1:
        sz=ndi.sum(m,lab,range(1,kk+1)); keep=ndi.binary_dilation(lab==(np.argmax(sz)+1),iterations=3)
        arr=np.asarray(c).copy(); arr[...,3]=np.where(keep,arr[...,3],0); c=Image.fromarray(arr); c=c.crop(c.getbbox())
    c=c.resize((int(c.width*430/c.height),430),Image.LANCZOS); c.save(A+n+'.webp','WEBP',quality=90,method=6); ims.append(c); print(n,c.size)
out=Image.new('RGB',(sum(x.width+10 for x in ims),430),(110,110,110)); x=0
for c in ims: out.paste(c,(x,0),c); x+=c.width+10
out.save(f'/tmp/work/{pre}_new.png')
