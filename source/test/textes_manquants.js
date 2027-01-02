// textes_manquants.js : gardiens et élites sans vrai titre, créatures sans récit, gardiens sans objet unique (tout doit être vide)
const fs=require('fs'),vm=require('vm'),path=require('path').join(__dirname,'../src/');
let c=fs.readdirSync(path).filter(f=>/^0[0-8]_/.test(f)).sort().map(f=>fs.readFileSync(path+f,'utf8')).join('\n;');
c+='\n;globalThis.OUT={BOSS_INFO,ELITE_INFO,MONSTERS,REGIONS,UNIQ,bossBase,LORE:typeof LORE!=="undefined"?LORE:{},SCENES};';
global.window=global; global.localStorage={getItem(){return null},setItem(){}}; vm.runInThisContext(c);
const {BOSS_INFO,ELITE_INFO,MONSTERS,REGIONS,UNIQ,LORE}=OUT;
console.log('--- gardiens'); for(const k in MONSTERS){const M=MONSTERS[k]; if(!M.boss||M.variantOf)continue; const I=BOSS_INFO[k]; if(!I) console.log('RIEN',k,M.n); else if(/^Chapitre|^Gardien/.test(I[0])||/^Relique de/.test(I[2])) console.log(k,'|',M.n,'|',I.join(' | '));}
console.log('--- elites'); for(const k in MONSTERS){const M=MONSTERS[k]; if(!M.elite||M.variantOf)continue; const I=ELITE_INFO[k]; if(!I) console.log('RIEN',k,M.n); else if(/chapitre/i.test(I[0])||/pas plus loin/.test(I[1])) console.log(k,'|',M.n,'|',I.join(' | '));}
console.log('--- lore manquante', Object.keys(MONSTERS).filter(k=>!MONSTERS[k].variantOf&&!LORE[k]).map(k=>k+':'+MONSTERS[k].n).join(', '));
console.log('--- UNIQ manquants', Object.keys(MONSTERS).filter(k=>MONSTERS[k].boss&&!UNIQ[k]).join(', '));
console.log(Object.entries(ELITE_INFO).slice(0,6).map(([k,v])=>k+' : '+JSON.stringify(v)).join('\n'));
console.log(Object.entries(LORE).slice(0,14).map(([k,v])=>k+' : '+v).join('\n'));
