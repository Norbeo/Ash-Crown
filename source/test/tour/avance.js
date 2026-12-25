// tour d'une partie avancée : tous les écrans et onglets, captures + relevé automatique (texte coupé, débordement, bouton trop petit)
// node test/tour/avance.js <dossier> t|p [carriere_milieu|carriere_fin] ; servir dist/ sur 8765 avant
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const VP = { t: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, p: { viewport: { width: 1366, height: 768 } } };
(async () => {
  const [, , dir, v = 't', sv = 'carriere_milieu', only] = process.argv; fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }), p = await (await b.newContext(VP[v])).newPage();
  p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n')[1])); p.on('response', r => { if (r.status() >= 400) console.log('HTTP', r.status(), r.url()); });
  await p.goto('http://127.0.0.1:8765/index.html'); await sleep(2000);
  await p.evaluate(r => { let s = JSON.parse(r); if (s.S) s = s.S; s.tuto = Object.assign(s.tuto || {}, { coach: 9 }); s.opts = Object.assign(s.opts || {}, { noGuide: 1 }); localStorage.setItem('couronne-de-cendres-v1', JSON.stringify(s)); }, fs.readFileSync(path.join(__dirname, '../saves', sv + '.json'), 'utf8')); await p.reload(); await sleep(3000);
  await p.evaluate(() => ACT.continue()); await sleep(1500);
  const audit = () => p.evaluate(() => { const m = document.getElementById('modal'), root = m && !m.hidden ? m : document.body, out = [], W = innerWidth; const vis = e => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .05;
    for (const e of root.querySelectorAll('*')) { if (!vis(e)) continue; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (r.width < 2 || r.bottom < 0 || r.top > innerHeight * 3) continue; const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); const t = (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      if (own && e.scrollWidth > e.clientWidth + 2 && cs.overflowX !== 'visible' && e.clientWidth && cs.display !== 'inline') out.push('COUPÉ ' + t); if (own && (r.right > W + 2 || r.left < -2) && !e.closest('.chips,.tabs,[style*=overflow]')) { let q = e.parentElement, sc = 0; while (q && q !== document.body) { if (/auto|scroll|hidden/.test(getComputedStyle(q).overflowX)) { sc = 1; break; } q = q.parentElement; } if (!sc) out.push('DÉBORDE ' + t); }
      if (W < 600 && (e.tagName === 'BUTTON' || e.dataset.a) && !e.closest('p,li,.small') && (r.height < 26 || r.width < 26) && t) out.push('PETIT ' + Math.round(r.width) + '×' + Math.round(r.height) + ' ' + t);
      if (own && /undefined|NaN|\[object|null\b/.test([...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' '))) out.push('TEXTE ' + t); } return [...new Set(out)].slice(0, 12); });
  let i = 0; const shot = async (n, f, a, w = 700) => { if (only && !n.includes(only)) return; try { await p.evaluate(f, a); } catch (e) { console.log('ERR', n, e.message.split('\n')[0]); } await sleep(w); await p.screenshot({ path: `${dir}/${String(i++).padStart(2, '0')}_${n}.jpg`, type: 'jpeg', quality: 82 }); const A = await audit(); if (A.length) console.log(n + ' : ' + A.join(' | ')); };
  const tabs = async (n, sel) => { if (only && !n.includes(only)) return; const N = await p.evaluate(s => document.querySelectorAll(s).length, sel); for (let k = 1; k < N && k < 8; k++) await shot(n + '_' + k, ([s, k]) => { const e = document.querySelectorAll(s)[k]; e && e.click(); }, [sel, k]); };
  await shot('bastion', () => { closeModal(); go('bastion'); }, 0, 1500);
  for (const k of await p.evaluate(() => Object.keys(BUILDINGS))) { await shot('bld_' + k, k => { closeModal(); go('bastion'); ACT.bld(k); }, k, 900); await tabs('bld_' + k, '#modal .chips [data-a], #modal .tabs [data-a]'); }
  await shot('heros', () => { closeModal(); go('heroes'); }); await tabs('heros', '#view .chips [data-a], #view .tabs [data-a]');
  await shot('fiche', () => { closeModal(); ACT.hero ? ACT.hero(S.heroes[0].id) : heroSheet(S.heroes[0]); }); await tabs('fiche', '#modal .chips [data-a], #modal .tabs [data-a], #view .chips [data-a]');
  await shot('expe', () => { closeModal(); go('expe'); }); await tabs('expe', '#view .chips [data-a], #view .tabs [data-a]');
  await shot('codex', () => { closeModal(); go('codex'); }); await tabs('codex', '#view .chips [data-a], #view .tabs [data-a]');
  await shot('options', () => { closeModal(); go('options'); });
  for (const a of ['goals', 'butin', 'carnet', 'merchant', 'trophies', 'wheel', 'bag', 'teams', 'resPanel']) await shot('act_' + a, a => { closeModal(); go('bastion'); ACT[a] && ACT[a](); }, a);
  await b.close();
})();
