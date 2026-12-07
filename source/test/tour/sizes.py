import base64
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox","--allow-file-access-from-files"])
    pg = b.new_page(); pg.goto("file:///home/claude/ash-crown/source/index.html"); pg.wait_for_timeout(3000)
    r = pg.evaluate("""async()=>{
      const L=(c,t,e,o)=>({cls:c,tier:t,wtier:t,evo:e,outfit:o||null,skin:SKINS[1],hair:1,hairCol:HAIRCOL[1],beard:0,key:(o||'')+c+t+e+'s'});
      const list=[['pyromancien',5,null],['pyromancien',5,null,'cendre'],['arbaletriere',5,null],['arbaletriere',5,null,'sang'],['templier',5,null,'nuit'],['sorciere',10,'druidesse','givre']];
      for(let k=0;k<40;k++){ if(list.every(([c,t,e])=>heroArt(L(c,t,e)))) break; await new Promise(r=>setTimeout(r,300)); }
      const out=[]; const cv=document.createElement('canvas'); cv.width=list.length*230; cv.height=440; const x=cv.getContext('2d'); x.fillStyle='#555'; x.fillRect(0,0,cv.width,cv.height);
      list.forEach(([c,t,e,o],i)=>{ const sp=heroSprite(L(c,t,e,o),{},0,1); const bb=spriteBox(sp); out.push([c+t+(e||''),sp.width,sp.height,bb&&bb.h]); x.drawImage(sp,i*230,0); x.strokeStyle='#f00'; x.beginPath(); x.moveTo(0,40); x.lineTo(cv.width,40); x.stroke(); });
      return [cv.toDataURL(),out]; }""")
    open('/tmp/work/sizes.png','wb').write(base64.b64decode(r[0].split(',')[1])); print(r[1]); b.close()
