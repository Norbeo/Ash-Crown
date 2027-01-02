// joueur qui touche au hasard tout ce qui est touchable : erreurs, blocages (plus rien ne bouge) et boutons recouverts.
// node singe.js [sauvegarde|neuf] [minutes] [t|p] [graine] [port]   (serveur : 8765 = dist, 8766 = copie instrumentée de swb.sh)
const PW = require(process.env.PW || 'playwright'), SAFARI = process.env.MOTEUR === 'webkit'; /* MOTEUR=webkit : dans le moteur de Safari */  const fs = require('fs'), path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [, , sv = 'carriere_debut', min = '3', v = 't', graine = '1', port = '8765'] = process.argv;
  const b = SAFARI ? await PW.webkit.launch() : await PW.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext(v === 't' ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 768 } })).newPage();
  const E = {}, last = [], note = t => { E[t] = (E[t] || 0) + 1; if (E[t] === 1) console.log(t + (/^ERREUR/.test(t) ? '\n   après : ' + last.slice(-3).join('  ||  ') : '')); };
  p.on('pageerror', e => note('ERREUR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 6).map(x => x.trim().replace(/\(?http.*?html:/, '(')).join(' < '))); p.on('console', m => { if (m.type() === 'warning' && /nav|combat|draw/i.test(m.text()) && !/ReadPixels|willRead|GPU/.test(m.text())) note('AVERT ' + m.text().slice(0, 200)); });
  await p.goto(`http://127.0.0.1:${port}/index.html`); await sleep(1800);
  if (sv !== 'neuf') { await p.evaluate(r => { let s = JSON.parse(r); if (s.S) s = s.S; localStorage.setItem('couronne-de-cendres-v1', JSON.stringify(s)); }, fs.readFileSync(path.join(__dirname, '../saves', sv + '.json'), 'utf8')); await p.reload(); await sleep(2200); }
  await p.evaluate(g => {
    let s = +g * 7919 + 13; window.RND = () => (s = (s * 16807) % 2147483647) / 2147483647;
    window.INTERDIT = /^(wipeSave|safe|artAll|importSave|exportSave|shareSave|copySave|bugReport|install|fullscreen|goHardcore|seriesStart|langue|notif)/i;
    window.SINGE = () => { // éléments touchables réellement sous le doigt
      const L = [], K = [], W = innerWidth, H = innerHeight, M = document.querySelector('#modal'), top = M && !M.hidden ? M : document;
      for (const e of top.querySelectorAll('[data-a],[data-go],button,summary,input[type=checkbox]')) { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || (e.closest('details:not([open])') && e.tagName !== 'SUMMARY')) continue; const x = r.x + r.width / 2, y = r.y + r.height / 2; if (x < 0 || y < 0 || x > W || y > H) { if (e.closest('.box,#view')) L.push([e, 1]); continue; } if (INTERDIT.test(e.dataset.a || '')) continue;
        const o = document.elementFromPoint(x, y); if (o && (e.contains(o) || o.contains(e))) L.push([e, 0]); else if (o && getComputedStyle(e).visibility !== 'hidden' && !o.closest('#toasts,.stickgo,#coach')) K.push([(e.dataset.a || e.textContent.trim().slice(0, 20)) + ' sous ' + (o.id || o.className || o.tagName)]); }
      return { L, K }; };
    window.ETAT = () => { const h = document.querySelector('#modal h2'), M = document.querySelector('#modal'); return UI.screen + ' | ' + (M && !M.hidden ? h ? h.textContent.trim().slice(0, 40) : '(sans titre)' : '-') + (UI.screen === 'combat' && CB && CB.B ? ' | t' + CB.B.round : ''); };
  }, graine);
  const fin = Date.now() + min * 6e4; let n = 0, sig = '', since = Date.now(); const vus = {}, couv = {};
  while (Date.now() < fin) {
    const r = await p.evaluate(() => { try {
      const cine = document.querySelector('#cine'); if (cine) { const b = [...cine.querySelectorAll('button')]; (b.length && RND() < .5 ? b[Math.floor(RND() * b.length)] : cine).click(); return { et: 'cinématique', t: '', n: 1, K: [], xy: null, s: 'c' + RND() }; } const cal = document.querySelector('#retro:not(.out),#dojo'); if (cal) { const b = [...cal.querySelectorAll('button')]; (b.length && RND() < .4 ? b[Math.floor(RND() * b.length)] : cal).click(); return { et: 'calque ' + cal.id, t: '', n: 1, K: [], xy: null, s: 'c' + RND() }; } const { L, K } = SINGE(), et = ETAT(), c = document.querySelector('#modal:not([hidden])') ? null : document.querySelector('#cbar,#view canvas,canvas'); let t = '';
      if (L.length && !(UI.screen === 'combat' && !document.querySelector('#modal:not([hidden])') && RND() < .15)) { const w = L.map(([e, d]) => { const a = e.dataset.a || ''; return (d ? .4 : 1) * (/closeModal/.test(a) ? 2 : /^(mapGo|enter|launch|cbSkill|evChoice|camp|trChoice|relicTake|skill|cbTarget)/.test(a) ? 3 : /^(codex|glos|tip)/.test(a) ? .3 : 1); }); let z = RND() * w.reduce((x, y) => x + y, 0), i = 0; while ((z -= w[i]) > 0 && i < L.length - 1) i++; const e = L[i][0]; if (L[i][1]) e.scrollIntoView({ block: 'center' }); t = (e.dataset.a || e.dataset.go || e.textContent.trim().slice(0, 24)) + (e.dataset.v ? ':' + e.dataset.v.slice(0, 20) : ''); e.click(); }
      return { et, t, n: L.length, K: K.slice(0, 4).map(String), xy: UI.screen === 'combat' || UI.screen === 'map' ? [innerWidth * RND(), innerHeight * (.2 + .5 * RND())] : null, s: et + '|' + (S ? [S.gold, S.heroes.length, S.inv.length, S.run ? S.run.pos && JSON.stringify(S.run.pos) + S.run.loot.length : '', S.stats && S.stats.runs].join(',') : '') }; } catch (e) { return { err: e.message + ' ' + (e.stack || '').split('\n')[1] }; } });
    n++; if (r.err) { note('ERREUR ' + r.err); await sleep(300); continue; }
    last.push(r.et + ' > ' + r.t); if (last.length > 14) last.shift(); vus[r.et.replace(/\| t\d+/, '')] = 1; for (const k of r.K) { const q = r.et.replace(/\| t\d+/, '') + ' : ' + k; if ((couv[q] = (couv[q] || 0) + 1) === 3) console.log('RECOUVERT ' + q); }
    if (r.xy && Math.random() < .5) await p.mouse.click(r.xy[0], r.xy[1]).catch(() => { });
    if (r.s !== sig) { sig = r.s; since = Date.now(); } else if (Date.now() - since > 25000) { console.log('BLOQUÉ ? ' + r.et + ' (' + r.n + ' touchables)\n   ' + last.join('\n   ')); await p.screenshot({ path: `/tmp/work/singe_${sv}_${graine}_${n}.jpg`, type: 'jpeg', quality: 80 }); since = Date.now(); await p.evaluate(() => { closeModal(); go('bastion'); }).catch(() => { }); }
    await sleep(130);
  }
  const sw = await p.evaluate(() => globalThis.__sw || {}); for (const [k, x] of Object.entries(sw).sort((a, b) => b[1] - a[1])) console.log('avalée ×' + x + ' ' + k);
  const st = await p.evaluate(() => Object.keys(globalThis.__st || {})); if (st.length) console.log('figées : ' + st.join(' | '));
  console.log(`${n} touchers, ${Object.keys(vus).length} fenêtres vues, ${await p.evaluate(() => S ? S.stats.runs : 0)} expéditions`); await b.close();
})();
