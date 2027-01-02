// planche d'une classe entière : node all.js dossier classe[,classe…] — 15 images × repos, armer, frapper (pour voir d'un coup les découpes fautives)
const { chromium } = require('playwright'); const fs=require('fs'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const [,,out,list]=process.argv;fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(()=>{window.POSE_FORCE=1;});
await p.goto('http://127.0.0.1:8765/index.html');await sleep(2500);
await p.evaluate(r=>{let s=JSON.parse(r);if(s.S)s=s.S;s.tuto=Object.assign(s.tuto||{},{coach:9});localStorage.setItem('couronne-de-cendres-v1',JSON.stringify(s));},fs.readFileSync(__dirname+'/../saves/carriere_milieu.json','utf8'));await p.reload();await sleep(3000);
await p.evaluate(()=>ACT.continue());await sleep(1000);
for(const cls of list.split(',')){const d=await p.evaluate(async cls=>{window.requestAnimationFrame=()=>0;const w=ms=>new Promise(r=>setTimeout(r,ms));const F=[-1,13,18],C0=3,cw=300,ch=330,sc=1.35;
 const ev=Object.keys(CLASSES[cls].evos);const L=[1,2,3,4,5].map(t=>[null,t]).concat(...ev.map(e=>[6,7,8,9,10].map(t=>[e,t])));
 const R=Math.ceil(L.length/C0),C=document.createElement('canvas');C.width=cw*F.length*C0;C.height=ch*R;const x=C.getContext('2d');x.fillStyle='#5a5a62';x.fillRect(0,0,C.width,C.height);SC.dpr=1;CB.scale=sc;CB.hScale=sc;CB.port=false;CB.speed=1;CB.fx=[];
 for(let j=0;j<L.length;j++){const [evo,tier]=L[j],uid='z'+j,u={uid,side:'h',cls},v={tx:0,ty:0,x:0,y:0,a:1,pose:'idle',pt:0,look:{cls,evo,tier,outfit:null},lookKey:cls+evo+tier,cache:{}};CB.vis={[uid]:v};
  for(let q=0;q<80;q++){if(artImg(heroArtName(v.look))&&artImg('rig_atlas'))break;await w(100);}
  let t=1;const dt=1/60;for(let f=-20;f<=18;f++){if(f===0){v.pose='windup';v.pt=.34;}if(f===14){v.pose='strike';v.pt=.62;}if(v.pt>0&&f!==0&&f!==14){v.pt-=dt;if(v.pt<=0)v.pose='idle';}t+=dt;posePass([u],t,dt);const i=F.indexOf(f);
   if(i>=0){const c=(j%C0*F.length+i)*cw,r=Math.floor(j/C0)*ch,sp=unitSprite(u,'idle');x.save();x.beginPath();x.rect(c,r,cw,ch);x.clip();x.translate(c+cw*.45,r+ch-14);drawUnitBody(x,u,v,sp,v.pose,t);x.restore();x.fillStyle='#ff0';x.fillText(i?'':heroArtName(v.look),c+4,r+12);}}}
 return C.toDataURL('image/jpeg',.86);},cls);
fs.writeFileSync(out+'/'+cls+'.jpg',Buffer.from(d.split(',')[1],'base64'));console.log(cls);}
await b.close();})()
