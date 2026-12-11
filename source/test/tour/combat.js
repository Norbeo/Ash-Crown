// Windows : PW=…/playwright-core CHROME=…/msedge.exe OUT=dossier
const { chromium } = require(process.env.PW || 'playwright');
const OUT = (process.env.OUT || '/tmp/tour') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  for (const [tag, opt, cls] of [['tel', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, ['pretresse','exorciste','necromancien','gardien_runes']], ['pc', { viewport: { width: 1366, height: 768 } }, ['hallebardier','pyromancien','ombre','templier']]]) {
    const c = await b.newContext(opt), p = await c.newPage();
    p.on('pageerror', e => errs.push(tag + ' PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' ' + m.text().slice(0, 200)); });
    await p.goto('http://127.0.0.1:8765/index.html'); await sleep(5000);
    await p.evaluate((cls) => { localStorage.clear(); ACT.newgame(); NG.cls = cls; NG.heroes = cls.map(k => makeHero(k)); ACT.ngStart(); }, cls); await sleep(1500);
    await p.evaluate(() => { closeModal(); go('expe'); UI.expe.party = S.heroes.slice(0, 4).map(h => h.id); ACT.launch(); }); await sleep(2500);
    for (let i = 0; i < 6; i++) { await p.evaluate(() => { const cine = document.getElementById('cine'); if (cine) { const x = cine.querySelector('button,[data-a]'); if (x) x.click(); else cine.click(); } const g = document.querySelector('[data-a="guideOff"],[data-a="coachSkip"]'); if (g) g.click(); }); await sleep(700); }
    await p.evaluate(() => { closeModal(); const av = availableNodes(S.run); const n = av.find(x => x.type === 'combat') || av[0]; for (let c = 0; c < S.run.map.length; c++) { const i = S.run.map[c].indexOf(n); if (i >= 0) { ACT.node(c + ':' + i); break; } } }); await sleep(7000);
    for (let i = 0; i < 4; i++) { await p.evaluate(() => { const g = document.querySelector('[data-a="guideOff"],[data-a="coachSkip"]'); if (g) g.click(); }); await sleep(600); }
    await p.screenshot({ path: OUT + `combat_${tag}.png` }); console.log(tag, await p.evaluate(() => UI.screen));
    await c.close();
  }
  await b.close(); console.log(JSON.stringify(errs));
})();
