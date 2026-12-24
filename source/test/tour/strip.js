// pellicule d'une attaque : node strip.js sortie "cls:voie:palier,…" — repos, armer, frapper (6 images), retour ; vraie cadence du jeu
const { chromium } = require('playwright'); const fs=require('fs'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const [,,out,list,sc0='1.5']=process.argv;const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(()=>{window.POSE_FORCE=1;});
await p.goto('http://127.0.0.1:8765/index.html');await sleep(2500);
await p.evaluate(r=>{let s=JSON.parse(r);if(s.S)s=s.S;s.tuto=Object.assign(s.tuto||{},{coach:9});localStorage.setItem('couronne-de-cendres-v1',JSON.stringify(s));},fs.readFileSync('/home/claude/ash-crown/source/test/saves/carriere_milieu.json','utf8'));await p.reload();await sleep(3000);
await p.evaluate(()=>ACT.continue());await sleep(1000);
const d=await p.evaluate(async([L,sc])=>{window.requestAnimationFrame=()=>0;const w=ms=>new Promise(r=>setTimeout(r,ms));const F=[-1,6,13,16,18,21,26,33,40,46,52,60],cw=Math.round(215*sc/1.5*1.12),ch=Math.round(345*sc/1.5);const C=document.createElement('canvas');C.width=cw*F.length;C.height=ch*L.length;const x=C.getContext('2d');x.fillStyle='#5a5a62';x.fillRect(0,0,C.width,C.height);SC.dpr=1;CB.scale=sc;CB.hScale=sc;CB.port=false;CB.speed=1;CB.fx=[];
 for(let j=0;j<L.length;j++){const [cls,evo,tier]=L[j].split(':');const uid='z'+j,u={uid,side:'h',cls},v={tx:0,ty:0,x:0,y:0,a:1,pose:'idle',pt:0,look:{cls,evo:evo||null,tier:+tier,outfit:null},lookKey:L[j],cache:{}};CB.vis={[uid]:v};
  for(let q=0;q<80;q++){if(artImg(heroArtName(v.look))&&artImg('rig_atlas'))break;await w(100);}
  let t=1;const dt=1/60;for(let f=-40;f<=60;f++){if(f===0){v.pose='windup';v.pt=.34;}if(f===14){v.pose='strike';v.pt=.62;}if(v.pt>0&&f!==0&&f!==14){v.pt-=dt;if(v.pt<=0)v.pose='idle';}t+=dt;posePass([u],t,dt);const i=F.indexOf(f);
   if(i>=0){const sp=unitSprite(u,'idle');x.save();x.beginPath();x.rect(i*cw,j*ch,cw,ch);x.clip();x.translate(i*cw+cw*.4,(j+1)*ch-16);drawUnitBody(x,u,v,sp,v.pose,t);x.restore();x.fillStyle='#ff0';x.fillText(i?'':heroArtName(v.look),i*cw+4,j*ch+10);x.fillText(f,i*cw+4,j*ch+22);}}}
 return C.toDataURL('image/jpeg',.9);},[list.split(','),+sc0]);
fs.writeFileSync(out,Buffer.from(d.split(',')[1],'base64'));await b.close();})()
