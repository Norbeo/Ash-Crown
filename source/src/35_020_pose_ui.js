// ===== Poses de combat : les personnages frappent, parent et esquivent vraiment (24 déc. 2026) =====
// Aucune illustration de plus. Chaque image est découpée en deux couches (corps et arme) grâce à
// assets/rig_atlas.webp (masques d'armes) et art/rig.json (main, pointe, bouclier), puis animée :
//   le corps est un maillage souple (jambes qui avancent, buste qui se penche, bras qui suit l'arme) ;
//   l'arme pivote autour de la main ; les monstres ont le maillage seul.
// Rendu en WebGL une fois par image, puis recopié dans le décor. Sans WebGL (ou s'il est trop lent), on garde
// l'ancienne animation par bandes (35_010_anim_ui.js).
// Repère d'un personnage : 1 = hauteur de l'illustration, origine aux pieds, x vers l'avant, y vers le haut.
const RIG = typeof window !== "undefined" && window.RIG ? window.RIG : {};
const POSE = { ok: null, rigs: new Map(), cells: new Map(), slow: 0, n: 0 };
const PNX = 14, PNY = 22; // maillage du corps
const POSE_KEYS = ["a", "hx", "hy", "a2", "hx2", "hy2", "lean", "cr", "lu", "tw", "fx", "fy", "sx", "sy", "up"];

// ── Façon de se battre selon l'arme ──
const POSE_STYLE = [[/^hero_berserker_ecorcheur/, "deux"], [/^hero_berserker/, "hache"], [/^hero_chasseur/, "estoc"], [/^hero_exorciste_penitent/, "croix"], [/^hero_exorciste/, "baton"],
  [/^hero_gardien_runes_forge/, "hache"], [/^hero_gardien/, "masse"], [/^hero_hallebardier_garde/, "lance"], [/^hero_hallebardier/, "hampe"], [/^hero_medecin_peste_chirurgien/, "masse"], [/^hero_medecin/, "chaine"],
  [/^hero_necromancien/, "faux"], [/^hero_ombre/, "dagues"], [/^hero_pretresse/, "baton"], [/^hero_pyromancien_archimage/, "baton"], [/^hero_revenant_spectre/, "masse"], [/^hero_revenant/, "epee"],
  [/^hero_sorciere/, "faucille"], [/^hero_templier_inquisiteur/, "epee"], [/^hero_templier/, "masse"], [/^hero_arbaletriere/, "tir"], [/^hero_pyromancien/, "main"], [/^hero_menestrel/, "luth"]];
// w = armer, s = frapper, g = se défendre, c = incanter. a = angle de l'arme (0 devant, -90 en l'air, 90 vers le sol) ;
// h = déplacement de la main [avant, haut] ; lean = buste ; cr = genoux fléchis ; lu = pas en avant ; f = main libre ; b = bouclier
const POSE_SET = {
  masse: { w: { a: -118, h: [.02, .13], lean: -.17, cr: .04, lu: -.05 }, s: { a: -14, h: [.19, .14], lean: .3, cr: .07, lu: .15, b: [-.03, -.05] }, g: { a: -62, h: [.05, .05], lean: -.05, cr: .07, lu: .03, b: [.07, .05] }, c: { a: -88, h: [.02, .14], lean: -.07, up: .02 } },
  epee: { w: { a: -132, h: [-.05, .08], lean: -.2, cr: .04, lu: -.06 }, s: { a: 8, h: [.09, .02], lean: .32, cr: .08, lu: .17 }, g: { a: -100, h: [.08, .06], lean: -.08, cr: .07, lu: .02 }, c: { a: -88, h: [.02, .12], lean: -.06, up: .02 } },
  hache: { w: { a: -56, h: [-.05, .09], lean: -.24, cr: .04, lu: -.07 }, s: { a: 34, h: [.13, .03], lean: .36, cr: .09, lu: .17 }, g: { a: -34, h: [.03, .07], lean: -.09, cr: .08, lu: .02 }, c: { a: -44, h: [0, .1], lean: -.14, up: .02 } },
  croix: { w: { a: -152, h: [-.05, .06], lean: -.2, cr: .04, lu: -.06 }, s: { a: -104, h: [.07, -.01], lean: .42, cr: .09, lu: .18 }, g: { a: -100, h: [.07, .04], lean: -.08, cr: .07, lu: .02 }, c: { a: -104, h: [.03, .08], lean: -.06, up: .02 } },
  hampe: { w: { a: 26, h: [-.05, .03], lean: -.15, cr: .06, lu: -.08 }, s: { a: 2, h: [.12, .04], lean: .2, cr: .08, lu: .2 }, g: { a: 6, h: [.02, .05], lean: -.09, cr: .08, lu: .02 }, c: { a: -8, h: [0, .08], lean: -.08, up: .02 } },
  lance: { w: { a: -22, h: [-.1, .08], lean: -.13, cr: .06, lu: -.08 }, s: { a: 4, h: [.22, .04], lean: .24, cr: .08, lu: .19 }, g: { a: -66, h: [.03, .02], lean: -.05, cr: .08, lu: .03, b: [.08, .05] }, c: { a: -96, h: [.02, .1], lean: -.05, up: .02 } },
  faux: { rel: 1, w: { a: -28, h: [-.04, .07], lean: -.16, cr: .03, lu: -.05, f: [-.03, .05] }, s: { a: 66, h: [.14, 0], lean: .28, cr: .07, lu: .13, f: [-.05, -.03] }, g: { a: 20, h: [.06, .03], lean: -.09, cr: .06, f: [.03, .05], b: [.06, .05] }, c: { a: 7, h: [.03, .1], lean: -.06, up: .02, f: [.06, .1] } },
  baton: { w: { a: -112, h: [-.03, .08], lean: -.13, cr: .03, lu: -.04, f: [-.02, .04] }, s: { a: -28, h: [.14, .02], lean: .24, cr: .06, lu: .12, f: [.02, .02] }, g: { a: -68, h: [.07, .02], lean: -.09, cr: .06, f: [.02, .03] }, c: { a: -78, h: [.05, .13], lean: -.05, up: .025, f: [.05, .07] } },
  faucille: { rel: 1, w: { a: -48, h: [-.03, .13], lean: -.14, cr: .03, lu: -.05, f: [.04, .04] }, s: { a: 74, h: [.23, .07], lean: .27, cr: .07, lu: .14, f: [-.04, 0] }, g: { a: 24, h: [.06, .05], lean: -.1, cr: .06, f: [.03, .04] }, c: { a: 8, h: [.02, .1], lean: -.05, up: .02, f: [.05, .08] } },
  estoc: { w: { a: 8, h: [-.05, .12], lean: -.13, cr: .06, lu: -.07 }, s: { a: -2, h: [.18, .12], lean: .24, cr: .08, lu: .2 }, g: { a: -52, h: [.1, .09], lean: -.12, cr: .05, lu: -.02 }, c: { a: -72, h: [.05, .14], lean: -.05, up: .02, f: [.05, .08] } },
  chaine: { w: { a: 168, h: [-.09, .07], lean: -.13, cr: .03, lu: -.04 }, s: { a: -8, h: [.1, .06], lean: .24, cr: .06, lu: .13 }, g: { a: 118, h: [-.03, .06], lean: -.11, cr: .06 }, c: { a: 58, h: [.05, .12], lean: -.04, up: .02 } },
  deux: { w: { a: -118, h: [-.05, .14], a2: -128, h2: [-.02, .13], lean: -.18, cr: .04, lu: -.05 }, s: { a: 28, h: [.06, .02], a2: 18, h2: [.17, .05], lean: .33, cr: .08, lu: .16 }, g: { a: -70, h: [.02, .12], a2: -46, h2: [.12, .1], lean: -.08, cr: .08 }, c: { a: -70, h: [.03, .13], a2: -120, h2: [-.03, .13], lean: -.12, up: .02 } },
  dagues: { w: { a: -30, h: [-.05, .1], a2: 170, h2: [-.03, .1], lean: -.1, cr: .09, lu: -.06 }, s: { a: 2, h: [.12, .11], a2: 40, h2: [.04, .06], lean: .3, cr: .1, lu: .2 }, s2: { a: 70, h: [-.02, .04], a2: -4, h2: [.2, .12], lean: .34, cr: .1, lu: .2 }, g: { a: -62, h: [.01, .13], a2: -40, h2: [.13, .11], lean: -.12, cr: .09, lu: -.02 }, c: { a: -60, h: [.04, .13], a2: -120, h2: [-.02, .13], lean: -.05, up: .02 } },
  tir: { w: { lean: -.04, cr: .05, lu: .02, f: [.03, .04] }, s: { lean: -.12, cr: .04, lu: -.06, f: [-.06, .03] }, g: { lean: -.1, cr: .08, lu: -.03, f: [-.02, .05] }, c: { lean: -.05, up: .015, f: [.02, .035] } },
  main: { w: { lean: -.12, cr: .04, lu: -.05, f: [-.07, .06] }, s: { lean: .2, cr: .05, lu: .13, f: [.1, .04] }, g: { lean: -.12, cr: .06, f: [.01, .1] }, c: { lean: -.06, up: .02, f: [.07, .12] } },
  luth: { w: { lean: -.12, cr: .04, lu: -.05, f: [-.03, .05] }, s: { lean: .24, cr: .06, lu: .14, f: [.09, .04] }, g: { lean: -.12, cr: .07, f: [.01, .06] }, c: { lean: -.05, up: .02, f: [.03, .07] } },
  bete: { w: { lean: -.15, cr: .07, lu: -.07, f: [-.05, .05] }, s: { lean: .28, cr: .05, lu: .18, f: [.1, -.02] }, g: { lean: -.1, cr: .08, lu: -.02, f: [.02, .05] }, c: { lean: -.09, up: .03, f: [.03, .09] } },
};
// ailes et flottement : [côtés (2 = les deux, 1 = derrière seulement), vitesse, ampleur, flottement]
const POSE_FLY = { chauve_souris: [2, 6.5, .1, .03], oeil: [0, 0, 0, .02], astre_noir: [0, 0, 0, .025], follet: [0, 0, 0, .02], gargouille: [1, 1.6, .025, 0], gargouille_mere: [1, 1.6, .025, 0], gargouille_or: [1, 1.6, .02, 0], phalene_bleme: [1, 3.4, .045, 0], vautour_calcine: [1, 1.8, .03, 0], aigle_givre: [1, 1.8, .035, 0], charognard: [1, 1.7, .03, 0], seraphin_dechu: [1, 1.5, .03, 0], cherubin_creux: [2, 1.8, .025, 0] };
function poseStyle(nm) { for (const [r, k] of POSE_STYLE) if (r.test(nm)) return k; return "bete"; }
const _na = a => { a = a % 360; return a > 180 ? a - 360 : a <= -180 ? a + 360 : a; };
const _sm = (a, b, v) => { v = (v - a) / (b - a); return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v); };

// ── WebGL ──
function poseGL() {
  if (POSE.ok != null) return POSE.ok; POSE.ok = false;
  try {
    const cv = POSE.cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const g = POSE.g = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: !window.POSE_FORCE }); if (!g) return false;
    cv.addEventListener("webglcontextlost", ev => { ev.preventDefault(); POSE.ok = false; POSE.rigs.clear(); POSE.cells.clear(); POSE.tt = null; });
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const p = POSE.p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, "attribute vec4 v;attribute float h;uniform vec4 m;varying vec2 u;varying float k;void main(){u=v.zw;k=h;gl_Position=vec4(v.xy*m.xy+m.zw,0.,1.);}"));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, "precision mediump float;varying vec2 u;varying float k;uniform sampler2D t;uniform vec4 c;uniform float f;uniform vec2 d;void main(){vec4 q=texture2D(t,u);q.rgb=mix(q.rgb,c.rgb*q.a,c.a);q.rgb=mix(q.rgb,vec3(1.,.965,.91)*q.a,f);q*=(1.-smoothstep(d.x,d.x+.16,k))*d.y;gl_FragColor=q;}"));
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error("link"); g.useProgram(p);
    POSE.u = { m: g.getUniformLocation(p, "m"), c: g.getUniformLocation(p, "c"), f: g.getUniformLocation(p, "f"), d: g.getUniformLocation(p, "d") };
    POSE.vb = g.createBuffer(); POSE.ib = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, POSE.vb);
    const av = g.getAttribLocation(p, "v"), ah = g.getAttribLocation(p, "h"); g.enableVertexAttribArray(av); g.enableVertexAttribArray(ah);
    g.vertexAttribPointer(av, 4, g.FLOAT, false, 20, 0); g.vertexAttribPointer(ah, 1, g.FLOAT, false, 20, 16);
    const I = []; for (let j = 0; j < PNY; j++) for (let i = 0; i < PNX; i++) { const a = j * (PNX + 1) + i, b = a + 1, c = a + PNX + 1, d = c + 1; I.push(a, b, c, b, d, c); }
    POSE.nBody = I.length; const nb = (PNX + 1) * (PNY + 1); for (let q = 0; q < 2; q++) { const a = nb + q * 4; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, POSE.ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), g.STATIC_DRAW);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.clearColor(0, 0, 0, 0);
    POSE.vx = (nb + 8) * 5; POSE.maxT = g.getParameter(g.MAX_TEXTURE_SIZE); POSE.a2 = document.createElement("canvas");
    POSE.ok = true;
  } catch (e) { POSE.ok = false; }
  return POSE.ok;
}

// ── Découpe : corps sans l'arme (l'endroit caché est repeint à partir de ses bords) et arme seule ──
function poseRig(sp) {
  const R = sp && sp.rig; if (!R || !R.im) return null;
  const D = RIG[R.nm.replace(/^hero_/, "")], at = D && D.w ? artImg("rig_atlas") : 1; if (!at) return null; // masques pas encore arrivés
  const H = Math.min(1100, Math.round(R.ih)), W = Math.round(H * R.iw / R.ih), key = R.nm + "|" + (R.key || "") + "|" + Math.round(H / 24);
  let r = POSE.rigs.get(key); if (r) { r.use = POSE.n; return r; }
  if (POSE.built === POSE.n) return null; POSE.built = POSE.n; // une découpe par image affichée : pas d'à-coup au début du combat
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high";
  x.save(); if (R.flip) { x.translate(W, 0); x.scale(-1, 1); } x.drawImage(R.im, 0, 0, W, H); x.restore();
  if (R.hue) { const k = document.createElement("canvas"); k.width = W; k.height = H; k.getContext("2d").drawImage(c, 0, 0); x.globalCompositeOperation = "color"; x.fillStyle = R.hue; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "destination-in"; x.drawImage(k, 0, 0); x.globalCompositeOperation = "source-over"; }
  const cuts = [], ws = [];
  try { if (D && D.w) for (const w of D.w) {
    const x0 = Math.floor(w.o[0] * H), y0 = Math.floor(w.o[1] * H), bw = Math.min(W - x0, Math.ceil(w.s[0] * H) + 1), bh = Math.min(H - y0, Math.ceil(w.s[1] * H) + 1); if (bw < 4 || bh < 4) continue;
    const k = document.createElement("canvas"); k.width = bw; k.height = bh; const kx = k.getContext("2d", { willReadFrequently: true }); kx.imageSmoothingQuality = "high"; kx.drawImage(at, ...w.a, w.o[0] * H - x0, w.o[1] * H - y0, w.s[0] * H, w.s[1] * H);
    cuts.push([w, x0, y0, bw, bh, kx.getImageData(0, 0, bw, bh)]);
  }
  for (const [w, x0, y0, bw, bh, M] of cuts) {
    const pad = Math.round(H * .11), X0 = Math.max(0, x0 - pad), Y0 = Math.max(0, y0 - pad), X1 = Math.min(W, x0 + bw + pad), Y1 = Math.min(H, y0 + bh + pad), S = x.getImageData(X0, Y0, X1 - X0, Y1 - Y0), s = S.data, sw = X1 - X0, shh = Y1 - Y0;
    const m = new Uint8Array(sw * shh); for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) m[(j + y0 - Y0) * sw + i + x0 - X0] = M.data[(j * bw + i) * 4 + 3];
    // les bords translucides qui touchent l'arme lui appartiennent (sinon il reste un filet à l'ancien emplacement)
    for (let r = 0; r < Math.max(2, Math.round(H / 180)); r++) { const p = m.slice(); for (let j = 1; j < shh - 1; j++) for (let i = 1; i < sw - 1; i++) { const e = j * sw + i, A = s[e * 4 + 3]; if (p[e] > 200 || !A || A > 225) continue; if (Math.max(p[e - 1], p[e + 1], p[e - sw], p[e + sw]) > 150) m[e] = 255; } }
    const k = document.createElement("canvas"); k.width = bw; k.height = bh; const kx = k.getContext("2d"), O = kx.createImageData(bw, bh), o = O.data, src = s.slice();
    for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const q = (j * bw + i) * 4, z = (j + y0 - Y0) * sw + i + x0 - X0, e = z * 4; o[q] = src[e]; o[q + 1] = src[e + 1]; o[q + 2] = src[e + 2]; o[q + 3] = src[e + 3] * m[z] / 255; }
    kx.putImageData(O, 0, 0);
    // de chaque côté de l'arme, en travers de son axe : on prolonge ce qu'il y a derrière
    const chain = /^hero_medecin_peste_(t|apo)/.test(R.nm), dx = w.t[0] - w.g[0], dy = w.t[1] - w.g[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, far = Math.round(H * .11), free = 14, run = Math.max(3, Math.round(H / 80)), ux = dx / dl, uy = dy / dl;
    const look = (i, j, g) => { let a = 0; for (let q = 1; q < far; q++) { const u = Math.round(i + nx * q * g), v = Math.round(j + ny * q * g); if (u < 0 || v < 0 || u >= sw || v >= shh) return [q, -1]; if (m[v * sw + u] < free) { if (++a > run) return [q, v * sw + u]; } else a = 0; } return [far, -1]; };
    for (let j = 0; j < shh; j++) for (let i = 0; i < sw; i++) {
      const e = j * sw + i, mv = m[e]; if (mv < 6) continue;
      const [d1, p1] = look(i, j, 1), [d2, p2] = look(i, j, -1); let r = 0, g = 0, b = 0, al = 0, wt = 0;
      for (const [d, p] of [[d1, p1], [d2, p2]]) { if (p < 0) { wt += 1 / (d * d); continue; }
        for (const z of [-5, -2, 0, 2, 5]) { const q = p + Math.round(uy * z) * sw + Math.round(ux * z); if (q < 0 || q >= m.length || m[q] >= free) continue; const k1 = 1 / (d * d), A = src[q * 4 + 3] / 255; r += src[q * 4] * A * k1; g += src[q * 4 + 1] * A * k1; b += src[q * 4 + 2] * A * k1; al += A * k1; wt += k1; } } // moyenne le long de l'arme : pas de rayures
      const o1 = p1 >= 0 && src[p1 * 4 + 3] > 128, o2 = p2 >= 0 && src[p2 * 4 + 3] > 128, sd = d1 + d2; // bord de la silhouette caché par l'arme : le corps ne dépasse que d'un quart
      const A2 = (o1 && o2 ? 1 : !o1 && !o2 || chain ? 0 : 1 - _sm(.2, .32, (o1 ? d1 : d2) / sd)) * 255, t = Math.min(1, mv / 200), z = e * 4; if (al > 0) { r /= al; g /= al; b /= al; }
      const oa = src[z + 3], na = oa * (1 - t) + A2 * t; if (na > 0) for (const [q, v] of [[0, r], [1, g], [2, b]]) s[z + q] = (src[z + q] * oa * (1 - t) + v * A2 * t) / na; s[z + 3] = na;
    }
    x.putImageData(S, X0, Y0); ws.push({ w, k, x0, y0, bw, bh });
  } } catch (e) { ws.length = 0; }
  // une seule texture : le corps à gauche, les armes à droite
  let tw = W + 2; for (const e of ws) { e.tx = tw; tw += e.bw + 2; }
  const T = document.createElement("canvas"); T.width = tw; T.height = H; const tx = T.getContext("2d"); tx.drawImage(c, 0, 0); for (const e of ws) tx.drawImage(e.k, e.tx, 0);
  const g = POSE.g, tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, T);
  const as = W / H, cx = R.cx * as, top = 1 - Math.min(.45, ART_META[R.nm] || 0), P = p => p ? [p[0] - cx, 1 - p[1]] : null; // repère du personnage
  r = { tex, W, H, tw, as, cx, top, style: poseStyle(R.nm), hand: D && D.h ? D.h.map(P) : null, shield: P(D && D.sh), free: P(D && D.f), use: POSE.n,
    ws: ws.map(e => ({ g: P(e.w.g), t: P(e.w.t), r: Math.atan2(e.w.t[1] - e.w.g[1], e.w.t[0] - e.w.g[0]) * 57.29578, box: [e.x0 / H - cx, 1 - e.y0 / H, (e.x0 + e.bw) / H - cx, 1 - (e.y0 + e.bh) / H], uv: [e.tx / tw, 0, (e.tx + e.bw) / tw, e.bh / H] })) };
  r.fly = POSE_FLY[R.nm.replace(/^mon_/, "")] || null;
  if (r.style === "bete") r.free = [as * .28, top * .56];
  POSE.rigs.set(key, r);
  if (POSE.rigs.size > 16) { let old = null; for (const [k, v] of POSE.rigs) if (!old || v.use < old[1].use) old = [k, v]; if (old && old[1] !== r) { g.deleteTexture(old[1].tex); POSE.rigs.delete(old[0]); } }
  return r;
}

// ── Pose voulue à cet instant ──
function poseTarget(u, v, rig, pose, t) {
  const S = POSE_SET[rig.style], o = { a: 0, hx: 0, hy: 0, a2: 0, hx2: 0, hy2: 0, lean: 0, cr: 0, lu: 0, tw: 0, fx: 0, fy: 0, sx: 0, sy: 0, up: 0, rate: 9 };
  const amp = S0 => { const r = rig.ws[0], r2 = rig.ws[1], big = (u.sz || 1) > 1 ? .8 : 1;
    if (r && S0.a != null) o.a = S0.a - (S.rel ? 0 : r.r); if (S0.h) { o.hx = S0.h[0]; o.hy = S0.h[1]; } if (r2) { o.a2 = (S0.a2 != null ? S0.a2 : r2.r) - r2.r; if (S0.h2) { o.hx2 = S0.h2[0]; o.hy2 = S0.h2[1]; } }
    o.lean = (S0.lean || 0) * big; o.cr = S0.cr || 0; o.lu = (S0.lu || 0) * big; o.up = S0.up || 0; if (S0.f) { o.fx = S0.f[0]; o.fy = S0.f[1]; } if (S0.b) { o.sx = S0.b[0]; o.sy = S0.b[1]; } };
  const pt = Math.max(0, v.pt || 0), dur = v.ptMax || .5, s = 1 - pt / dur;
  if (pose === "windup") { amp(S.w); o.rate = 15; }
  else if (pose === "strike") {
    if (S.s2 && s > .42 && s < .85) { amp(S.s2); o.rate = 30; } else if (s < .72) { amp(S.s); o.rate = 30; } else o.rate = 8; }
  else if (pose === "cast" || pose === "buff") { if (s < .78) { amp(S.c); o.rate = 13; } else o.rate = 7; }
  else if (pose === "guard" || pose === "brace") { amp(S.g); o.rate = 20; }
  else if (pose === "dodge") { o.lean = -.36; o.cr = .07; o.lu = -.12; o.fx = -.02; o.fy = .05; o.rate = 24; }
  else if (pose === "hurt") { amp(S.g); const k = Math.abs(v.kick || 0) > 20 ? 1.5 : 1; o.a *= .55; o.a2 *= .55; o.hx *= .4; o.hx2 *= .4; o.lean = -.24 * k; o.cr = .06 * k; o.lu = -.05; o.sy *= .4; o.rate = 30; }
  else if (pose === "agony") { o.lean = .24; o.cr = .13; o.rate = 7; if (rig.ws[0]) o.a = clamp(-rig.ws[0].r * .1, -12, 12); }
  else if (u.side === "h" && !u.agony) { const k = CB.actor === u ? .32 : .13; amp(S.g); for (const q of POSE_KEYS) o[q] *= k; o.lean += .02; o.rate = 6; } // en garde ; plus marqué quand c'est à lui de jouer
  if (rig.hand) o.a = clamp(o.a, -78, 78);
  if (S0Calm()) for (const k of POSE_KEYS) if (k !== "rate") o[k] *= .55;
  return o;
}
function S0Calm() { return !!(S.opts && S.opts.calm); }

// poids d'entraînement d'un point par un bras (de l'épaule à la main) ou un bouclier
function poseW(d, p) {
  let q = 1, ex = p[0] - d.g[0], ey = p[1] - d.g[1];
  if (d.s) { const ax = d.g[0] - d.s[0], ay = d.g[1] - d.s[1], l2 = ax * ax + ay * ay || 1; q = clamp(((p[0] - d.s[0]) * ax + (p[1] - d.s[1]) * ay) / l2, 0, 1); ex = p[0] - d.s[0] - ax * q; ey = p[1] - d.s[1] - ay * q; q = q * q * (3 - 2 * q); }
  return q * (1 - _sm(d.r0, d.r1, Math.hypot(ex, ey)));
}
// ── Déformation du corps : point au repos → point dans la pose ──
function poseWarp(rig, P, X, Y, t, ph, out) {
  let x = X, y = Y; const T = rig.top;
  // bras, main libre et bouclier entraînent la matière autour d'eux
  for (const d of P.drag) { const w = d.on ? poseW(d, [X, Y]) : 0; if (w > 0) { x += d.d[0] * w; y += d.d[1] * w; } }
  const H = T * .46, N = T * .8;
  if (rig.fly) { const [n, sp, A, b] = rig.fly, w = n === 2 ? _sm(.1, .5, Math.abs(X)) : n ? _sm(.02, .4, -X) * _sm(.3, .5, Y) : 0; if (w) y += A * (1 + P.wind) * w * Math.sin(t * sp + ph - Math.abs(X) * 1.5); if (b) y += b * Math.sin(t * (sp || 1.7) + ph + 1.4); }
  // respiration, tissus
  y += P.br * _sm(.3, .8, Y) * Y; x += .006 * P.rip * Math.sin(t * 1.9 + Y * 5.5 + ph) * Math.sin(clamp((Y - .06) / .78, 0, 1) * Math.PI) * (1 + 2.5 * P.wind * _sm(.02, .3, -X));
  // jambes : genoux fléchis, hanches vers l'avant, un pied qui avance
  const lo = clamp(y / H, 0, 1), hw = rig.as * .32;
  x += P.lu * (.62 * _sm(0, 1, lo) + (1 - lo) * (P.lu > 0 ? .95 * _sm(-.02, hw, X) - .1 * _sm(-.02, hw, -X) : .8 * _sm(-.02, hw, -X)));
  y = y < H ? y * (1 - P.cr) : y - H * P.cr; y += P.up * T * _sm(0, .5, lo);
  // buste : pivote autour des hanches, la cape suit avec retard
  const s = _sm(-.12, 1, (y - H) / (N - H)) * (1 - .45 * _sm(.1, .4, -X) * (1 - _sm(.62, .8, Y / T)));
  if (P.lean && s > 0) { const a = -P.lean * s, hx = P.lu * .62, ca = Math.cos(a), sa = Math.sin(a), dx = x - hx, dy = y - H * (1 - P.cr); if (dy > 0) { x = hx + dx * ca - dy * sa; y = H * (1 - P.cr) + dx * sa + dy * ca; } }
  out[0] = x; out[1] = y; return out;
}

// ── Une passe par image affichée : tous les combattants dans une même planche ──
const _o2 = [0, 0];
function posePass(units, t, dt) {
  POSE.cells.clear(); if (S.opts && S.opts.noPose) return; if (!poseGL()) return;
  POSE.n++; const g = POSE.g, L = [], t0 = performance.now(), q0 = POSE.q || 1; dt = Math.min(.05, dt || .016) * (CB.speed || 1);
  const C = CB.petCache, pet = CB.B && CB.B.pet && C && C.cv && C.cv.rig ? { uid: "PET", side: "pet" } : null; // le compagnon bondit et se ramasse comme les autres
  if (pet) { const a = CB.petAct, V = CB.petV = CB.petV || { tx: 0, a: 1, pose: "idle", pt: 0, flash: 0, kick: 0 }, q = a ? a.t < .12 ? "windup" : a.t < .6 ? "strike" : "idle" : "idle"; if (q !== V.pose) { V.pose = q; V.pt = q === "windup" ? .12 : .5; } else if (V.pt > 0) V.pt -= dt; }
  for (const u of pet ? [...units, pet] : units) {
    const v = u === pet ? CB.petV : CB.vis[u.uid]; if (!v || v.tx == null || u.fallen && !v.dying) continue;
    const sp = u === pet ? C.cv : unitSprite(u, "idle"), rig = poseRig(sp); if (!rig) continue;
    let pose = v.pose || "idle"; if (u.side === "h" && u.agony && pose === "idle") pose = "agony";
    if (v.pose !== v._lp) { v._lp = v.pose; v.ptMax = v.pt; }
    const o = poseTarget(u, v, rig, pose, t), P = v.rp && v.rp.rig === rig.style ? v.rp : (v.rp = Object.assign({ rig: rig.style, tr: [] }, ...POSE_KEYS.map(k => ({ [k]: 0 }))));
    const k = 1 - Math.exp(-dt * o.rate); for (const q of POSE_KEYS) P[q] += (o[q] - P[q]) * k;
    const e = { u, v, sp, rig, P, ih: sp.rig.ih * q0, ph: u.uid.length * 1.7 + (u.uid.charCodeAt(u.uid.length - 1) || 0) * .37, pose };
    poseGeom(e, t); poseTrail(e); L.push(e);
  }
  if (!L.length) return;
  // rangement : chaque combattant n'occupe que la place de sa pose du moment
  L.sort((a, b) => b.ch - a.ch); const lim = Math.min(POSE.maxT, 2048); let x = 0, y = 0, rh = 0, W = 0, area = 0;
  for (const e of L) { if (x + e.cw > lim) { x = 0; y += rh; rh = 0; } e.x = x; e.y = y; x += e.cw; rh = Math.max(rh, e.ch); W = Math.max(W, x); area += e.cw * e.ch; }
  const Ht = y + rh; if (Ht > lim || W > lim) { POSE.q = q0 * .85; return; } if (area > 3.4e6) POSE.q = q0 * .93; // budget de pixels : reste fluide sur téléphone
  if (POSE.cv.width < W || POSE.cv.height < Ht) { POSE.cv.width = Math.max(POSE.cv.width, W); POSE.cv.height = Math.max(POSE.cv.height, Ht); }
  const CW = POSE.cv.width, CH = POSE.cv.height; g.viewport(0, 0, CW, CH); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.SCISSOR_TEST);
  for (const e of L) poseDraw(g, e, CW, CH);
  g.disable(g.SCISSOR_TEST);
  const A = POSE.a2; if (A.width !== CW || A.height !== CH) { A.width = CW; A.height = CH; } const ax = A.getContext("2d"); ax.clearRect(0, 0, W, Ht); ax.drawImage(POSE.cv, 0, 0, W, Ht, 0, 0, W, Ht);
  for (const e of L) POSE.cells.set(e.u.uid, e);
  // appareil trop lent pour ce rendu : retour à l'ancienne animation
  if (!window.POSE_FORCE) { POSE.slow += ((performance.now() - t0) - POSE.slow) * .05; if (POSE.n > 90 && POSE.slow > 14) { if ((POSE.q || 1) > .6) { POSE.q = (POSE.q || 1) * .8; POSE.slow = 7; } else { POSE.ok = false; POSE.cells.clear(); } } }
}
function poseGeom(e, t) {
  const { u, rig, P, ih } = e, V = e.V = new Float32Array(POSE.vx), agony = e.pose === "agony", big = (u.sz || 1) > 1, T = rig.top;
  P.br = Math.sin(t * (big ? 1.5 : 2.1) + e.ph) * (big ? .018 : .014) * (agony ? 1.8 : 1); P.rip = agony ? .5 : 1; P.wind = Math.min(1.5, Math.abs(P.lu) * 5 + Math.abs(P.lean) * 2);
  const idle = Math.sin(t * 1.05 + e.ph * 1.3) * .012, L0 = P.lean; P.lean += idle;
  // ce qui entraîne le corps : la ou les mains qui tiennent l'arme, la main libre, le bouclier
  const dr = P.drag = [], reach = (gr, hx, hy) => { const n = Math.hypot(hx, hy); return { on: n > .002, g: gr, s: [clamp(gr[0], -.09, .09) * .8, T * .77], d: [hx, hy], r0: .035, r1: Math.max(.085, n * 1.7) }; };
  const w0 = rig.ws[0], w1 = rig.ws[1], rot = (a, c, p) => { const s = Math.sin(-a / 57.29578), k = Math.cos(-a / 57.29578), dx = p[0] - c[0], dy = p[1] - c[1]; return [dx * k - dy * s, dx * s + dy * k]; };
  const mid = rig.hand ? [(rig.hand[0][0] + rig.hand[1][0]) / 2, (rig.hand[0][1] + rig.hand[1][1]) / 2] : null;
  if (w0) { if (mid) { const w = rig.hand.map(h => { const q = rot(P.a, mid, h); return [P.hx + mid[0] + q[0] - h[0], P.hy + mid[1] + q[1] - h[1]]; }), A = rig.hand.map((h, i) => reach(h, w[i][0], w[i][1]));
      // chaque bras entraîne un peu l'autre main : on corrige pour que les deux tombent juste
      const k01 = poseW(A[0], rig.hand[1]), k10 = poseW(A[1], rig.hand[0]), det = 1 - k01 * k10; if (det > .12) for (const c of [0, 1]) { const a = w[0][c], b = w[1][c]; A[0].d[c] = (a - k10 * b) / det; A[1].d[c] = (b - k01 * a) / det; } else { A[1].on = false; }
      dr.push(...A); } else dr.push(reach(w0.g, P.hx, P.hy)); }
  if (w1) dr.push(reach(w1.g, P.hx2, P.hy2));
  if (rig.free && (P.fx || P.fy)) { const d = reach(rig.free, P.fx, P.fy); if (rig.style === "bete") { d.s = null; d.r0 = .04; d.r1 = .3; } dr.push(d); }
  if (rig.shield && (P.sx || P.sy)) dr.push({ on: true, g: rig.shield, s: null, d: [P.sx, P.sy], r0: .13, r1: .34 });
  let n = 0; const B = e.B = [1e9, 1e9, -1e9, -1e9], put = (x, y, a, b, h) => { x *= ih; y *= -ih; if (x < B[0]) B[0] = x; if (x > B[2]) B[2] = x; if (y < B[1]) B[1] = y; if (y > B[3]) B[3] = y; V[n++] = x; V[n++] = y; V[n++] = a; V[n++] = b; V[n++] = h; }; // en pixels, pieds à l'origine
  const bw = rig.W / rig.tw;
  for (let j = 0; j <= PNY; j++) for (let i = 0; i <= PNX; i++) { const fx = i / PNX, fy = j / PNY, rx = fx * rig.as - rig.cx, ry = 1 - fy; poseWarp(rig, P, rx, ry, t, e.ph, _o2); put(_o2[0], _o2[1], fx * bw, fy, ry); }
  // armes : pivot autour de la main, qui a suivi le corps
  let ni = POSE.nBody; e.tips = [];
  const arm = (w, a) => { const c = mid && w === w0 ? mid : w.g; let mx, my, A;
    if (c === mid) { const [h1, h2] = rig.hand; poseWarp(rig, P, h1[0], h1[1], t, e.ph, _o2); const ax = _o2[0], ay = _o2[1]; poseWarp(rig, P, h2[0], h2[1], t, e.ph, _o2); mx = (ax + _o2[0]) / 2; my = (ay + _o2[1]) / 2; A = -(Math.atan2(_o2[1] - ay, _o2[0] - ax) - Math.atan2(h2[1] - h1[1], h2[0] - h1[0])) * 57.29578; }
    else { poseWarp(rig, P, c[0], c[1], t, e.ph, _o2); mx = _o2[0]; my = _o2[1]; const lean = P.lean * 57.29578 * .55; A = a + Math.sin(t * 1.4 + e.ph) * 1.2 + (Math.abs(a) < 8 ? lean : lean * .3); }
    for (const [bx, by, a0, b0] of [[0, 1, 0, 1], [2, 1, 2, 1], [0, 3, 0, 3], [2, 3, 2, 3]]) { const q = rot(A, c, [w.box[bx], w.box[by]]); put(mx + q[0], my + q[1], w.uv[a0], w.uv[b0], w.box[by]); }
    const tp = rot(A, c, w.t); e.tips.push([mx, my, Math.atan2(-tp[1], tp[0]), Math.hypot(tp[0], tp[1])]); ni += 6; }; // main, angle et longueur (repère de l'écran) : traînée de l'arme
  if (w0) arm(w0, P.a); if (w1) arm(w1, P.a2); P.lean = L0;
  e.n = n; e.ni = ni;
}
function poseDraw(g, e, CW, CH) {
  const { v, rig } = e; g.scissor(e.x, CH - e.y - e.ch, e.cw, e.ch); g.uniform4f(POSE.u.m, 2 / CW, -2 / CH, (e.x + e.ox) / CW * 2 - 1, 1 - (e.y + e.oy) / CH * 2);
  g.bindTexture(g.TEXTURE_2D, rig.tex); g.bufferData(g.ARRAY_BUFFER, e.V.subarray(0, e.n), g.DYNAMIC_DRAW);
  const die = v.dying ? clamp(1 - v.a, 0, 1) : 0;
  if (e.pose === "agony") g.uniform4f(POSE.u.c, .275, .03, .03, .38); else g.uniform4f(POSE.u.c, .64, .08, .08, e.pose === "hurt" ? .16 : 0);
  g.uniform1f(POSE.u.f, Math.min(1, v.flash || 0) * .85); g.uniform2f(POSE.u.d, die > 0 ? 1.05 - die * 1.25 - .08 : 9, die > .55 ? 1 - (die - .55) / .45 : 1);
  g.drawElements(g.TRIANGLES, e.ni, g.UNSIGNED_SHORT, 0);
  for (const r of e.rib) { g.bindTexture(g.TEXTURE_2D, poseTrailTex(g)); g.bufferData(g.ARRAY_BUFFER, r.V, g.DYNAMIC_DRAW); g.uniform4f(POSE.u.c, r.c[0], r.c[1], r.c[2], .4); g.uniform1f(POSE.u.f, 0); g.uniform2f(POSE.u.d, 9, r.a); g.drawArrays(g.TRIANGLE_STRIP, 0, r.V.length / 5); }
}

// ── Traînée de l'arme : un ruban de lumière qui suit la pointe, dessiné dans la même passe ──
function poseTrail(e) {
  const { u, v, P, ih, B } = e, T = P.tr; e.rib = []; T.push(v.pose === "strike" && !v.dying && e.tips.length ? e.tips.map(q => q.slice()) : null); if (T.length > 8) T.shift();
  if (!S0Calm()) for (let q = 0; q < e.tips.length; q++) {
    const L = []; let i0 = T.length - 1; while (i0 >= 0 && T[i0] && T[i0][q]) i0--;
    for (let i = i0 + 1; i < T.length; i++) { const b = T[i][q]; if (i === i0 + 1) { L.push(b); continue; } const a = T[i - 1][q], da = Math.atan2(Math.sin(b[2] - a[2]), Math.cos(b[2] - a[2])), n = Math.max(1, Math.min(14, Math.ceil(Math.abs(da) / .09))); for (let k = 1; k <= n; k++) { const f = k / n; L.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + da * f, a[3]]); } }
    if (L.length < 3) continue; let sweep = 0; for (let i = 1; i < L.length; i++) sweep += Math.abs(L[i][2] - L[i - 1][2]); if (sweep < .12) continue;
    const V = new Float32Array(L.length * 10); let n = 0;
    L.forEach((p, i) => { const cs = Math.cos(p[2]), sn = Math.sin(p[2]), f = i / (L.length - 1); for (const [r, w] of [[.4, 0], [1.03, 1]]) { const x = (p[0] + cs * p[3] * r) * ih, y = (-p[1] + sn * p[3] * r) * ih; if (x < B[0]) B[0] = x; if (x > B[2]) B[2] = x; if (y < B[1]) B[1] = y; if (y > B[3]) B[3] = y; V[n++] = x; V[n++] = y; V[n++] = f; V[n++] = w; V[n++] = 0; } });
    e.rib.push({ V, c: hexRgb(skillColor(u, "")).map(k => k / 255), a: Math.min(1, sweep * 1.6) });
  }
  e.ox = Math.ceil(-B[0]) + 2; e.oy = Math.ceil(-B[1]) + 2; e.cw = e.ox + Math.ceil(B[2]) + 2; e.ch = e.oy + Math.ceil(B[3]) + 2; // case au plus juste
}
function poseTrailTex(g) {
  if (POSE.tt) return POSE.tt; const c = document.createElement("canvas"); c.width = 64; c.height = 32; const x = c.getContext("2d"), D = x.createImageData(64, 32);
  for (let y = 0; y < 32; y++) for (let i = 0; i < 64; i++) { const w = (y + .5) / 32, f = (i + .5) / 64, z = (y * 64 + i) * 4; D.data[z] = 255; D.data[z + 1] = 250; D.data[z + 2] = 238; D.data[z + 3] = 255 * Math.pow(f, 1.7) * (.42 * _sm(0, .8, w) + .5 * _sm(.7, .9, w)) * (1 - _sm(.93, 1, w)); }
  x.putImageData(D, 0, 0); POSE.tt = g.createTexture(); g.bindTexture(g.TEXTURE_2D, POSE.tt); for (const [k, m] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, m); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); return POSE.tt;
}
// ── Dessin dans la scène ──
function poseBlit(x, uid) { const e = POSE.ok && POSE.cells.get(uid); if (!e) return false; const k = e.sp.rig.ih / e.ih; x.drawImage(POSE.a2, e.x, e.y, e.cw, e.ch, -e.ox * k, -e.oy * k, e.cw * k, e.ch * k); return true; }
{ const f0 = drawUnitBody; drawUnitBody = function (x, u, v, sp, pose, t) {
    const e = POSE.cells.get(u.uid); if (!e || !POSE.ok) return f0.apply(this, arguments);
    const die = v.dying ? clamp(1 - v.a, 0, 1) : 0; if (die > 0) ashFx(u, v, die);
    x.globalAlpha = v.dying ? 1 : v.a; poseBlit(x, u.uid);
  }; }
