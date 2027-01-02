// node test/ecrases.js : aucune entrée de table n'en écrase une autre en silence (Object.assign ou clé écrite deux fois), aucun nom ni identifiant en double.
// Trouvé le 1er janv. : trois synergies, un bibelot Mythique et un présage avaient disparu ainsi.
const fs=require("fs"),D=__dirname+"/../src/",F=fs.readdirSync(D).filter(f=>/^0[0-8].*\.js$/.test(f)).sort();
let bad=0; for(const f of fs.readdirSync(D).filter(f=>/^\d.*\.js$/.test(f))){let T=null,K={};fs.readFileSync(D+f,"utf8").split("\n").forEach((l,i)=>{const m=/^(?:const|let) ([A-Z][A-Z0-9_]*) = \{\s*(?:\/\/.*)?$|^Object\.assign\(([A-Z][A-Z0-9_]*), \{/.exec(l);if(m){T=m[1]||m[2];K={};return}if(/^\}|^(const|let|function|\{|[A-Z])/.test(l))T=null;const k=T&&/^  ([a-z]\w*): [{[]/.exec(l);if(k){if(K[k[1]]){console.log("✗ "+f+":"+(i+1)+" "+T+"."+k[1]+" écrase la ligne "+K[k[1]]);bad++}K[k[1]]=i+1}})}
let src=F.map(f=>fs.readFileSync(D+f,"utf8")).join("\n");
// Object.assign(TABLE, { … }) : clés déjà présentes
src=`const __oa=Object.assign, __rep=[]; `+src.replace(/Object\.assign\(([A-Z][A-Z0-9_]+), /g,(m,t)=>`__chk("${t}", ${t}, `);
bad+=new Function(`function __chk(n,t,...a){for(const o of a)for(const k in o||{})if(k in t&&t[k]!==o[k])__rep.push(n+"."+k);return Object.assign(t,...a)} ${src}; newGame("loup",{});
 let __n=0; const say=(...a)=>{__n++;console.log('✗',...a)}; for(const k of __rep)say('écrasée par Object.assign :',k);
 const A={EVENTS:EVENTS.map(x=>x.id),ACH:ACHIEVEMENTS.map(x=>x.id),HID:HIDDEN_ACH.map(x=>x.id),REG:REGIONS.map(x=>x.id),OUTFIT:typeof OUTFITS!=='undefined'?OUTFITS.map(x=>x.k):[]};
 for(const k in A){const d=A[k].filter((x,i)=>A[k].indexOf(x)!==i); if(d.length)say('doublons',k,d.join(' '));}
 const N={}; for(const k in TRINKETS)(N[TRINKETS[k].n]=N[TRINKETS[k].n]||[]).push(k); for(const n in N)if(N[n].length>1)say('même nom',n,N[n].join(' '));
 for(const k in UNIQ)if(UNIQ[k].kind==='tr'){const q=(UNIQ_TR[k]||'').split(' '); if(q.length!==2||!TRINKETS[q[0]]||!TRINKETS[q[1]])say('paire de bibelots manquante dans UNIQ_TR :',k,UNIQ_TR[k]||'');}
 const M={}; for(const k in MONSTERS)(M[MONSTERS[k].n]=M[MONSTERS[k].n]||[]).push(k); for(const n in M)if(M[n].length>1)say('même créature',n,M[n].join(' '));
 const RN={}; for(const k in RELICS)(RN[RELICS[k].n]=RN[RELICS[k].n]||[]).push(k); for(const n in RN)if(RN[n].length>1)say('même relique',n,RN[n].join(' '));
 const EN={}; for(const e of EVENTS)(EN[e.n+e.t]=EN[e.n+e.t]||[]).push(e.id); for(const n in EN)if(EN[n].length>1)say('même événement',n.slice(0,50),EN[n].join(' '));
 const SY={}; for(const k in SYNERGIES)(SY[SYNERGIES[k].n]=SY[SYNERGIES[k].n]||[]).push(k); for(const n in SY)if(SY[n].length>1)say('même synergie',n,SY[n].join(' '));
 for(const c in CLASSES){const S0=CLASSES[c].skills, m={}; for(const k in S0)(m[S0[k].n]=m[S0[k].n]||[]).push(k); for(const n in m)if(m[n].length>1)say('même compétence',c,n,m[n].join(' '));} return __n;`)();
console.log(bad?bad+' défaut(s)':'Tables : aucune entrée écrasée, aucun doublon'); process.exitCode=bad?1:0;
