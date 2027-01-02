import sys
from PIL import Image
f,o,rows=sys.argv[1],sys.argv[2],int(sys.argv[3]); cols=[int(x) for x in sys.argv[4].split(',')]; per=int(sys.argv[5])
im=Image.open(f); w=im.width//12; h=im.height//rows; n=len(cols); R=-(-rows//per)
W=Image.new('RGB',(w*n*per,h*R))
for j in range(rows):
    for q,i in enumerate(cols): W.paste(im.crop((i*w,j*h,i*w+w,j*h+h)),((j%per*n+q)*w,j//per*h))
W.save(o,quality=86); print(W.size)
