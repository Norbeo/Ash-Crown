// parcours d'un nouveau joueur, uniquement avec de vrais touchers sur les boutons visibles ; une capture par écran différent
// node test/tour/neuf.js <dossier> [nombre de pas] ; servir dist/ sur le port 8765 avant
const { chromium } = require('playwright'); const fs=require('fs'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const dir=process.argv[2],max=+process.argv[3]||70;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8765/index.html');await sleep(6000);let n=0,last='',t0=Date.now();
const state=()=>p.evaluate(()=>{const m=document.getElementById('modal'),c=document.getElementById('cine'),co=document.getElementById('coach');const vis=e=>e&&e.offsetParent!==null;
 const cc=document.getElementById('chapcard');const lab=cc?'CARTE DE CHAPITRE':c&&!c.hidden?'CINE '+(c.innerText||'').slice(0,60):m&&!m.hidden?'MODAL '+(m.querySelector('h2')?.innerText||m.innerText.slice(0,40)):'ECRAN '+UI.screen;
 const words=(c&&!c.hidden?c:m&&!m.hidden?m:document.getElementById('view')).innerText.split(/\s+/).length;return {lab:lab.replace(/\s+/g,' '),coach:co?co.innerText.slice(0,80).replace(/\s+/g,' '):'',words,scr:UI.screen};});
for(let i=0;i<max;i++){const vb=await p.$('#vband:not(.out)');if(vb&&!global.vb){global.vb=1;await sleep(300);await p.screenshot({path:`${dir}/vband.png`});console.log('BANDEAU',await vb.innerText())}const s=await state();const key=s.lab+'|'+s.coach;if(key!==last){last=key;const f=String(n++).padStart(2,'0');await p.screenshot({path:`${dir}/${f}.png`});console.log(f,((Date.now()-t0)/1000).toFixed(0)+'s',s.words+' mots',s.lab,s.coach?'· COACH: '+s.coach:'');}
 // l'action la plus évidente
 const act=await p.evaluate(()=>{const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&r.bottom>0&&r.top<innerHeight+2000&&getComputedStyle(e).visibility!=='hidden'};
  const pick=(...q)=>{for(const x of q){const e=[...document.querySelectorAll(x)].find(vis);if(e)return e}return null};
  const cc=document.getElementById('chapcard');if(cc&&+cc.style.opacity){cc.click();return 'carte de chapitre'}
  if(UI.screen==='results'&&!window.__hub){window.__hub=1;const m0=document.getElementById('modal');if(!m0||m0.hidden){go('bastion');return 'retour au Bastion'}}
  const c=document.getElementById('cine');if(c&&!c.hidden){const e=c.querySelector('button')||c;e.click();return 'cine'}
  const bi=document.querySelector('#bossintro,.bintro');if(bi){bi.click();return 'intro'}
  const m=document.getElementById('modal');if(m&&!m.hidden){const e=pick('#modal .relc[data-a]','#modal .choice:not(.off)','#modal .stickgo:not([hidden]) .btn.main','#modal .btn.main:not(.off)','#modal .btn.gold:not(.off)','#modal [data-a=closeModal]');if(e){const t=(e.dataset.a||'')+' '+e.innerText.slice(0,30);e.click();return t}}
  if(UI.screen==='combat'){if(!CB.B)return 'attend';S.opts.speed=3;CB.speed=4;S.opts.quick=1;const tip=document.querySelector('#coach [data-a=coachTipOk],#coach [data-a=coachNext]');if(tip){tip.click();return 'combat'}if(CB.resolve&&CB.actor&&!CB.busy){choose(autoChoice(CB.actor));return 'combat'}return 'combat'}
  if(UI.screen==='map'){const e=pick('.node.av');if(e){e.click();return 'salle '+e.title}return 'carte'}
  const pr=document.querySelector('.pro');if(pr){pr.click();return 'tableau du récit'}
  if(UI.screen==='bastion'){const e=pick('.guidehot','#view .btn.main');if(e){e.click();return 'bastion '+e.innerText.slice(0,30)}go('expe');return 'go expe'}
  const e=pick('#view .stickybar .btn.main','#view div[data-a=ngNext]','#view .stickgo .btn.main:not(.off)','#view .btn.main:not(.off)','#view .btn.gold:not(.off)');if(e){const t=(e.dataset.a||'')+' '+e.innerText.slice(0,30);e.click();return t}return 'rien'});
 if(!/combat|attend/.test(act))console.log('   →',act.replace(/\s+/g,' '));await sleep(/combat|attend/.test(act)?350:1100);}
await b.close();})()
