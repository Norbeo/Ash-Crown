// Tour automatique du jeu : téléphone + PC, erreurs console/page/404, captures
// Windows : PW=<dossier>/node_modules/playwright-core CHROME=<msedge.exe> OUT=<dossier des captures>
const { chromium } = require(process.env.PW || 'playwright');
const OUT = (process.env.OUT || '/tmp/tour/shots') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const report = {};
  for (const [tag, opt] of [['tel', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }], ['pc', { viewport: { width: 1366, height: 768 } }]]) {
    const ctx = await browser.newContext(opt); const p = await ctx.newPage();
    const errs = []; report[tag] = errs;
    p.on('pageerror', e => errs.push('PAGE ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
    p.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
    const step = async (name, fn, wait = 900) => { try { await p.evaluate(fn); } catch (e) { errs.push('STEP ' + name + ' : ' + e.message.split('\n')[0]); } await sleep(wait); await p.screenshot({ path: OUT + tag + '_' + name + '.png' }); };
    await p.goto('http://127.0.0.1:8765/index.html'); await sleep(6000);
    await p.screenshot({ path: OUT + tag + '_00_titre.png' });
    await step('01_nouvelle', () => { localStorage.clear(); ACT.newgame(); }, 1500);
    await step('02_bastion', () => { ACT.ngStart(); }, 2500);
    await step('03_bastion_sans_fenetre', () => closeModal(), 1200);
    for (const k of Object.keys(BUILDINGS_KEYS = {})) {}
    const blds = await p.evaluate(() => Object.keys(BUILDINGS));
    for (const k of blds) { await step('04_bld_' + k, (k) => { closeModal(); ACT.bld(k); }, 1200); }
    // les step() ne prennent pas d'argument : on boucle à la main
    for (const k of blds) { try { await p.evaluate(k => { closeModal(); ACT.bld(k); }, k); } catch (e) { errs.push('BLD ' + k + ' ' + e.message.split('\n')[0]); } await sleep(1200); await p.screenshot({ path: OUT + tag + '_04_bld_' + k + '.png' }); }
    for (const s of ['heroes', 'codex', 'options']) await step('05_' + s, new Function(`closeModal(); go("${s}");`), 1500);
    await step('06_expe', () => { closeModal(); go('expe'); }, 1500);
    await step('07_lancement', () => { const E = UI.expe; if (!E.party || !E.party.length) E.party = S.heroes.slice(0, 4).map(h => h.id); ACT.launch(); }, 2500);
    await step('08_carte_auto', () => { closeModal(); S.opts.autoMap = 1; if (S.run) { S.run.autoMap = 1; } if (typeof autoMapLoop === 'function') autoMapLoop(); }, 1500);
    // laisser jouer jusqu'à 3 min, capture toutes les 20 s, combat auto
    for (let i = 0; i < 9; i++) {
      await sleep(20000);
      try { await p.evaluate(() => { if (UI.screen === 'combat' && typeof ACT.cbAuto === 'function' && !(window.B && B.auto)) { try { ACT.cbAuto(); } catch (e) {} } }); } catch (e) {}
      const sc = await p.evaluate(() => UI.screen + (S.run ? ' run' : ' norun'));
      await p.screenshot({ path: OUT + tag + `_09_jeu_${i}_${sc.replace(/ /g, '-')}.png` });
    }
    report[tag + '_ecran_final'] = await p.evaluate(() => UI.screen + ' / or ' + S.gold + ' / niv ' + S.heroes.map(h => h.lvl).join(','));
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 1));
})();
