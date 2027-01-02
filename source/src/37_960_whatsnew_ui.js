/* Après une mise à jour : une plaque au Bastion, une seule fois, qui nomme ce qui est nouveau (champ `hl` du journal, 37_160) ; la toucher ouvre Archives › Nouveautés. Jamais pour un nouveau joueur. */
const vNum = v => { const [a, b] = String(v || "0").split("."); return +a * 1e4 + (+b || 0); };
function whatsNew() { if (!S || S.ver === GAME_VERSION) return null; const old = S.ver; S.ver = GAME_VERSION; save(); if ((S.stats.runs || 0) < 2) return null; const L = (window.NEWS_HL || CHANGELOG).filter(c => c.hl && vNum(c.v) > vNum(old || "0.330")).map(c => c.hl); return L.length ? L.slice(0, 3) : null; }
let WNEW = null;
function whatsShow() { if (!WNEW || UI.screen !== "bastion") return; if (!$("#modal").hidden || document.querySelector(".calmret,.loadveil,#chapcard,#dojo") || $("#cine") && !$("#cine").hidden) return void setTimeout(whatsShow, 1500); const L = WNEW; WNEW = null;
  const t = L.map(x => `<span>${esc(x[0].toUpperCase() + x.slice(1))}</span>`).join(""), d = document.createElement("div"); d.className = "calmret news wnew"; d.innerHTML = `<b>Nouveau</b>${t}<small>Toucher pour lire</small>`;
  d.onclick = () => { d.remove(); ACT.codexOpen("news"); }; document.body.appendChild(d); setTimeout(() => d.classList.add("out"), 7000); setTimeout(() => d.remove(), 7900); }
{ const bm = SCREENS.bastion.mount; SCREENS.bastion.mount = function () { const r = bm && bm.apply(this, arguments); try { const w = whatsNew(); if (w) { WNEW = w; setTimeout(whatsShow, 1600); } } catch (e) { } return r; }; }
