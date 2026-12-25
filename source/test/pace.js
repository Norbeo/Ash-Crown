// Rythme des combats : cherche, chapitre par chapitre, les facteurs de PV et de dégâts qui donnent la durée voulue (tables PACE / PACE_CY de src/08_380_pace.js).
// 1) node test/deep.js 6 260 5 --snap=/tmp/snap.json   (avec PACE='{"foe":[[0.5,0.7]],"elite":[[0.4,0.7]],"boss":[[0.02,0.9]]}' pour que les robots traversent toute l'histoire)
// 2) PACE='{"foe":[[1,1]],"elite":[[1,1]],"boss":[[1,1]]}' node test/pace.js /tmp/snap.json [cycle] [combat,elite,boss]
const fs=require("fs"),R=require("path").join(__dirname,"../");
const code=fs.readdirSync(R+"src").filter(f=>/^0[0-8].*\.js$/.test(f)).sort().map(f=>fs.readFileSync(R+"src/"+f,"utf8")).join("\n");
const FILE=process.argv[2],CY=process.argv[3]||"0",ONLY=process.argv[4]||"";
new Function("fs","CY","ONLY","FILE",code+`
const W = { tank: ["def", "def", "off", "vol"], soin: ["mas", "mas", "def", "vol"], dps: ["off", "off", "omb", "def"], soutien: ["vol", "mas", "off", "def"] };
const SN = JSON.parse(fs.readFileSync(FILE, "utf8"));
function strong(){ const K=Object.keys(TALENTS); for(const id of S.run.party){const h=heroById(id); if(!h)continue; const w=(W[CLASSES[h.cls].role]||W.dps).filter(k=>TALENTS[k]); const L=w.length?w:K.slice(0,3); let n=0,g=0; while(talentPoints(h)>talentSpent(h)&&g++<900) if(!talentAdd(h,L[n++%L.length]))break; for(const s of h.skills) h.skr[s]=Math.max(h.skr[s]||1,Math.min(5,skillRankMax(h))); } }
function ev(L,h,d,seed){ let w=0,r=0,hp=0,fr=0; PACE.foe=PACE.elite=PACE.boss=PACE_CY.foe=PACE_CY.elite=PACE_CY.boss=[[h,d]]; for(let i=0;i<L.length;i++){ S=JSON.parse(L[i][0]); strong(); RNG=mkRng(seed*1000+i); const run=S.run,nd=run.map[L[i][1]][L[i][2]]; let B; const e0=genEncounter(run,nd); B=battleFor(run,nd,e0); const x=simBattle(B,run,"bal"); if(x==="win")w++; r+=B.round; const T=B.heroes.concat(B.fallen||[]); hp+=B.heroes.reduce((a,u)=>a+Math.max(0,u.hp),0)/Math.max(1,T.reduce((a,u)=>a+u.hpMax,0)); fr+=(B.fallen||[]).length; } const n=L.length; return {w:w/n,r:r/n,hp:hp/n,f:fr/n}; }
const TG={combat:{r:4.5,cap:.37,mx:1.1},elite:{r:8,cap:.52,mx:1.15},boss:{r:15,cap:.72,w:.86}}; const out={};
function frac(L,t){ let a=0,n=0; PACE.foe=PACE.elite=PACE.boss=PACE_CY.foe=PACE_CY.elite=PACE_CY.boss=[[1,1]]; for(const x of L){ S=JSON.parse(x[0]); strong(); RNG=mkRng(5); const run=S.run,nd=run.map[x[1]][x[2]]; const B=battleFor(run,nd,genEncounter(run,nd)); const hp=B.heroes.reduce((s,h)=>s+h.hpMax,0)/B.heroes.length, pr=B.heroes.reduce((s,h)=>s+(h.prot||0),0)/B.heroes.length; const E=t==="combat"?B.enemies:B.enemies.filter(e=>t==="boss"?e.boss:e.elite); if(!E.length)continue; a+=E.reduce((s,e)=>s+(e.dmgLo+e.dmgHi)/2,0)/E.length*(1-pr)/hp; n++; } return a/n; }
for(const R0 of REGIONS){ for(const t of ["combat","elite","boss"]){ if(ONLY&&!ONLY.split(",").includes(t))continue; const L=(SN[CY+"|"+R0.id+"|"+t]||[]).slice(0,24); if(L.length<4)continue; const T=TG[t],fr=frac(L,t); const mxd=Math.min(T.cap/fr,T.mx||9);
  let h,d=Math.min(1,mxd); for(let pass=0;pass<2;pass++){ let lo=Math.log(.0002),hi=Math.log(1.3); for(let i=0;i<9;i++){ h=Math.exp((lo+hi)/2); const e=ev(L,h,t==="boss"&&!pass?.5:d,2); if(e.r>T.r)hi=Math.log(h);else lo=Math.log(h);} 
    if(T.w){ lo=Math.log(.2);hi=Math.log(mxd); let e=ev(L,h,mxd,3+pass); if(e.w>=T.w)d=mxd; else for(let i=0;i<7;i++){ d=Math.exp((lo+hi)/2); e=ev(L,h,d,3+pass); if(e.w>T.w)lo=Math.log(d);else hi=Math.log(d);} } else d=mxd; if(!T.w&&pass===0)continue; }
  const e=ev(L,h,d,9); (out[R0.id]=out[R0.id]||{})[t]=[+h.toFixed(4),+d.toFixed(3)];
  console.log(R0.id.padEnd(11),t.padEnd(7),"n"+L.length,"| coup de base "+Math.round(fr*100)+"%","| PV ×"+h.toFixed(4),"dég ×"+d.toFixed(2),"(coup "+Math.round(fr*d*100)+"%) →",e.r.toFixed(1)+"t",Math.round(e.w*100)+"%","pv"+Math.round(e.hp*100),"morts"+e.f.toFixed(2)); } }

`)(fs,CY,ONLY,FILE);
