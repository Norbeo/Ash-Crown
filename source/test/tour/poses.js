// planche de poses : node pose.js sortie "cls:voie:palier,…" [poses] — chaque colonne = une pose tenue
const { chromium } = require('playwright'); const fs=require('fs'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const [,,out,list,poses='idle,windup,strike,guard,cast,hurt']=process.argv;const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/error/i.test(m.type())&&console.log('C',m.text()));await p.addInitScript(()=>{window.POSE_FORCE=1;});
await p.goto('http://127.0.0.1:8765/index.html');await sleep(2500);
await p.evaluate(r=>{let s=JSON.parse(r);if(s.S)s=s.S;s.tuto=Object.assign(s.tuto||{},{coach:9});localStorage.setItem('couronne-de-cendres-v1',JSON.stringify(s));},fs.readFileSync('/home/claude/ash-crown/source/test/saves/carriere_milieu.json','utf8'));await p.reload();await sleep(3000);
await p.evaluate(()=>ACT.continue());await sleep(1000);
const L=list.split(',');const r=await p.evaluate(async([L,Q])=>{ window.requestAnimationFrame=()=>0; const w=ms=>new Promise(r=>setTimeout(r,ms));
 const sc=1.5,cw=400,ch=430;const C=document.createElement('canvas');C.width=cw*Q.length;C.height=ch*L.length;const x=C.getContext('2d');x.fillStyle='#5a5a62';x.fillRect(0,0,C.width,C.height);const info=[];SC.dpr=1;CB.scale=sc;CB.hScale=sc;CB.port=false;CB.speed=1;CB.fx=[];
 for(let j=0;j<L.length;j++){let [cls,evo,tier,outfit]=L[j].split(':');const mon=cls==='mon';let u;if(mon&&!MONSTERS[evo])evo=Object.keys(MONSTERS).find(k=>MONSTERS[k].art===evo)||evo;const uid='z'+j;
  if(mon){u={uid,side:'e',key:evo,sz:(MONSTERS[evo]||{}).sz||1};}else u={uid,side:'h',cls};
  const v={tx:0,ty:0,x:0,y:0,a:1,pose:'idle',pt:0,look:{cls,evo:evo||null,tier:+tier,outfit:outfit||null},lookKey:L[j]};CB.vis={[uid]:v};
  for(let q=0;q<80;q++){heroArtName&&(mon?monSprite(u.key):heroArt(v.look));artImg('rig_atlas');if((mon?artImg('mon_'+(MONSTERS[u.key].art||u.key)):artImg(heroArtName(v.look)))&&artImg('rig_atlas'))break;await w(100);}
  v.cache={};CB.vis={[uid]:v};
  for(let i=0;i<Q.length;i++){ const [po,fr='.3']=Q[i].split('@');v.pose=po;v.ptMax=.5;v._lp=po;v.rp=v.rp; for(let k=0;k<40;k++){v.pt=.5*(1-+fr);v.kick=po==='hurt'?20:0;posePass([u],1.2,.033);}
   CB.vis={[uid]:v};const sp=unitSprite(u,'idle');x.save();x.translate(i*cw+cw*.44,(j+1)*ch-26);x.beginPath();x.rect(-cw*.44,-ch+26,cw,ch);x.clip();if(mon&&0)x.scale(-1,1);drawUnitBody(x,u,v,sp,po,1.2);x.restore();x.fillStyle='#ff0';x.fillText(L[j]+' '+Q[i],i*cw+6,j*ch+12);}
  info.push([POSE.ok,!!POSE.cells.get(uid),heroArtName(v.look)]);}
 return {d:C.toDataURL('image/jpeg',.9),info};},[L,poses.split(',')]);
fs.writeFileSync(out,Buffer.from(r.d.split(',')[1],'base64'));console.log(JSON.stringify(r.info));await b.close();})()
