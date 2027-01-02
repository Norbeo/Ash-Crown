/* ═══════════════════════ Son : effets synthétisés et musique d'ambiance ═══════════════════════ */
const SND = { ctx: null, master: null, music: null, sfx: null, noise: null, mTimer: null, mOn: false };
function audioInit() {
  if (SND.ctx || !HASWIN) return;
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = SND.ctx = new C();
    SND.master = c.createGain(); SND.master.gain.value = .8; { const lim = c.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 4; lim.ratio.value = 14; lim.attack.value = .002; lim.release.value = .14; SND.master.connect(lim); lim.connect(c.destination); } // limiteur : plusieurs coups à la fois ne grésillent plus
    SND.sfx = c.createGain(); SND.sfx.gain.value = .55; SND.sfx.connect(SND.master);
    SND.music = c.createGain(); SND.music.gain.value = .0; SND.music.connect(SND.master);
    // réverbération simple
    const conv = c.createConvolver(), len = c.sampleRate * 2.2, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    conv.buffer = ir; SND.rev = c.createGain(); SND.rev.gain.value = .35; SND.rev.connect(conv); conv.connect(SND.master);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; SND.noise = nb;
  } catch (e) { SND.ctx = null; }
  // les bruitages attendent la fin de l'écran de chargement : les images passent d'abord
  const fxAll = () => { const b = document.getElementById("boot"); if (b && !b.classList.contains("out")) return setTimeout(fxAll, 500); for (const n of SFX_SET) if (n.startsWith("fx_")) sfxLoad(n); };
  if (SND.ctx) fxAll();
}
// bruitages et ambiances enregistrés (sfx/*.mp3, générés par audio/gen_audio.py) ; la synthèse sert de repli
const SFX_SET = new Set(typeof window !== "undefined" && window.SFX_LIST ? window.SFX_LIST : []), SBUF = {};
const sfxGate = () => new Promise(ok => { const t0 = Date.now(), f = () => typeof PIC === "undefined" || !PIC.prio || artReady([...PIC.prio]) >= 1 || Date.now() - t0 > 12000 ? ok() : setTimeout(f, 300); f(); }); // les sons (0,8 Mo par ambiance) passent après les images que l'écran attend
function sfxLoad(n) {
  if (!SND.ctx || SBUF[n] !== undefined || !SFX_SET.has(n)) return; SBUF[n] = null;
  sfxGate().then(() => fetch("sfx/" + n + ".mp3")).then(r => r.arrayBuffer()).then(b => n.startsWith("amb_") ? ambDecode(b) : new Promise((ok, ko) => SND.ctx.decodeAudioData(b, ok, ko))).then(buf => { SBUF[n] = buf; if (n === "amb_" + SND.ambWant) ambPlay(SND.ambWant); }).catch(() => { });
}
// une ambiance de 90 s décodée à 48 kHz pèse 33 Mo ; à 24 kHz (vent, bourdons, cloches lointaines : rien d'utile au-dessus), la moitié
function ambDecode(b) { const C = window.OfflineAudioContext || window.webkitOfflineAudioContext, full = z => new Promise((ok, ko) => SND.ctx.decodeAudioData(z, ok, ko)); if (!C) return full(b); const cp = b.slice(0); try { return new Promise((ok, ko) => { const p = new C(2, 1, 24000).decodeAudioData(b, ok, ko); if (p && p.catch) p.catch(() => { }); }).catch(() => full(cp)); } catch (e) { return full(cp); } }
function playBuf(n, v = 1, rate = 1) { const b = SBUF[n]; if (!b || !SND.ctx) return false; const s = SND.ctx.createBufferSource(), g = SND.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); g.connect(SND.sfx); s.start(); return true; }
// ambiance de région : boucle en fondu enchaîné
const AMB_K = { bastion: .94, bourg: 1.07, catacombes: .95, cathedrale: .79, cimes: .77, citadelle: 1.07, coeur: 1.27, faille: .93, foret: .81, marais: 1.15, mer_cendres: 1.24, mines: 1.45, monastere: .82, pendus: .83, racines: 1.36, sel: 1.05, terres: 1.2, trone: 1.08 }; // égalise ce qu'un téléphone fait entendre (9 dB d'écart entre les Gibets et les Mines)
function ambPlay(k) {
  SND.ambWant = k; const c = SND.ctx; if (!c) return;
  if (SND.amb && SND.amb.k === k) return;
  const n = "amb_" + k; if (!SBUF[n]) { sfxLoad(n); if (SND.amb) { const old = SND.amb; old.g.gain.setTargetAtTime(0, c.currentTime, .8); setTimeout(() => { try { old.s.stop(); } catch (e) { } }, 4000); SND.amb = null; } return; }
  if (!SND.ambG) { SND.ambG = c.createGain(); SND.ambG.connect(SND.music); /* l'option Musique règle le volume des ambiances */ }
  SND.ambG.gain.value = .55; // avant la v0.364, couper les effets coupait aussi les ambiances
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = SBUF[n]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(SND.ambG); s.start(); g.gain.setTargetAtTime(AMB_K[k] || 1, c.currentTime, 1.2);
  setTimeout(() => { for (const m in SBUF) if (m.startsWith("amb_") && SBUF[m] && m !== "amb_" + SND.ambWant && m !== "amb_bastion") SBUF[m] = undefined; }, 6000); // une ambiance décodée pèse 35 Mo : on ne garde que celle qui joue et celle du Bastion
  if (SND.amb) { const old = SND.amb; old.g.gain.setTargetAtTime(0, c.currentTime, 1); setTimeout(() => { try { old.s.stop(); } catch (e) { } }, 5000); }
  SND.amb = { k, s, g };
}
function sfxOn() { return S ? S.opts.sound : 1; }
function tone(f, d, type = "sine", v = .2, o = {}) {
  const c = SND.ctx; if (!c || !sfxOn()) return; const t = c.currentTime + (o.at || 0);
  const os = c.createOscillator(), g = c.createGain(); os.type = type; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0008, t + d);
  os.connect(g); g.connect(SND.sfx); if (o.rev) g.connect(SND.rev); os.start(t); os.stop(t + d + .05);
}
function noise(d, v = .2, o = {}) {
  const c = SND.ctx; if (!c || !sfxOn() || !SND.noise) return; const t = c.currentTime + (o.at || 0);
  const s = c.createBufferSource(); s.buffer = SND.noise; const f = c.createBiquadFilter(); f.type = o.type || "bandpass"; f.frequency.setValueAtTime(o.f || 1200, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d); f.Q.value = o.q || 1;
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0008, t + d);
  s.connect(f); f.connect(g); g.connect(SND.sfx); if (o.rev) g.connect(SND.rev); s.start(t); s.stop(t + d + .05);
}
const SFX = {
  click() { tone(520, .06, "triangle", .08); },
  hover() { tone(880, .03, "sine", .03); },
  open() { noise(.25, .08, { f: 400, to: 1800, q: .7 }); tone(220, .3, "triangle", .05, { rev: 1 }); },
  slash() { noise(.18, .35, { f: 3000, to: 700, q: .8 }); tone(140, .12, "sawtooth", .08, { to: 60 }); },
  heavy() { noise(.3, .45, { f: 900, to: 150, q: .6 }); tone(90, .3, "sine", .3, { to: 40 }); },
  hit() { noise(.12, .35, { f: 1500, to: 300 }); tone(110, .14, "square", .07, { to: 50 }); },
  crit() { noise(.25, .5, { f: 2500, to: 200 }); tone(180, .3, "sawtooth", .12, { to: 50, rev: 1 }); tone(60, .4, "sine", .3, { to: 30 }); },
  miss() { noise(.2, .12, { f: 4000, to: 1500, q: 3 }); },
  shoot() { noise(.08, .3, { f: 2500, q: 2 }); tone(300, .15, "triangle", .06, { to: 900 }); },
  fire() { noise(.6, .3, { f: 600, to: 200, type: "lowpass", rev: 1 }); tone(80, .5, "sawtooth", .05, { to: 40 }); },
  holy() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 1.1, "sine", .06, { at: i * .05, rev: 1, a: .05 })); },
  heal() { [392, 523, 659].forEach((f, i) => tone(f, .8, "sine", .07, { at: i * .08, rev: 1, a: .04 })); },
  dark() { tone(110, .9, "sawtooth", .07, { to: 55, rev: 1 }); noise(.8, .12, { f: 300, type: "lowpass", rev: 1 }); },
  poison() { for (let i = 0; i < 4; i++) tone(300 + Math.random() * 200, .12, "sine", .05, { at: i * .06, to: 120 }); },
  buff() { [330, 440, 554].forEach((f, i) => tone(f, .5, "triangle", .06, { at: i * .06, rev: 1 })); },
  debuff() { [440, 349, 277].forEach((f, i) => tone(f, .4, "triangle", .06, { at: i * .07, rev: 1 })); },
  die() { noise(.7, .3, { f: 500, to: 80, type: "lowpass", rev: 1 }); tone(150, .8, "sawtooth", .08, { to: 40, rev: 1 }); },
  fall() { tone(220, 1.2, "sine", .1, { to: 110, rev: 1 }); tone(165, 1.2, "sine", .08, { to: 82, rev: 1, at: .1 }); },
  ult() { noise(1.2, .3, { f: 200, to: 3000, rev: 1 }); [130, 196, 261, 392].forEach((f, i) => tone(f, 1.6, "sawtooth", .05, { at: i * .08, rev: 1, a: .1 })); },
  coin() { tone(1320, .12, "square", .05); tone(1760, .2, "square", .05, { at: .06 }); },
  level() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .5, "triangle", .07, { at: i * .08, rev: 1 })); },
  forge() { tone(1800, .4, "triangle", .08, { rev: 1 }); noise(.15, .3, { f: 3000 }); tone(900, .5, "sine", .05, { at: .02, rev: 1 }); },
  door() { noise(.9, .2, { f: 200, to: 80, type: "lowpass", rev: 1 }); tone(60, .8, "sine", .2, { to: 40 }); },
  step() { noise(.08, .1, { f: 300, type: "lowpass" }); },
  win() { [392, 523, 659, 784].forEach((f, i) => tone(f, 1.4, "triangle", .07, { at: i * .12, rev: 1 })); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 1.4, "sine", .08, { at: i * .2, rev: 1 })); },
  bell() { tone(196, 3, "sine", .14, { rev: 1 }); tone(392, 2.5, "sine", .05, { rev: 1 }); tone(587, 2, "sine", .03, { rev: 1 }); },
};
const SFX_REC = { slash: .8, hit: .9, heavy: 1, crit: 1, shoot: .8, miss: .6, fire: .8, holy: .7, dark: .8, heal: .7, die: .8, coin: .7, door: .8, forge: .8, step: .5, bell: .7, open: .6 };
// bruitages de combat enregistrés en plusieurs variantes (fx_<k>_1…n) : on en tire une au hasard, jamais deux fois la même d'affilée
const SFX_VOL = { slash: .6, hit: .82, heavy: .8, crit: .82, shoot: .7, miss: .4, block: .76, fire: .64, holy: .55, heal: .5, buff: .54, debuff: .46, dark: .55, poison: .62, bleed: .64, die: .72, fall: .56, stun: .78, ult: .66, frost: .6, shock: .72, click: .3, level: .5, win: .85, lose: .8, coin: .55, door: .42, step: .35, forge: .9, open: .52, bell: .6 }; // équilibrés au téléphone ET au casque : python3 audio/phone_mix.py --mesure
const SFX_LAST = {};
function sfxVariant(k) { const L = []; for (let i = 1; i <= 6; i++) if (SFX_SET.has("fx_" + k + "_" + i)) L.push("fx_" + k + "_" + i); if (!L.length) return null; let n = L[Math.floor(Math.random() * L.length)]; if (L.length > 1 && n === SFX_LAST[k]) n = L[(L.indexOf(n) + 1) % L.length]; SFX_LAST[k] = n; return n; }
function sfx(k) { try { if (SFX_VOL[k] != null && sfxOn() && SND.ctx) { const n = sfxVariant(k); if (n) { if (SBUF[n]) { playBuf(n, SFX_VOL[k], .96 + Math.random() * .08); return; } sfxLoad(n); for (let i = 1; i <= 6; i++) sfxLoad("fx_" + k + "_" + i); } } } catch (e) { }
  /* plus aucun son synthétique : seulement les enregistrements */ }
function sfx0(k) { try { if (SFX_REC[k] != null && sfxOn() && SND.ctx) { const n = "fx_" + k; if (SBUF[n]) { playBuf(n, SFX_REC[k], .93 + Math.random() * .14); return; } sfxLoad(n); } if (SFX[k]) SFX[k](); } catch (e) { } }
// musique : nappes graves et cloches lentes, en mode mineur
function musicPlay(kind) {
  if (!SND.ctx) return; SND.mKind = kind;
  ambPlay(kind === "titre" ? "bastion" : kind === "bastion" ? "bastion" : S && S.run ? S.run.region : "bastion");
  const on = S ? S.opts.music : 1;
  SND.music.gain.setTargetAtTime(on ? .9 : 0, SND.ctx.currentTime, .8);
  // la musique synthétique (nappes, glas, tambour) est remplacée par les ambiances enregistrées de chaque région
}
function musicMute(on) { if (SND.ctx) SND.music.gain.setTargetAtTime(on ? .9 : 0, SND.ctx.currentTime, .3); }
