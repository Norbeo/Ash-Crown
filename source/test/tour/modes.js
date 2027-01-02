// Joue les modes spéciaux (raid, arène, boss rush, épreuve, nuit, seconde compagnie, expédition du jour, Abîme, Gouffre…) sur la copie instrumentée (swb.sh, port 8766) :
//   node modes.js [sauvegarde] [mode1,mode2…]  → erreurs de page et erreurs avalées, par mode ; captures dans /tmp/work/modes
const { chromium } = require('playwright'); const fs = require('fs'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const OUT = '/tmp/work/modes/'; fs.mkdirSync(OUT, { recursive: true });
const M = {
  rush: 'E.rush=true', raid: 'E.special="raid"', raidgagne: 'E.special="raid";raidState();S.raid.frac=.03', arena: 'S.graves=S.graves&&S.graves.length?S.graves:S.heroes.slice(0,4).map(h=>({name:h.name,cls:h.cls,lvl:h.lvl,evo:h.evo}));E.special="arena"', trial: 'E.special="trial";E.trialCls=heroById(E.party[0]).cls',
  night: 'E.night=true', twin: 'E.twin=true', daily: 'E.daily=true', hard: 'E.hard=true', abime: 'E.region="abime"', gouffre: 'E.region="abime";E.gouffre=true', legend: 'E.legend=true', set: 'E.setRun=Object.keys(SETS)[0]',
  menace: 'E.region="bourg";E.threat=threatMax("bourg")', juré: 'E.region="foret";S.nemesis={key:"loup",n:"Loup le Dévoreur",victim:"Hubert",region:"foret",lvl:20,gold:500}'
};
(async () => { const [, , sv = 'carriere_fin', only] = process.argv; const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const m of only ? only.split(',') : Object.keys(M)) { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage(); const errs = [];
    p.on('pageerror', e => errs.push('PAGE ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', c => { if (c.type() === 'error') errs.push(c.text().slice(0, 200)); });
    await p.goto('http://127.0.0.1:8766/index.html'); await sleep(1500);
    await p.evaluate(r => { let s = JSON.parse(r); if (s.S) s = s.S; s.tuto = Object.assign(s.tuto || {}, { coach: 9 }); localStorage.setItem('couronne-de-cendres-v1', JSON.stringify(s)); }, fs.readFileSync(__dirname + '/../saves/' + sv + '.json', 'utf8')); await p.reload(); await sleep(2500);
    await p.evaluate(() => ACT.continue()); await sleep(1500);
    const st = await p.evaluate(code => { try { S.opts.noGuide = 1; for (const k in SCENES) (S.seenScene = S.seenScene || {})[k] = 1; closeModal(); S.run = null; S.repeat = null; for (const h of S.heroes) { h.lvl += 25; h.injured = 0; } skipOpen = () => true; UI.expe = null; go('expe'); const E = UI.expe; if (!E.party.length) E.party = S.heroes.slice(0, 4).map(h => h.id); (0, eval)('(E=>{' + code + '})')(E); ACT.launch();
      window.__log = []; setInterval(() => { try {
        const vis = e => e && e.offsetParent, cine = document.getElementById('cine'); if (cine && !cine.hidden) { (cine.querySelector('button,[data-a]') || cine).click(); return; } const g = document.getElementById('bossin') || document.querySelector('.bintro,#chapcard'); if (g) { g.click(); return; }
        const m = document.getElementById('modal'); if (m && !m.hidden) { const h = m.querySelector('h2'); const t = h ? h.textContent.trim() : '?'; if (t !== window.__m) { window.__m = t; __log.push('[' + t.slice(0, 26) + ']'); } const e = ['.relc[data-a]', '.choice:not(.off)', '[data-a=leaveShop]', '.btn.main:not(.off)', '.btn.gold:not(.off)', '[data-a=closeModal]', '.btn'].map(q => [...m.querySelectorAll(q)].find(vis)).find(Boolean); if (e) e.click(); return; }
        if (UI.screen !== window.__last) { __log.push(UI.screen); window.__last = UI.screen; }
        if (UI.screen === 'results') { window.__fini = (window.__fini || 0) + 1; return; }
        if (UI.screen === 'map') { const e = document.querySelector('.node.av'); if (e) e.click(); return; }
        if (UI.screen === 'combat' && CB.B) { S.opts.quick = 1; CB.speed = 4; if (CB.resolve && CB.actor && !CB.busy) { if (CB.B.round >= 2 && skipOpen()) ACT.cbSkip(); else choose(autoChoice(CB.actor)); } }
      } catch (e) { __log.push('pilote ' + e.message); } }, 220); return S.run ? 'ok ' + JSON.stringify(Object.keys(S.run).filter(k => /raid|arena|rush|night|reserve|daily|gouffre|trial|legend|setRun|hard/.test(k) && S.run[k])) : 'pas parti : ' + (document.querySelector('#modal h2') || {}).textContent; } catch (e) { return 'ERREUR ' + e.message + e.stack; } }, M[m]);
    let t = 0, fin = 0; for (; t < 60 && !fin; t++) { await sleep(1500); fin = await p.evaluate(() => (window.__fini || 0) > 3 || (!S.run && UI.screen === 'bastion')); }
    await p.screenshot({ path: OUT + m + '.jpg', type: 'jpeg', quality: 80 });
    const r = await p.evaluate(() => ({ log: window.__log.join(' > ').slice(0, 600), fin: document.querySelector('#view h1, #view h2') ? document.querySelector('#view h1, #view h2').textContent.trim() + ' · ' + [...document.querySelectorAll('#view .btn.main')].map(e => e.textContent.trim()).join('/') : '', sw: Object.entries(globalThis.__sw || {}).map(([k, n]) => n + '× ' + k) }));
    console.log('■', m, st, fin ? 'fini' : 'PAS FINI', Math.round(t * 1.5) + ' s · ' + r.fin + '\n  ', r.log); for (const e of errs) console.log('   ERR', e); for (const e of r.sw) console.log('   avalée', e); await p.context().close(); }
  await b.close(); })();
