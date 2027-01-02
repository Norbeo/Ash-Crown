// ===== Le grand coup des élites, à l'écran (31 déc. 2026, v0.350) =====
// Un anneau bleu se remplit autour de l'intention ; au-dessus, ce qu'il reste à infliger. Aucune fenêtre, aucun temps d'arrêt.
function blowDraw(x, u, ix, iy, s, t) {
  const W = CB.B && CB.B.blow; if (!W || W.u !== u.uid) { return; }
  W.sh = (W.sh || 0) + (W.dealt - (W.sh || 0)) * .14; const k = clamp(W.sh / W.need, 0, 1), R = 19 * s, pu = .5 + .5 * Math.sin(t * 5);
  x.save(); x.lineCap = "round"; x.lineWidth = 5.5 * s; x.strokeStyle = "rgba(6,8,14,.85)"; x.beginPath(); x.arc(ix, iy, R, 0, 7); x.stroke();
  x.lineWidth = 3.2 * s; x.strokeStyle = `rgba(255,96,52,${.45 + pu * .45})`; x.beginPath(); x.arc(ix, iy, R, 0, 7); x.stroke();
  if (k > .01) { for (const [w, c] of [[8, "rgba(90,190,255,.28)"], [3.2, "#8adcff"]]) { x.lineWidth = w * s; x.strokeStyle = c; x.beginPath(); x.arc(ix, iy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); x.stroke(); } }
  const left = fmt(Math.max(1, Math.ceil(W.need - W.dealt))), f = Math.max(13, 13 * s); x.font = `700 ${f}px 'Crimson Pro', serif`; const w = x.measureText(left).width + 12 * s, side = ix + R + w + 6 * s < SC.w ? 1 : -1, tx = ix + side * (R + 5 * s + w / 2);
  x.fillStyle = "rgba(8,10,16,.88)"; x.beginPath(); x.roundRect ? x.roundRect(tx - w / 2, iy - f * .72, w, f * 1.44, 3 * s) : x.rect(tx - w / 2, iy - f * .72, w, f * 1.44); x.fill();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#a8e4ff"; x.fillText(left, tx, iy + 1); x.restore();
}
HINTS.blow = ["Le grand coup", "Cette élite prend son élan : elle frappera en dernier, bien plus fort. Infligez-lui le nombre écrit près de l'anneau avant son tour : elle le perd et baisse sa garde."];
{ const ih = intentHTML; intentHTML = function (u) { let h = ih.apply(this, arguments); const W = CB.B && CB.B.blow; if (W && W.u === u.uid) h = `<div class="cbi-int" style="margin-bottom:5px"><b style="color:#8adcff">Elle prend son élan</b><div class="tiny">Encore <b>${fmt(Math.max(1, Math.ceil(W.need - W.dealt)))}</b> dégâts avant son tour, et l'élan se brise : elle perd ce tour et subit ${Math.round(ST_VULN * 100)} % de dégâts en plus pendant 2 tours.</div></div>` + h; return h; }; }
{ const sr = startRound; startRound = function (B) { const r = sr.apply(this, arguments); try { if (CB.B === B && B.blow) { const id = B.blow.u; setTimeout(() => { if (CB.B !== B || !B.blow) return; popText(id, "Prend son élan", "#8adcff"); hintOnce("blow"); try { const n = sfxVariant("bell"); if (!(sfxOn() && n && SBUF[n] && playBuf(n, .5, .7))) sfx("bell"); } catch (e) { } /* un glas grave : on lève la tête */ }, 260); } } catch (e) { } return r; }; }
