// Lit tous les textes du jeu (Archives, héros, pièces, compagnons, créatures, bâtiments, compétences) sur trois sauvegardes et signale undefined, NaN, [object
//   node test/tour/texte.js ; servir dist/ sur le port 8765 avant
const { chromium } = require('playwright'); const fs=require('fs'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const sv of process.argv[2]?[process.argv[2]]:['carriere_debut','carriere_milieu','carriere_fin','carriere_riche']){const p=await (await b.newContext({viewport:{width:+(process.env.L||390),height:+(process.env.H||844)}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8765/index.html');await sleep(2000);await p.evaluate(r=>{let s=JSON.parse(r);if(s.S)s=s.S;s.tuto=Object.assign(s.tuto||{},{coach:9});localStorage.setItem('couronne-de-cendres-v1',JSON.stringify(s));},fs.readFileSync(__dirname+'/../saves/'+sv+'.json','utf8'));await p.reload();await sleep(2500);await p.evaluate(()=>ACT.continue());await sleep(1000);
console.log(sv,await p.evaluate(async()=>{const bad={},w=ms=>new Promise(r=>setTimeout(r,ms));let n=0;const chk=t=>{n++;for(const r of [document.getElementById('view'),document.getElementById('modal')]){const x=(r&&r.textContent)||'';const m=x.match(/.{0,30}(undefined|NaN|\[object|Infinity).{0,20}/);if(m)bad[t]=m[0]}};
const go1=async(t,f)=>{try{closeModal();f();await w(40);chk(t)}catch(e){bad[t]='EXC '+e.message}};
for(const f of Object.values(CODEX_FAM))for(const k of (Array.isArray(f)?f.flat(3):Object.values(f).flat(3)))if(typeof k==='string'&&CX_N[k])await go1('archives '+k,()=>{go('codex');ACT.codexOpen(k)});
for(const h of S.heroes){await go1('héros '+h.name,()=>go('hero',h.id));await go1('fiche '+h.name,()=>heroSheet(h));for(const s of ['wpn','arm','tr1','tr2'])await go1('pièce '+s,()=>ACT.gearSlot(h.id+':'+s))}
for(const it of (S.inv||S.items||[]).slice(0,120))await go1('objet '+it.id,()=>ACT.itemInfo(it.id));
for(const k in PETS)await go1('compagnon '+k,()=>petSheet(k));for(const k in MONSTERS)await go1('monstre '+k,()=>ACT.monSheet&&ACT.monSheet(k));
for(const k in BUILDINGS)await go1('bâtiment '+k,()=>{go('bastion');ACT.bld(k)});
for(const k in CLASSES)for(const sk of Object.values(CLASSES[k].skills||{})){n++;if(/undefined|NaN/.test(skillText(sk,S.heroes[0])))bad['comp '+k+' '+sk.n]=1}
for(const a of ['butin','merchant','trophies','bag','teams','resPanel','changes'])if(ACT[a])await go1('écran '+a,()=>ACT[a]());
return n+' textes contrôlés ; défauts : '+(JSON.stringify(bad)==='{}'?'aucun':JSON.stringify(bad).slice(0,1800))}));await p.close()}await b.close()})()
