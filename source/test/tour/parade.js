const { chromium } = require("playwright"), fs = require("fs"); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [, , dt = "0", turns = "3", shots = "", speed = "1"] = process.argv; const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] }), p = await (await b.newContext({ viewport: { width: 428, height: 879 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true })).newPage();
  p.on("pageerror", e => console.log("ERR", e.stack.split("\n").slice(0, 4).join("|")));
  await p.goto("http://127.0.0.1:8765/index.html"); await p.evaluate(r => { let s = JSON.parse(r); if (s.S) s = s.S; s.tuto = Object.assign(s.tuto || {}, { coach: 9 }); s.opts.noGuide = 1; localStorage.setItem("couronne-de-cendres-v1", JSON.stringify(s)); }, fs.readFileSync("/home/claude/ash-crown/source/test/saves/carriere_milieu.json", "utf8")); await p.reload(); await sleep(3500); await p.evaluate(() => ACT.continue()); await sleep(1500);
  await p.evaluate(([shots, sp]) => { closeModal(); S.opts.speed = sp; for (const k in SCENES) (S.seenScene = S.seenScene || {})[k] = 1; S.run = null; go("expe"); startRun("citadelle", S.heroes.filter(h => !isInjured(h)).slice(0, 4).map(h => h.id), S.pet, {}); go("map"); closeModal(); const n = availableNodes(S.run)[0]; n.type = "combat"; delete n.secret; delete n.terrain; n.enc = ["goule", "rat", "pestifere"].map(k => ({ key: k, lvl: 26 })); S.run.pos = { c: n.c, i: n.i }; S.opts.auto = 0; window.LOG = [];
    { const et = enemyTurn; enemyTurn = function (B, e) { const ev = et.apply(this, arguments); LOG.push([e.name, B.parry, ev.filter(x => x.k === "hit").map(x => x.dmg).join("+"), CB.pre ? "élan joué" : ""].join(" ")); return ev; }; }
    go("combat", { node: n }); }, [shots, +speed]);
  await sleep(2500); const t0 = Date.now(); let last = 0, n = 0, tours = 0, k = 0;
  while (Date.now() - t0 < 75000 && tours < +turns * 4) {
    const st = await p.evaluate(() => ({ r: !!CB.resolve, beat: BEAT.p && !BEAT.p.ult ? { id: BEAT.p.t0, left: BEAT.p.t0 + BEAT.p.D - performance.now(), D: BEAT.p.D } : null, over: !CB.B || CB.B.over, act: CB.actor && CB.actor.name }));
    if (st.over) break;
    if (st.beat && st.beat.id !== last) { last = st.beat.id; n++;
      if (shots && dt !== "no") await p.evaluate(dt => { const P = BEAT.p; if (P) setTimeout(() => document.querySelector("canvas").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })), P.t0 + P.D - performance.now() + dt); }, +dt);
      if (shots) { for (let i = 0; i < 9 && k < 40; i++) { await p.screenshot({ path: `/tmp/work/par_${String(k++).padStart(2, "0")}.jpg`, type: "jpeg", quality: 70, clip: { x: 0, y: 60, width: 428, height: 560 } }); } if (k >= 27) break; }
      else if (dt !== "no") { await p.evaluate(dt => { const P = BEAT.p; if (P) setTimeout(() => document.querySelector("canvas").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })), P.t0 + P.D - performance.now() + dt); }, +dt); } }
    if (st.r) { tours++; await p.evaluate(() => { const u = CB.actor, sk = CB.sel && CB.sel.sk || u.skills[0]; choose(autoChoice(u)); }); await sleep(120); }
    await sleep(25); }
  console.log(await p.evaluate(() => JSON.stringify({ LOG, parry: S.stats.parry, best: S.stats.parryBest, streak: S.stats.parryStreak, tuto: S.tuto.parry, no: S.tuto.parryNo }, null, 1)), "anneaux", n, "tours", tours, "s", (Date.now() - t0) / 1000);
  await b.close(); })();
