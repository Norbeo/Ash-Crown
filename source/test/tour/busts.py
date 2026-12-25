import base64
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox","--allow-file-access-from-files"])
    pg = b.new_page(); pg.goto("file:///home/claude/ash-crown/source/index.html"); pg.wait_for_timeout(3000)
    r = pg.evaluate("""async()=>{
      const rows=[]; for(const cls of Object.keys(CLASSES)){ const E=Object.keys(CLASSES[cls].evos); const L=[]; for(const t of [1,3,5]) L.push([t,null]); for(const e of E) for(const t of [6,8,10]) L.push([t,e]); rows.push([cls,L]); }
      const mk=(c,t,e)=>({id:'x',cls:c,lvl:60,evo:e,gear:{arm:{tier:t,evo:e},wpn:{tier:t}},look:{skin:SKINS[1],hair:1,hairCol:HAIRCOL[1],beard:0},traits:[]});
      for(let k=0;k<60;k++){ let ok=true; for(const [c,L] of rows) for(const [t,e] of L){ if(!heroArt(heroLook(mk(c,t,e)))) ok=false; } if(ok) break; await new Promise(r=>setTimeout(r,300)); }
      const S=84, cv=document.createElement('canvas'); cv.width=9*(S+4); cv.height=rows.length*(S+4); const x=cv.getContext('2d'); x.fillStyle='#4a4034'; x.fillRect(0,0,cv.width,cv.height);
      rows.forEach(([c,L],ri)=>L.forEach(([t,e],i)=>{ try{ const hc=heroCanvas(mk(c,t,e),S); x.drawImage(hc,i*(S+4),ri*(S+4)); x.strokeStyle='#f00'; x.beginPath(); x.moveTo(i*(S+4)+S/2,ri*(S+4)); x.lineTo(i*(S+4)+S/2,ri*(S+4)+S); x.stroke(); }catch(err){} }));
      return [cv.toDataURL(), rows.map(r=>r[0])]; }""")
    open('/tmp/work/busts_all.png','wb').write(base64.b64decode(r[0].split(',')[1])); print(r[1]); b.close()
