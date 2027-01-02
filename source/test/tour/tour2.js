// CADRE=1 : relève en plus tout bloc encore bordé d'un trait simple pendant la partie (règle des cadres, head.html)
// Tour 2 : une vraie expédition jouée en entier (téléphone puis PC), avec un pilote dans la page
const { chromium } = require('playwright');
const OUT = '/tmp/tour/shots2/'; require('fs').mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const report = {};
  for (const [tag, opt] of [['tel', { viewport: { width: +(process.env.L || 390), height: +(process.env.H || 844) }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }], ['pc', { viewport: { width: 1366, height: 768 } }]]) {
    const ctx = await browser.newContext(opt); const p = await ctx.newPage();
    const errs = []; report[tag] = errs;
    p.on('pageerror', e => errs.push('PAGE ' + e.message));
    p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /carte auto|erreur|error/i.test(m.text()))) errs.push(m.type().toUpperCase() + ' ' + m.text().slice(0, 300)); });
    p.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
    await p.goto('http://127.0.0.1:8765/index.html'); await sleep(5000);
    await p.evaluate(() => { localStorage.clear(); ACT.newgame(); }); await sleep(800);
    await p.evaluate(() => { ACT.ngStart(); }); await sleep(1500);
    await p.evaluate(() => { closeModal(); go('expe'); }); await sleep(800);
    await p.evaluate(() => { const E = UI.expe; if (!E.party || !E.party.length) E.party = S.heroes.slice(0, 4).map(h => h.id); ACT.launch(); }); await sleep(1500);
    if (process.env.CADRE) { const sc = /const scan3 = ([\s\S]*?return \[\.\.\.new Set\(out\)\]; \});/.exec(require('fs').readFileSync(require('path').join(__dirname, 'chevauche.js'), 'utf8'))[1].replace(/box = [^;]*?, *|, box = [^;]*/, ', box = document.body'); await p.evaluate(sc => { window.__cad = {}; const f = (0, eval)('(' + sc + ')'); setInterval(() => { try { for (const o of f()) { const k = o.replace(/«.*/, ''); __cad[k] = __cad[k] || UI.screen + ' | ' + o; } } catch (e) { __cad.err = e.message; } }, 350); }, sc); }
    // pilote : passe cinématiques / guides, carte auto, combat auto, bilan
    await p.evaluate(() => {
      window.__log = [];
      setInterval(() => {
        try {
          const cine = document.getElementById('cine'); if (cine && !cine.hidden) { const b = cine.querySelector('button,[data-a]'); if (b) b.click(); else cine.click(); return; }
          const coach = document.querySelector('[data-a="coachSkip"],[data-a="guideOff"]'); if (coach) { coach.click(); return; }
          { const g = document.querySelector('#bossintro,.bintro'); if (g) { g.click(); return; } const m = document.getElementById('modal'); if (m && !m.hidden) { const e = ['.relc[data-a]', '.choice:not(.off)', '[data-a=leaveShop]', '.btn.main:not(.off)', '.btn.gold:not(.off)', '[data-a=closeModal]'].map(q => [...m.querySelectorAll(q)].find(e => e.offsetParent)).find(Boolean); if (e) { e.click(); return; } } }
          if (UI.screen === 'results') { window.__log.push('bilan'); go('bastion'); return; }
          if (UI.screen === 'map') { const e = document.querySelector('.node.av'); if (e) { e.click(); return; } } // la carte automatique n'existe qu'à partir du 2e cycle : le pilote touche lui-même les salles
          if (UI.screen === 'combat' && CB.B) { CB.speed = 4; S.opts.speed = 4; S.opts.quick = 1; const t = document.querySelector('#coach [data-a=coachTipOk]'); if (t) { t.click(); return; } if (CB.resolve && CB.actor && !CB.busy) choose(autoChoice(CB.actor)); }
          if (UI.screen === 'map' && !$('#modal').hidden && !UI.autoLoop) { const b = $('#modal .box button.primary, #modal .box [data-a]'); if (b) b.click(); }
          if (UI.screen === 'results') { const b = document.querySelector('#view [data-a]'); if (b) { window.__log.push('bilan'); b.click(); } }
          if (UI.screen !== window.__last) { window.__log.push(UI.screen); window.__last = UI.screen; }
        } catch (e) { window.__log.push('pilote ' + e.message); }
      }, 300);
    });
    let n = 0;
    for (let t = 0; t < 26; t++) { // ~6 min max
      await sleep(14000);
      const st = await p.evaluate(() => ({ s: UI.screen, run: !!S.run, modal: !$('#modal').hidden }));
      await p.screenshot({ path: OUT + `${tag}_${String(n++).padStart(2, '0')}_${st.s}${st.modal ? '_fen' : ''}.png` });
      if (!st.run && st.s === 'bastion' && t > 2) break;
    }
    if (process.env.CADRE) report[tag + '_cadres'] = await p.evaluate(() => Object.values(__cad));
    report[tag + '_parcours'] = await p.evaluate(() => window.__log.join(' > '));
    report[tag + '_fin'] = await p.evaluate(() => UI.screen + ' / or ' + S.gold + ' / niv ' + S.heroes.map(h => h.lvl).join(',') + ' / objets ' + (S.inv ? S.inv.length : '?') + ' / expéditions ' + (S.stats ? JSON.stringify(S.stats).slice(0, 120) : ''));
    await ctx.close();
  }
  await browser.close(); console.log(JSON.stringify(report, null, 1));
})();
