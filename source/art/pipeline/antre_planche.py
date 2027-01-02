# antre_planche.py sortie.jpg "II|foret|La Mère des Ronces" … : une ligne par antre (téléphone, PC, peinture)
import sys, glob; from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]; T=[a.split("|") for a in sys.argv[2:]]; f=(glob.glob("/usr/share/fonts/**/*Serif*Bold*.ttf",recursive=True)+glob.glob("/usr/share/fonts/**/*Bold*.ttf",recursive=True))[0]; F=ImageFont.truetype(f,30)
H=560; W=273+10+996+10+996; R=Image.new("RGB",(W,len(T)*(H+60)),(12,9,8)); d=ImageDraw.Draw(R)
for i,(n,r,t) in enumerate(T):
    y=i*(H+60); d.text((8,y+12),f"{n} — {t}",font=F,fill=(232,200,120)); g=lambda k,s: Image.open(f"/tmp/work/an_{r}_{k}_c.png").convert("RGB").resize(s,1)
    R.paste(g("t",(273,H)),(0,y+56)); R.paste(g("p",(996,H)),(283,y+56)); R.paste(Image.open(f"/home/claude/attente/antres/{r}_raw.jpg").convert("RGB").resize((996,H),1),(1289,y+56))
R.save(out,quality=88)
