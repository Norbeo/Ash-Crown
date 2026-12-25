import sys, base64
from playwright.sync_api import sync_playwright
names = sys.argv[1:]  # ex: hero_sorciere_t5
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox","--allow-file-access-from-files"])
    pg = b.new_page(viewport={"width":1600,"height":700})
    errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto("file:///home/claude/ash-crown/source/index.html"); pg.wait_for_timeout(5000)
    res = pg.evaluate("""async (names)=>{
      const keys = OUTFITS.map(o=>o.k); const w=200,h=330;
      const cv=document.createElement('canvas'); cv.width=w*keys.length; cv.height=h*names.length; const x=cv.getContext('2d'); x.fillStyle='#555'; x.fillRect(0,0,cv.width,cv.height);
      for(let r=0;r<names.length;r++){ const name=names[r]; const im=new Image(); im.src='file:///home/claude/ash-crown/source/assets/'+name+'.webp'; await new Promise(q=>{im.onload=q;im.onerror=q});
        if(!im.naturalWidth) continue;
        keys.forEach((k,i)=>{ let o=im; try{ o = k? chromaArt(im,name,k):im }catch(e){ o=im; console.log(e) }
          const ow=o.naturalWidth||o.width, oh=o.naturalHeight||o.height, s=Math.min(w/ow,h/oh); x.drawImage(o,i*w+(w-ow*s)/2,r*h+h-oh*s,ow*s,oh*s); x.fillStyle='#fff'; x.font='11px sans-serif'; if(r==0) x.fillText(k||'origine',i*w+4,11);}); }
      return cv.toDataURL('image/png'); }""",names)
    print(errs[:3])
    open('/tmp/work/out.png','wb').write(base64.b64decode(res.split(',')[1])); b.close()
