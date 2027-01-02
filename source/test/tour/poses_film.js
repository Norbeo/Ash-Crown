const { chromium } = require('playwright'); const fs=require('fs'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const [,,out,list]=process.argv;const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(()=>{window.POSE_FORCE=1;});
await p.goto('http://127.0.0.1:8765/index.html');await sleep(2500);
await p.evaluate(r=>{let s=JSON.parse(r);if(s.S)s=s.S;s.tuto=Object.assign(s.tuto||{},{coach:9});localStorage.setItem('couronne-de-cendres-v1',JSON.stringify(s));},fs.readFileSync('/home/claude/ash-crown/source/test/saves/carriere_milieu.json','utf8'));await p.reload();await sleep(3000);
await p.evaluate(()=>ACT.continue());await sleep(1000);
const r=await p.evaluate(async L=>{window.requestAnimationFrame=()=>0;const w=ms=>new Promise(r=>setTimeout(r,ms));const cw=250,ch=300,C0=3,sc=1.12;const C=document.createElement('canvas');C.width=cw*C0;C.height=ch*Math.ceil(L.length/C0);const x=C.getContext('2d');SC.dpr=1;CB.scale=sc;CB.hScale=sc;CB.port=false;CB.speed=1;CB.fx=[];CB.vis={};
 const U=[];for(let j=0;j<L.length;j++){const [cls,evo,tier]=L[j].split(':');const mon=cls==='mon',uid='z'+j;const u=mon?{uid,side:'e',key:evo,sz:(MONSTERS[evo]||{}).sz||1}:{uid,side:'h',cls};const v={tx:0,ty:0,x:0,y:0,a:1,pose:'idle',pt:0,look:{cls,evo:evo||null,tier:+tier,outfit:null},lookKey:L[j],cache:{}};CB.vis[uid]=v;U.push(u);
  for(let q=0;q<80;q++){if((mon?artImg('mon_'+(MONSTERS[u.key].art||u.key)):artImg(heroArtName(v.look)))&&artImg('rig_atlas'))break;await w(100);} }
 let bg=null;for(let q=0;q<60&&!(bg=artImg('bg_catacombes')||artImg('bg_bourg'));q++)await w(100);
 const out=[],dt=1/60,TL=[[0,'idle',0],[14,'windup',.34],[30,'strike',.62],[70,'idle',0],[84,'guard',.6],[122,'dodge',.42],[150,'idle',0]];let t=1;
 for(let f=-40;f<168;f++){const e=TL.find(q=>q[0]===f);if(e)for(const u of U){const v=CB.vis[u.uid];v.pose=e[1];v.pt=e[2];}
  for(const u of U){const v=CB.vis[u.uid];if(v.pt>0){v.pt-=dt;if(v.pt<=0)v.pose='idle';}}t+=dt;posePass(U,t,dt);
  if(f>=0&&f%3===0){x.fillStyle='#2a2428';x.fillRect(0,0,C.width,C.height);if(bg){for(let j=0;j<L.length;j++){x.drawImage(bg,bg.width*.25,bg.height*.2,bg.width*.5,bg.height*.6,(j%C0)*cw,Math.floor(j/C0)*ch,cw,ch);}x.fillStyle='rgba(20,14,18,.35)';x.fillRect(0,0,C.width,C.height);}
   U.forEach((u,j)=>{const v=CB.vis[u.uid],sp=unitSprite(u,'idle');x.save();x.beginPath();x.rect((j%C0)*cw,Math.floor(j/C0)*ch,cw,ch);x.clip();x.translate((j%C0)*cw+cw*.42,(Math.floor(j/C0)+1)*ch-22);drawUnitBody(x,u,v,sp,v.pose,t);x.restore();});out.push(C.toDataURL('image/jpeg',.92));}}
 return out;},list.split(','));
fs.mkdirSync(out,{recursive:true});r.forEach((d,i)=>fs.writeFileSync(`${out}/${String(i).padStart(3,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64')));console.log(r.length);await b.close();})()
