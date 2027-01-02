/* ═══════════════════════ Tambours de guerre : la musique suit le combat ═══════════════════════
   Boucles sans mélodie (audio/gen_drums.py) posées par-dessus l'ambiance de la région : elles vont donc avec tous les chapitres.
   drum_combat : combat ordinaire ; drum_boss : élites, gardiens, duels ; drum_fury : même tempo, ajoutée quand le gardien vacille ou s'enrage ;
   drum_heart : battement de cœur tant qu'un héros est à l'agonie. Tout passe par le réglage Musique ; « Tambours de combat » se coupe dans les Options. */
const DRUM_LEN = { drum_combat: 22.857143, drum_boss: 20, drum_fury: 20, drum_heart: 8 }, DRUM_PAD = .25;
const DRUM = { on: {}, t0: {}, tm: null, mix: "" };
function drumStart(n) {
  const c = SND.ctx, b = SBUF[n]; if (!c || !b || DRUM.on[n]) return;
  const s = c.createBufferSource(), g = c.createGain(), L = DRUM_LEN[n]; s.buffer = b; s.loop = true; s.loopStart = DRUM_PAD; s.loopEnd = DRUM_PAD + L; g.gain.value = 0; s.connect(g); g.connect(SND.music);
  // la fureur se cale sur le tambour du gardien, à l'échantillon près
  const ref = n === "drum_fury" && DRUM.on.drum_boss ? DRUM.t0.drum_boss : c.currentTime + .03, el = Math.max(0, c.currentTime + .03 - ref), off = el < DRUM_PAD + L ? el : DRUM_PAD + (el - DRUM_PAD) % L;
  s.start(c.currentTime + .03, off); DRUM.on[n] = { s, g, v: 0 }; DRUM.t0[n] = ref;
}
function drumStop(n, tc = .5) { const d = DRUM.on[n], c = SND.ctx; if (!d || !c) return; delete DRUM.on[n]; d.g.gain.cancelScheduledValues(c.currentTime); d.g.gain.setTargetAtTime(0, c.currentTime, tc); setTimeout(() => { try { d.s.stop(); d.g.disconnect(); } catch (e) { } }, tc * 6000); }
// ce que le combat demande : { boucle: volume }
function drumWant() {
  if (S && SND.ctx && S.opts.music && !S.opts.calm && typeof ALT !== "undefined" && ALT.m.size && !$("#modal").hidden) for (const o of ALT.m.values()) if (ALT_BEAT[o.n]) return { drum_heart: o.n === "ev_heart" ? .7 : .4 }; // un tableau qui bat s'entend battre
  if (!S || !SND.ctx || !S.opts.music || S.opts.drums === 0 || UI.screen !== "combat" || !CB.B) return {};
  const B = CB.B; if (B.over) return {};
  const big = B.enemies.find(e => e.boss) || B.enemies.find(e => e.elite || e.chief), w = {};
  if (big || S.run && S.run.duel) w.drum_boss = big && big.boss ? .5 : .34; else w.drum_combat = .3;
  if (big && big.boss && big.hp > 0) { const r = big.hp / big.hpMax; if (!S.opts.calm && (r < .35 || big.phase2Done || B.enrageMsg)) w.drum_fury = r < .15 ? .42 : .32; }
  if (!S.opts.calm && B.heroes.some(h => h.agony && !h.dead)) { w.drum_heart = .75; for (const k of ["drum_combat", "drum_boss"]) if (w[k]) w[k] *= .7; }
  return w;
}
function drumTick() {
  const c = SND.ctx; if (!c || typeof CB === "undefined") return;
  const w = drumWant();
  for (const n in w) { if (!SBUF[n]) { sfxLoad(n); if (n === "drum_boss") sfxLoad("drum_fury"); continue; } drumStart(n); const d = DRUM.on[n]; if (d && Math.abs(d.v - w[n]) > .005) { d.v = w[n]; d.g.gain.setTargetAtTime(w[n], c.currentTime, n === "drum_heart" ? .15 : .5); } }
  const end = UI.screen === "combat" && CB.B && CB.B.over; // le dernier coup coupe net les tambours, le silence fait la moitié de la victoire
  for (const n in DRUM.on) if (!w[n]) drumStop(n, end ? .09 : .5);
  if (UI.screen === "map" && S && S.run && S.opts.music && S.opts.drums !== 0) sfxLoad("drum_combat");
  if (UI.screen === "bastion") for (const n in DRUM_LEN) if (SBUF[n] && !DRUM.on[n]) SBUF[n] = undefined; // décodées, elles pèsent 7 Mo chacune : on les rend au retour
}
{ const ai = audioInit; audioInit = function () { const r = ai.apply(this, arguments); if (SND.ctx && !DRUM.tm) DRUM.tm = setInterval(() => { try { drumTick(); } catch (e) { } }, 350); return r; }; }
// l'application passe derrière une autre : plus un son ; elle revient, la musique reprend
if (HASWIN) document.addEventListener("visibilitychange", () => { const c = SND.ctx; if (!c) return; try { if (document.hidden) c.suspend(); else c.resume(); } catch (e) { } });
