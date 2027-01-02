// film d'un combat réel : node film.js sortie [t|p] [clés monstres] [n images]
const { chromium } = require('playwright'); const fs=require('fs'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const VP={t:{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true},p:{viewport:{width:1366,height:768}}};
(async()=>{const [,,out,v='p',keys='chevalier_couronne,pretre_abysses',N='30',nogl]=process.argv;const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext(VP[v])).newPage();p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));
if(!nogl)await p.addInitScript(()=>{window.POSE_FORCE=1;});
await p.goto('http://127.0.0.1:8765/index.html');await sleep(2500);
await p.evaluate(r=>{let s=JSON.parse(r);if(s.S)s=s.S;s.tuto=Object.assign(s.tuto||{},{coach:9});localStorage.setItem('couronne-de-cendres-v1',JSON.stringify(s));},fs.readFileSync('/home/claude/ash-crown/source/test/saves/carriere_milieu.json','utf8'));await p.reload();await sleep(3500);
await p.evaluate(()=>ACT.continue());await sleep(1200);await p.evaluate(()=>{const c=document.getElementById('cine');c&&c.remove();closeModal();go('expe');ACT.launch();});await sleep(1500);
const ok=await p.evaluate(L=>{const c=document.getElementById('cine');c&&c.remove();closeModal();const n=availableNodes(S.run)[0]||S.run.map.flat().find(x=>!x.done);n.type='combat';n.done=0;delete n.secret;n.enc=L.map(k=>({key:k,lvl:12}));S.run.pos={c:n.c,i:n.i};go('map');closeModal();go('combat',{node:n});return CB.B?CB.B.enemies.map(e=>e.name):0;},keys.split(','));
console.log(JSON.stringify(ok));await sleep(7000);await p.evaluate(()=>document.querySelectorAll('#bossintro,.bintro').forEach(e=>e.click()));await sleep(1000);
console.log(await p.evaluate(()=>JSON.stringify({ok:POSE.ok,cells:POSE.cells.size,slow:POSE.slow,dpr:SC.dpr,cv:[POSE.cv&&POSE.cv.width,POSE.cv&&POSE.cv.height]})));
await p.screenshot({path:out+'_0.png'});
const r=await p.evaluate(async N=>{S.opts.quick=false;S.opts.fast=false;const F=[];const d0=SC.draw;let n=0,last=0;CB.speed=.5;const cv=document.querySelector('#scene canvas')||document.querySelector('canvas');
 const f=SC.draw;SC.draw=function(){const r=f.apply(this,arguments);const act=Object.values(CB.vis).some(v=>['windup','strike','cast','hurt','dodge','guard'].includes(v.pose));if(act&&F.length<N&&performance.now()-last>120){last=performance.now();const c=document.createElement('canvas'),k=.5;c.width=cv.width*k;c.height=cv.height*k*(innerWidth<600?.62:.86);c.getContext('2d').drawImage(cv,0,0,cv.width*k,cv.height*k);F.push(c.toDataURL('image/jpeg',.8));}return r;};
 document.querySelector('[data-a=cbAuto]').click();for(let i=0;i<260&&F.length<N;i++)await new Promise(r=>setTimeout(r,100));return F;},+N);
r.forEach((d,i)=>fs.writeFileSync(out+'_f'+String(i).padStart(2,'0')+'.jpg',Buffer.from(d.split(',')[1],'base64')));console.log(r.length);
console.log(await p.evaluate(()=>JSON.stringify({ok:POSE.ok,cells:POSE.cells.size,slow:POSE.slow,rigs:POSE.rigs.size,q:POSE.q})));await b.close();})()
