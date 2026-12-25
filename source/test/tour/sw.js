// parcourt un maximum d'écrans et liste les exceptions avalées par un catch
const { chromium } = require('playwright'); const fs=require('fs'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const [,,sv='carriere_fin',v='t']=process.argv;const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext(v==='t'?{viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}:{viewport:{width:1366,height:768}})).newPage();
p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/ReadPixels|willReadFrequently/.test(m.text()))console.log(m.type(),m.text().slice(0,200))});
await p.goto('http://127.0.0.1:8766/index.html');await sleep(2500);await p.evaluate(r=>{let s=JSON.parse(r);if(s.S)s=s.S;s.tuto=Object.assign(s.tuto||{},{coach:9});localStorage.setItem('couronne-de-cendres-v1',JSON.stringify(s));},fs.readFileSync('/home/claude/ash-crown/source/test/saves/'+sv+'.json','utf8'));await p.reload();await sleep(3500);await p.evaluate(()=>ACT.continue());await sleep(2500);
const T=[];const step=async(n,c)=>{try{await p.evaluate(c=>{(0,eval)(c)},c)}catch(e){console.log('ETAPE',n,e.message.split('\n')[0])}await sleep(260);};
await step('opts','S.opts.noGuide=1;for(const k in SCENES)(S.seenScene=S.seenScene||{})[k]=1');
for(const s of ['heroes','expe','codex','options','bastion'])await step(s,`closeModal();go("${s}")`);
const tabs=await p.evaluate(()=>Object.keys(CX_N));for(const t of tabs)await step('codex '+t,`ACT.codexOpen("${t}")`);
const B=await p.evaluate(()=>Object.keys(S.bld));for(const k of B)await step('bld '+k,`openBuilding("${k}")`);
for(const t of ['hero','craft','gear','up','gems','sets','tr'])await step('forge '+t,`openBuilding("forge","${t}")`);
await step('butin','ACT.butin()');for(const k of await p.evaluate(()=>Object.keys(CARNET_TITLE)))await step('carnet '+k,`ACT.carnet("${k}")`);
for(const a of ['trophies','resPanel','merchant','heroCmp','teamCmp','wheel','passAll','powerAll','mastersAll'])await step(a,`ACT.${a}&&ACT.${a}()`);
const H=await p.evaluate(()=>S.heroes.slice(0,6).map(h=>h.id));for(const h of H){await step('hero',`closeModal();go("hero","${h}")`);for(const t of ['Compétences','Talents','Plus','Évolution'])await step('hero '+t,`[...document.querySelectorAll("#view button")].filter(b=>b.textContent.includes("${t}")).slice(0,1).forEach(b=>b.click())`);await step('outfit',`ACT.outfitPreview&&ACT.outfitPreview("${h}")`);}
for(const m of await p.evaluate(()=>Object.keys(MONSTERS).filter((k,i)=>i%9===0)))await step('mon '+m,`ACT.monSheet("${m}")`);
for(const x of await p.evaluate(()=>S.pets.owned.slice(0,8)))await step('pet '+x,`(ACT.petSheet||petSheet)("${x}")`);
await step('launch','closeModal();go("expe");ACT.launch()');await sleep(1200);
const E=await p.evaluate(()=>EVENTS.map(e=>e.id).filter((k,i)=>i%6===0));for(const e of E){await step('ev '+e,`closeModal();var n0={c:0,i:0,type:"event",ev:"${e}"};showEvent(n0)`);await step('choix '+e,`ACT.evChoice&&ACT.evChoice(0)`);}
await step('camp','closeModal();showCamp({c:0,i:0,type:"camp"})');await step('tresor','closeModal();showTreasure({c:0,i:0,type:"treasure"})');await step('shop','closeModal();var sn={c:0,i:0,type:"shop"};(typeof enterNode==="function")&&enterNode(S.run,sn);showShop(sn)');
await step('combat','closeModal();var nn=Math.max(0,S.run.map[1].findIndex(n=>n));S.run.map[1][nn].type="combat";go("combat",{node:{c:1,i:nn,type:"combat"}})');await sleep(1500);await step('auto','CB.auto=1;S.opts.auto=1;document.querySelector(\"[data-a=cbAuto]\")&&document.querySelector(\"[data-a=cbAuto]\").click()');await sleep(14000);
const R=await p.evaluate(()=>globalThis.__sw||{});console.log('--- erreurs avalées ---');for(const [k,n] of Object.entries(R).sort((a,b)=>b[1]-a[1]))console.log(n,k);await b.close();})()
