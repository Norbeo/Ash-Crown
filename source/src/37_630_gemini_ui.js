/* Revue d'interface « dark fantasy » (12 déc. 2026, second avis de Gemini via Antigravity) :
   écran courant sur <body data-scr>, faiblesses sans émoji, potion et passer hors du menu « Plus » sur téléphone,
   options en rubriques + volumes, sceau de cire, transition « lanterne », froissement de parchemin sur les onglets.
   Les styles correspondants sont à la fin de head.html (bloc « revue Gemini »). */

// faiblesses des ennemis : glyphes typographiques (les émoji 🩸 s'affichaient en rose vif)
if (typeof AFF_ICO !== "undefined") Object.assign(AFF_ICO, { feu: "✦", sacre: "✝", "sacré": "✝", poison: "☠︎", saign: "♦", bleed: "♦", froid: "✧", ombre: "☾︎", foudre: "ϟ" });

// vitesses : le libellé dit aussi le multiplicateur
if (typeof GAME_SPEEDS !== "undefined") for (const g of GAME_SPEEDS) if (g[2] && g[2].speed && !/×/.test(g[1])) g[1] += " ×" + g[2].speed;

// ── écran courant sur <body> (styles propres à un écran) + transition « lanterne » entre deux écrans ──
const FX_OK = () => !(S && S.opts && (S.opts.calm || S.opts.quick || S.opts.fast));
function lanternFx() {
  if (typeof document === "undefined" || !FX_OK()) return;
  const d = document.createElement("div"); d.className = "lanternfx"; document.body.appendChild(d); setTimeout(() => d.remove(), 450);
}
{ const g0 = go; go = function (name) { const prev = UI.screen; const r = g0.apply(this, arguments);
    try { document.body.dataset.scr = UI.screen || name; if (UI.screen !== "bastion") document.querySelectorAll(".calmret,#ny").forEach(d => d.remove()); // la plaque d'accueil ne suit pas le joueur hors du Bastion
       if (prev && prev !== UI.screen && UI.screen !== "combat" && prev !== "title") lanternFx(); } catch (e) { } return r; }; }

// ── sceau de cire : recrutement, forge, départ en expédition ──
function waxSeal(txt) {
  if (typeof document === "undefined" || (S && S.opts && S.opts.calm)) return;
  const d = document.createElement("div"); d.className = "waxseal"; d.innerHTML = `<i>${ico("seal", "#f0c8a0", 46)}</i>${txt ? `<b>${txt}</b>` : ""}`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1100);
}
{ const r0 = ACT.recruit; ACT.recruit = function () { const n = S.heroes.length; const r = r0.apply(this, arguments); if (S.heroes.length > n && !document.querySelector("#modal .hire")) waxSeal("Recruté"); return r; }; }
{ const c0 = ACT.craft; ACT.craft = function () { const g = S.gold, n = (S.inv || []).length; const r = c0.apply(this, arguments); if ((S.gold < g || (S.inv || []).length > n) && !document.querySelector("#modal .fgst")) waxSeal("Forgé"); return r; }; }
{ const l0 = ACT.launch; ACT.launch = function () { const had = !!S.run; const r = l0.apply(this, arguments); if (!had && S.run) waxSeal(); return r; }; }

// ── froissement de parchemin (bruit filtré, synthétisé) sur les onglets et filtres ──
function paperSfx() {
  try { if (!sfxOn() || !SND.ctx || !SND.noise) return; const c = SND.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = SND.noise; f.type = "bandpass"; f.frequency.value = 2600 + Math.random() * 1400; f.Q.value = .9;
    const t = c.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .09);
    s.connect(f); f.connect(g); g.connect(SND.sfx); s.start(t, Math.random() * .5, .1); } catch (e) { }
}
if (typeof document !== "undefined") document.addEventListener("click", e => { const b = e.target.closest && e.target.closest(".chips > .btn, .tabs > .btn, [data-hp]"); if (b) paperSfx(); }, true);

// ── combat sur téléphone : potion et « passer » restent sous la main (hors du menu « Plus ») ──
{ const cb1 = cbBar; cbBar = function () { const r = cb1.apply(this, arguments);
    try { const box = $("#cb-skills"); if (box) { for (const b of box.querySelectorAll('[data-a="cbPotion"], [data-a="cbPass"]')) { b.classList.remove("skx"); b.classList.add("skq"); }
      const bar = $("#cbar"); if (bar) { CB.barH = bar.offsetHeight + 6; cbLayout(); } } } catch (e) { } return r; }; }

// ── volumes (effets / musique) ──
function volSfx() { return S && S.opts && S.opts.volSfx != null ? S.opts.volSfx / 100 : 1; }
function volMus() { return S && S.opts && S.opts.volMus != null ? S.opts.volMus / 100 : 1; }
function volApply() { try { if (!SND.ctx) return; SND.sfx.gain.setTargetAtTime(.55 * volSfx(), SND.ctx.currentTime, .05); if (S && S.opts.music) SND.music.gain.setTargetAtTime(.9 * volMus(), SND.ctx.currentTime, .1); } catch (e) { } }
{ const mp = musicPlay; musicPlay = function () { const r = mp.apply(this, arguments); volApply(); return r; }; }
{ const mm = musicMute; musicMute = function (on) { const r = mm.apply(this, arguments); if (on) volApply(); return r; }; }
{ const ai = audioInit; audioInit = function () { const r = ai.apply(this, arguments); volApply(); return r; }; }

// ── Options en rubriques ──
const OPT_SECT = [
  ["audio", "Son", ["sound", "music", "drums"]],
  ["jeu", "Jeu et difficulté", ["optSpeed", "optGameSpeed", "optDiff", "goHardcore", "parry", "quick", "fast", "smartUlt", "skMini"]],
  ["confort", "Confort et accessibilité", []],
  ["hud", "Panneaux du combat", ["hudOpt"]],
];
function optKey(el) { if (el.dataset.sk) return el.dataset.sk; const i = el.querySelector("[data-opt]"); if (i) return i.dataset.opt; const a = el.querySelector("[data-a]"); return a ? a.dataset.a : ""; }
function optionsSections() {
  const col = document.querySelector("#view .panel .col"); if (!col || col.dataset.sect) return; col.dataset.sect = 1;
  const kids = [...col.children], cut = kids.findIndex(k => k.classList.contains("sep")), body = cut < 0 ? kids : kids.slice(0, cut);
  const groups = { audio: [], jeu: [], confort: [], hud: [] };
  for (const k of body) {
    if (/panneaux affichés/i.test(k.textContent) && !k.querySelector("input")) { k.remove(); continue; } // remplacé par la rubrique
    const key = optKey(k), sec = OPT_SECT.find(s => s[2].includes(key));
    groups[sec ? sec[0] : "confort"].push(k);
  }
  const anchor = cut < 0 ? null : kids[cut];
  for (const [id, n] of OPT_SECT) { if (!groups[id].length) continue; const h = document.createElement("div"); h.className = "optsect"; h.textContent = n; col.insertBefore(h, anchor);
    for (const k of groups[id]) col.insertBefore(k, anchor);
    if (id === "confort") { const v = document.createElement("div"); v.innerHTML = artAllHTML(); col.insertBefore(v.firstChild, anchor); }
    if (id === "audio") { const v = document.createElement("div"); v.className = "col optvol"; v.innerHTML = [["volSfx", "Volume des effets"], ["volMus", "Volume de la musique"]].map(([k, l]) => `<label class="row sp"><span class="small">${l}</span><input type="range" min="0" max="100" step="5" data-vol="${k}" value="${S.opts[k] != null ? S.opts[k] : 100}"></label>`).join(""); col.insertBefore(v, anchor); } }
  col.querySelectorAll("[data-vol]").forEach(i => i.oninput = () => { S.opts[i.dataset.vol] = +i.value; volApply(); if (i.dataset.vol === "volSfx") try { sfx("click"); } catch (e) { } save(); });
}
{ const om = SCREENS.options.mount; SCREENS.options.mount = function () { const r = om && om.apply(this, arguments); try { optionsSections(); } catch (e) { } return r; }; }
