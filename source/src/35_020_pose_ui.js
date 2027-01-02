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
const ANX = 5, ANY = 14; // maillage d'un bras
const POSE_KEYS = ["a", "hx", "hy", "a2", "hx2", "hy2", "lean", "cr", "lu", "tw", "fx", "fy", "sx", "sy", "up", "q1", "q2", "wk"];

// ── Façon de se battre selon l'arme ──
const POSE_STYLE = [[/^hero_berserker_ecorcheur/, "deux"], [/^hero_berserker/, "hache"], [/^hero_chasseur/, "estoc"], [/^hero_exorciste_penitent/, "croix"], [/^hero_exorciste/, "baton"],
  [/^hero_gardien_runes_forge/, "hache"], [/^hero_gardien/, "masse"], [/^hero_hallebardier_garde/, "lance"], [/^hero_hallebardier/, "hampe"], [/^hero_medecin_peste_chirurgien/, "masse"], [/^hero_medecin/, "chaine"],
  [/^hero_necromancien_liche/, "fauxl"], [/^hero_necromancien/, "faux"], [/^hero_ombre/, "dagues"], [/^hero_pretresse/, "baton"], [/^hero_pyromancien_archimage/, "torche"], [/^hero_revenant_spectre/, "masse"], [/^hero_revenant/, "epee"],
  [/^hero_sorciere/, "faucille"], [/^hero_templier_inquisiteur/, "epee"], [/^hero_templier/, "masse"], [/^hero_arbaletriere/, "tir"], [/^hero_pyromancien/, "main"], [/^hero_menestrel/, "luth"]];
// w = armer, s = frapper, g = se défendre, c = incanter. a = angle de l'arme (0 devant, -90 en l'air, 90 vers le sol) ;
// h = déplacement de la main [avant, haut] ; lean = buste ; cr = genoux fléchis ; lu = pas en avant ; f = main libre ; b = bouclier
const POSE_SET = {
  masse: { w: { a: -122, k: [-.5, .5], q: -1, lean: -.18, cr: .04, lu: -.06 }, s: { a: 4, k: [.94, -.3], lean: .27, cr: .07, lu: .16, b: [-.02, -.05] }, g: { a: -72, k: [.42, -.3], lean: -.05, cr: .07, lu: .03, b: [.07, .05] }, c: { a: -88, k: [.1, .95], lean: -.07, up: .02 } },
  epee: { w: { a: -122, h: [-.055, .025], lean: -.24, cr: .04, lu: -.06 }, s: { a: 8, h: [.09, .02], lean: .32, cr: .08, lu: .17 }, g: { a: -100, h: [.08, .06], lean: -.08, cr: .07, lu: .02 }, c: { a: -88, h: [.02, .12], lean: -.06, up: .02 } },
  hache: { w: { a: -40, h: [-.06, .055], lean: -.26, cr: .04, lu: -.07 }, s: { a: 34, h: [.13, .03], lean: .36, cr: .09, lu: .17 }, g: { a: -34, h: [.03, .07], lean: -.09, cr: .08, lu: .02 }, c: { a: -44, h: [0, .1], lean: -.14, up: .02 } },
  croix: { w: { a: -152, h: [-.05, .06], lean: -.2, cr: .04, lu: -.06 }, s: { a: -104, h: [.07, -.01], lean: .42, cr: .09, lu: .18 }, g: { a: -100, h: [.07, .04], lean: -.08, cr: .07, lu: .02 }, c: { a: -104, h: [.03, .08], lean: -.06, up: .02 } },
  hampe: { w: { a: 26, h: [-.05, .03], lean: -.15, cr: .06, lu: -.08 }, s: { a: 8, h: [.085, .015], lean: .24, cr: .08, lu: .21 }, g: { a: 6, h: [.02, .05], lean: -.09, cr: .08, lu: .02 }, c: { a: -8, h: [0, .08], lean: -.08, up: .02 } },
  lance: { w: { a: -22, h: [-.05, .05], lean: -.13, cr: .06, lu: -.08 }, s: { a: 4, h: [.1, .03], lean: .24, cr: .08, lu: .21 }, g: { a: -66, h: [.03, .02], lean: -.05, cr: .08, lu: .03, b: [.08, .05] }, c: { a: -96, h: [.02, .1], lean: -.05, up: .02 } },
  faux: { rel: 1, w: { a: -28, h: [-.04, .07], lean: -.16, cr: .03, lu: -.05, f: [-.03, .05] }, s: { a: 66, h: [.14, 0], lean: .28, cr: .07, lu: .13, f: [-.05, -.03] }, g: { a: 20, h: [.06, .03], lean: -.09, cr: .06, f: [.03, .05], b: [.06, .05] }, c: { a: 7, h: [.03, .1], lean: -.06, up: .02, f: [.06, .1] } },
  fauxl: { rel: 1, w: { a: -24, h: [-.03, .03], lean: -.18, cr: .04, lu: -.05 }, s: { a: 56, h: [.07, 0], lean: .3, cr: .07, lu: .16 }, g: { a: 14, h: [.03, .02], lean: -.09, cr: .06 }, c: { a: 5, h: [.01, .05], lean: -.08, up: .025 } },
  baton: { w: { a: -112, h: [-.03, .08], lean: -.13, cr: .03, lu: -.04, f: [-.02, .04] }, s: { a: -28, h: [.1, .02], lean: .26, cr: .06, lu: .12, f: [.02, .02] }, g: { a: -68, h: [.07, .02], lean: -.09, cr: .06, f: [.02, .03] }, c: { a: -78, h: [.05, .13], lean: -.05, up: .025, f: [.05, .07] } },
  torche: { w: { a: -116, h: [-.04, .07], lean: -.15, cr: .03, lu: -.05 }, s: { a: -34, h: [.03, -.01], lean: .3, cr: .07, lu: .17 }, g: { a: -76, h: [.02, .03], lean: -.1, cr: .06 }, c: { a: -84, h: [.02, .11], lean: -.05, up: .025 } },
  faucille: { rel: 1, w: { a: -20, k: [-.6, .12], q: -1, lean: -.15, cr: .03, lu: -.05, f: [.03, .03] }, s: { a: 98, k: [.95, -.28], lean: .26, cr: .07, lu: .15, f: [-.02, 0] }, g: { a: 42, k: [.5, -.12], lean: -.1, cr: .06, f: [.03, .04] }, c: { a: 12, k: [.15, .9], lean: -.05, up: .02, f: [.05, .08] } },
  estoc: { w: { a: 0, k: [.06, -.44], lean: -.15, cr: .07, lu: -.08 }, s: { a: -2, k: [1, -.12], lean: .2, cr: .09, lu: .2 }, g: { a: -58, k: [.5, -.2], lean: -.1, cr: .05, lu: -.02 }, c: { a: -80, k: [.3, .85], lean: -.05, up: .02, f: [.03, .05] } },
  chaine: { w: { a: 168, h: [-.09, .07], lean: -.13, cr: .03, lu: -.04 }, s: { a: -8, h: [.1, .06], lean: .24, cr: .06, lu: .13 }, g: { a: 118, h: [-.03, .06], lean: -.11, cr: .06 }, c: { a: 58, h: [.05, .12], lean: -.04, up: .02 } },
  deux: { w: { a: -112, k: [.2, .84], a2: -128, k2: [-.5, .5], q2: -1, lean: -.2, cr: .04, lu: -.06 }, s: { a: 34, k: [.85, -.42], a2: 10, k2: [.93, -.3], lean: .33, cr: .08, lu: .17 }, g: { a: -66, k: [.55, -.05], a2: -50, k2: [.55, -.3], lean: -.07, cr: .08 }, c: { a: -58, k: [.62, .62], a2: -122, k2: [-.62, .55], q2: -1, lean: -.12, up: .02 } },
  dagues: { w: { a: -48, k: [.55, .1], a2: -128, k2: [-.52, .46], q2: -1, lean: -.14, cr: .1, lu: -.07 }, s: { a: 112, k: [-.05, -.78], a2: 8, k2: [.95, -.3], lean: .26, cr: .1, lu: .2 }, s2: { a: -4, k: [.98, -.08], a2: 138, k2: [-.3, -.75], lean: .3, cr: .11, lu: .22 }, g: { a: -64, k: [.5, -.1], a2: -40, k2: [.62, -.34], lean: -.1, cr: .09, lu: -.02 }, c: { a: -58, k: [.55, .55], a2: -124, k2: [-.55, .5], q2: -1, lean: -.05, up: .02 } },
  tir: { w: { lean: -.04, cr: .05, lu: .02, f: [.03, .04] }, s: { lean: -.12, cr: .04, lu: -.06, f: [-.06, .03] }, g: { lean: -.1, cr: .08, lu: -.03, f: [-.02, .05] }, c: { lean: -.05, up: .015, f: [.02, .035] } },
  main: { w: { lean: -.12, cr: .04, lu: -.05, f: [-.07, .06] }, s: { lean: .2, cr: .05, lu: .13, f: [.1, .04] }, g: { lean: -.12, cr: .06, f: [.01, .1] }, c: { lean: -.06, up: .02, f: [.07, .12] } },
  luth: { w: { lean: -.14, cr: .05, lu: -.05, f: [-.008, .018] }, s: { lean: .2, cr: .07, lu: .14, f: [.02, .02] }, g: { lean: -.12, cr: .08, f: [.004, .018] }, c: { lean: -.09, up: .025, f: [.008, .024] } },
  bete: { w: { lean: -.15, cr: .07, lu: -.07, f: [-.05, .05] }, s: { lean: .28, cr: .05, lu: .18, f: [.1, -.02] }, g: { lean: -.1, cr: .08, lu: -.02, f: [.02, .05] }, c: { lean: -.09, up: .03, f: [.03, .09] } },
};
// ailes et flottement : [côtés (2 = les deux, 1 = derrière seulement), vitesse, ampleur, flottement]
const POSE_FLY = { chauve_souris: [2, 6.5, .1, .03], oeil: [0, 0, 0, .02], astre_noir: [0, 0, 0, .025], follet: [0, 0, 0, .02], gargouille: [1, 1.6, .025, 0], gargouille_mere: [1, 1.6, .025, 0], gargouille_or: [1, 1.6, .02, 0], phalene_bleme: [1, 3.4, .045, 0], vautour_calcine: [1, 1.8, .03, 0], aigle_givre: [1, 1.8, .035, 0], charognard: [1, 1.7, .03, 0], seraphin_dechu: [1, 1.5, .03, 0], cherubin_creux: [2, 1.8, .025, 0] };
function poseStyle(nm) { for (const [r, k] of POSE_STYLE) if (r.test(nm)) return k; return "bete"; }
const _sm = (a, b, v) => { v = (v - a) / (b - a); return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v); };

// ── WebGL ──
function poseGL() {
  if (POSE.ok != null) return POSE.ok; POSE.ok = false;
  try {
    const cv = POSE.cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const g = POSE.g = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: !window.POSE_FORCE }); if (!g) return false;
    cv.addEventListener("webglcontextlost", ev => { ev.preventDefault(); POSE.ok = false; POSE.job = null; POSE.rigs.clear(); POSE.cells.clear(); POSE.tt = null; });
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
    POSE.nBody = I.length; let nb = (PNX + 1) * (PNY + 1); for (let q = 0; q < 2; q++) { // pour chaque main : l'arme et le bras (petit maillage)
      const na = nb + (ANX + 1) * (ANY + 1); I.push(na, na + 1, na + 2, na + 1, na + 3, na + 2); // l'arme d'abord : le poing se referme par-dessus le manche
      for (let j = 0; j < ANY; j++) for (let i = 0; i < ANX; i++) { const a = nb + j * (ANX + 1) + i, b = a + 1, c = a + ANX + 1, d = c + 1; I.push(a, b, c, b, d, c); } nb = na + 4; }
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, POSE.ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), g.STATIC_DRAW);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.clearColor(0, 0, 0, 0);
    POSE.nAll = I.length; POSE.vx = nb * 5; POSE.maxT = g.getParameter(g.MAX_TEXTURE_SIZE); POSE.a2 = document.createElement("canvas");
    POSE.ok = true;
  } catch (e) { POSE.ok = false; }
  return POSE.ok;
}

// ── Découpe : corps sans l'arme (l'endroit caché est repeint à partir de ses bords) et arme seule ──
// rend les découpes devenues inutiles ; les petites (la cour du Bastion, moins d'un Mo en tout) restent
function poseDrop(all) { if (!POSE.g || !POSE.ok) return; for (const [k, r] of POSE.rigs) if (all || r.H > 320) { try { POSE.g.deleteTexture(r.tex); } catch (e) { } POSE.rigs.delete(k); } POSE.cells.clear(); POSE.cv.width = POSE.cv.height = 64; if (POSE.a2) POSE.a2.width = POSE.a2.height = 64; }
function poseRig(sp, ms = 5) {
  const R = sp && sp.rig; if (!R || !R.im) return null;
  const D = RIG[R.nm.replace(/^hero_/, "")], at = D && D.w ? artImg("rig_atlas") : 1; if (!at) return null; // masques pas encore arrivés
  const H = Math.min(1100, Math.round(R.ih)), W = Math.round(H * R.iw / R.ih), pre = R.nm + "|" + (R.key || "") + "|" + (R.hue || "") + "|", key = pre + Math.round(H / 24);
  let r = POSE.rigs.get(key); if (r) { r.use = POSE.n; return r; }
  for (const q of POSE.rigs.values()) if (q.pre === pre && q.H > H * .9 && q.H < H * 1.6) { q.use = POSE.n; return q; } // découpe déjà prête à une taille voisine (la barre du bas a changé de hauteur, ou préparée sur la carte)
  if (POSE.built === POSE.n) return null; // une découpe à la fois, par tranches de quelques millisecondes : jamais d'écran figé (elle prenait 150 ms sur un iPhone, une seconde sur un téléphone modeste)
  let J = POSE.job; if (J && J.key !== key && POSE.n - J.n < 3 && J.n <= POSE.n) return null; POSE.built = POSE.n; if (!J || J.key !== key) J = POSE.job = { key, gen: poseCut(R, D, at, H, W, pre, key) }; J.n = POSE.n;
  for (const end = performance.now() + ms; ;) { const q = J.gen.next(); if (q.done) { POSE.job = null; return q.value; } if (performance.now() > end) return null; }
}
function* poseCut(R, D, at, H, W, pre, key) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high";
  x.save(); if (R.flip) { x.translate(W, 0); x.scale(-1, 1); } x.drawImage(R.im, 0, 0, W, H); x.restore();
  if (R.hue) { const k = document.createElement("canvas"); k.width = W; k.height = H; k.getContext("2d").drawImage(c, 0, 0); hueWash(x, W, H, R.hue); x.globalCompositeOperation = "destination-in"; x.drawImage(k, 0, 0); x.globalCompositeOperation = "source-over"; }
  const cuts = [], hid = [];
  try { if (D && D.w) {
    // couches à détacher : chaque arme, et le bras qui la tient quand il pend le long du corps
    for (const w of D.w) { w.k = "w"; cuts.push({ w, d: w, g: w.g, t: w.t }); if (w.b) cuts.push({ w, d: w.b, g: w.b.h, t: w.g, arm: 1 }); }
    const S = x.getImageData(0, 0, W, H), s = S.data, src = s.slice(), all = new Uint8Array(W * H), chain = /^hero_medecin_peste_(t|apo)/.test(R.nm);
    const rw = Math.max(3, Math.round(H / 170)), alp = q => q < 0 || q >= all.length ? 0 : src[q * 4 + 3], rim = z => alp(z - rw) < 40 || alp(z + rw) < 40 || alp(z - rw * W) < 40 || alp(z + rw * W) < 40; // liseré : à deux pas du vide
    for (const c of cuts) {
      const o = c.d.o, z = c.d.s; c.x0 = Math.max(0, Math.floor(o[0] * H) - 3); c.y0 = Math.max(0, Math.floor(o[1] * H) - 3); c.bw = Math.min(W, Math.ceil((o[0] + z[0]) * H) + 4) - c.x0; c.bh = Math.min(H, Math.ceil((o[1] + z[1]) * H) + 4) - c.y0;
      if (!c.arm && c.w.b) { const q = .035 * H, X0 = Math.max(0, Math.floor(Math.min(c.x0, c.g[0] * H - q))), Y0 = Math.max(0, Math.floor(Math.min(c.y0, c.g[1] * H - q))); c.bw = Math.min(W, Math.ceil(Math.max(c.x0 + c.bw, c.g[0] * H + q))) - X0; c.bh = Math.min(H, Math.ceil(Math.max(c.y0 + c.bh, c.g[1] * H + q))) - Y0; c.x0 = X0; c.y0 = Y0; } // place pour le manche caché dans le poing
      const k = document.createElement("canvas"); k.width = c.bw; k.height = c.bh; const kx = k.getContext("2d", { willReadFrequently: true }); kx.imageSmoothingQuality = "high"; kx.drawImage(at, ...c.d.a, o[0] * H - c.x0, o[1] * H - c.y0, z[0] * H, z[1] * H);
      const M = kx.getImageData(0, 0, c.bw, c.bh).data, m = c.m = new Uint8Array(c.bw * c.bh); for (let q = 0; q < m.length; q++) m[q] = M[q * 4 + 3];
      // les bords translucides qui touchent la pièce lui appartiennent (sinon il reste un filet à l'ancien emplacement)
      const bw1 = c.bw; for (let r = 0; r < Math.max(3, Math.round(H / 130)); r++) { const p = m.slice(); for (let j = 1; j < c.bh - 1; j++, (j & 15) || (yield)) for (let i = 1; i < c.bw - 1; i++) { const e = j * bw1 + i; if (p[e] > 200 || p[e - 1] < 150 && p[e + 1] < 150 && p[e - bw1] < 150 && p[e + bw1] < 150) continue; const z = (j + c.y0) * W + i + c.x0, A = src[z * 4 + 3]; if (A && (A < 226 || rim(z))) m[e] = 255; } }
      const O = kx.createImageData(c.bw, c.bh), u = O.data; c.k = k;
      for (let j = 0; j < c.bh; j++, (j & 15) || (yield)) for (let i = 0; i < c.bw; i++) { const q = j * c.bw + i, e = (j + c.y0) * W + i + c.x0; u[q * 4] = src[e * 4]; u[q * 4 + 1] = src[e * 4 + 1]; u[q * 4 + 2] = src[e * 4 + 2]; u[q * 4 + 3] = src[e * 4 + 3] * m[q] / 255; }
      kx.putImageData(O, 0, 0);
      // le contour sombre de la pièce déborde d'un cheveu : on l'efface aussi du corps
      const wd = c.arm ? 1 : Math.max(1, Math.round(H / 330)); for (const st1 of [1, c.bw]) { const p = m.slice(); for (let j = wd; j < c.bh - wd; j++, (j & 15) || (yield)) for (let i = wd; i < c.bw - wd; i++) { const q = j * c.bw + i; let v = p[q]; for (let k = 1; k <= wd; k++) { const o = k * st1, a = p[q + o], b = p[q - o]; if (a > v) v = a; if (b > v) v = b; } if (v !== p[q]) m[q] = v; } }
      for (let j = 0; j < c.bh; j++, (j & 15) || (yield)) for (let i = 0; i < c.bw; i++) { const q = j * c.bw + i, e = (j + c.y0) * W + i + c.x0; if (m[q] > all[e]) all[e] = m[q]; }
    }
    // manche caché dans le poing : prolongé jusqu'au creux de la main à partir de son premier morceau visible (sinon l'arme levée flotte au-dessus du gant)
    for (const c of cuts) if (!c.arm && c.w.b) { const gx = c.g[0] * H - c.x0, gy = c.g[1] * H - c.y0, dx = c.t[0] - c.g[0], dy = c.t[1] - c.g[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, on = d => { for (let q = -2; q < 3; q++) { const X = Math.round(gx + ux * d - uy * q), Y = Math.round(gy + uy * d + ux * q); if (X >= 0 && Y >= 0 && X < c.bw && Y < c.bh && c.m[Y * c.bw + X] > 140) return true; } return false; };
      let dv = -1; for (let d = 0, run = 0; d < .2 * H; d++) { if (!on(d)) run = 0; else if (++run > 3) { dv = d - 3; break; } } const from = -.012 * H; if (dv < .012 * H) continue;
      const seg = Math.max(4, Math.round(.022 * H)), w = Math.round(.02 * H), a = Math.atan2(uy, ux), k = document.createElement("canvas"); k.width = seg; k.height = w * 2; const q = k.getContext("2d"); q.translate(0, w); q.rotate(-a); q.drawImage(c.k, -gx - ux * (dv + 2), -gy - uy * (dv + 2));
      const x = c.k.getContext("2d"); x.save(); x.globalCompositeOperation = "destination-over"; x.translate(gx, gy); x.rotate(a); for (let p = dv + 2 - seg; p > from - seg; p -= seg - 1) x.drawImage(k, p, -w); x.restore(); }
    // manche caché sous les mains : on le prolonge à partir du morceau visible entre elles
    if (D.h && /^hero_(berserker_(t|chef)|hallebardier_(t|lansq)|exorciste_penitent)/.test(R.nm)) for (const c of cuts) if (!c.arm) {
      const [p, q] = D.h, a = Math.atan2(q[1] - p[1], q[0] - p[0]), L = .03 * H, L2 = .06 * H, w = .018 * H, k = document.createElement("canvas"); k.width = Math.ceil(L * 2); k.height = Math.ceil(w * 2); const kx = k.getContext("2d"); kx.translate(L, w); kx.rotate(-a); kx.drawImage(c.k, c.x0 - (p[0] + q[0]) / 2 * H, c.y0 - (p[1] + q[1]) / 2 * H);
      const x = c.k.getContext("2d"); x.globalCompositeOperation = "destination-over"; for (const h of [p, q]) { x.save(); x.translate(h[0] * H - c.x0, h[1] * H - c.y0); x.rotate(a); x.drawImage(k, -L2, -w, L2 * 2, w * 2); x.restore(); } x.globalCompositeOperation = "source-over"; }
    // restes à effacer (bas d'un manche qui passe derrière la robe) : repeints comme le reste, mais pas redessinés
    for (const [x0, y0, x1, y1, hw] of D.x || []) { const c = { hide: 1, w: {}, d: {}, g: [x0, y0], t: [x1, y1] }; c.x0 = Math.max(0, Math.floor((Math.min(x0, x1) - hw) * H) - 2); c.y0 = Math.max(0, Math.floor((y0 - hw) * H) - 2); c.bw = Math.min(W, Math.ceil((Math.max(x0, x1) + hw) * H) + 3) - c.x0; c.bh = Math.min(H, Math.ceil((y1 + hw) * H) + 3) - c.y0; c.m = new Uint8Array(c.bw * c.bh);
      const ux = (x1 - x0) * H, uy = (y1 - y0) * H, l2 = ux * ux + uy * uy; for (let j = 0; j < c.bh; j++, (j & 15) || (yield)) for (let i = 0; i < c.bw; i++) { const dx = i + c.x0 - x0 * H, dy = j + c.y0 - y0 * H, k = clamp((dx * ux + dy * uy) / l2, 0, 1); if (Math.hypot(dx - ux * k, dy - uy * k) < hw * H) { const z = (j + c.y0) * W + i + c.x0; if (src[z * 4 + 3] > 2) { c.m[j * c.bw + i] = 255; all[z] = 255; } } } hid.push(c); }
    // derrière chaque pièce, on prolonge ce qu'il y a de part et d'autre
    for (const c of [...cuts, ...hid]) {
      const dx = c.t[0] - c.g[0], dy = c.t[1] - c.g[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl, tilt = !c.arm && Math.abs(ux) > .5, nx = tilt ? 0 : -uy, ny = tilt ? 1 : ux, far = Math.round(H * (tilt ? .16 : .11)), free = 14, run = Math.max(3, Math.round(H / 80));
      const drape = c.arm ? /^hero_(templier|gardien|chasseur|medecin|revenant)/.test(R.nm) : /^hero_(gardien_runes_(t|thane)|chasseur)/.test(R.nm) || c.w === D.w[0] && !!D.c, edge = c.w === D.w[0] && D.c, wx = c.arm ? ux * .35 : 0; // cape ou manteau qui descend derrière le bras
      let ld = 0; const look = (i, j, g, X, Y, F) => { let a = 0, f1 = 0; for (let q = 1; q < F; q++) { const u = Math.round(i + X * q * g), v = Math.round(j + Y * q * g); if (u < 0 || v < 0 || u >= W || v >= H) { ld = q; return -1; } const z = v * W + u; if (all[z] < free) { if (++a === 2) f1 = z; if (a > run) { ld = q; return !c.arm && src[z * 4 + 3] < 128 && src[f1 * 4 + 3] > 128 ? f1 : z; } } else a = 0; } ld = F; return -1; }; // une bande de tissu étroite compte aussi
      const stp = [-5, -2, 0, 2, 5].map(z => [Math.round(uy * z) * W + Math.round(ux * z)][0]);
      for (let jj = 0; jj < c.bh; jj++, (jj & 7) || (yield)) for (let ii = 0; ii < c.bw; ii++) {
        const mv = c.m[jj * c.bw + ii]; if (mv < 6) continue; const i = ii + c.x0, j = jj + c.y0, e = j * W + i; if (mv < all[e]) continue;
        const p1 = look(i, j, 1, nx, ny, far), d1 = ld, p2 = look(i, j, -1, nx, ny, far), d2 = ld; let r = 0, g = 0, b = 0, al = 0, wt = 0;
        for (let n = 0; n < 2; n++) { const d = n ? d2 : d1, p = n ? p2 : p1, k1 = 1 / (d * d); if (p < 0) { wt += k1; continue; }
          for (let y = 0; y < 5; y++) { const q = p + stp[y]; if (q < 0 || q >= all.length || all[q] >= free) continue; const A = src[q * 4 + 3] / 255 * k1; r += src[q * 4] * A; g += src[q * 4 + 1] * A; b += src[q * 4 + 2] * A; al += A; wt += k1; } } // moyenne le long de la pièce : pas de rayures
        const o1 = p1 >= 0 && src[p1 * 4 + 3] > 128, o2 = p2 >= 0 && src[p2 * 4 + 3] > 128, sd = d1 + d2; // bord de la silhouette caché : le corps ne dépasse que d'un quart
        let hang = 0; if ((drape || edge) && (!(o1 && o2) || edge && !c.arm)) { const p3 = look(i, j, 1, edge && !c.arm ? (edge[2] - edge[0]) / (edge[3] - edge[1]) : wx, .97, H * .5); if (p3 >= 0 && src[p3 * 4 + 3] > 200) { hang = 1; r = g = b = al = 0; for (const z of [-2, 0, 2]) for (const y of [0, 3, 6]) { const q = p3 + z + y * W; if (q < all.length && all[q] < free && src[q * 4 + 3] > 200) { r += src[q * 4]; g += src[q * 4 + 1]; b += src[q * 4 + 2]; al++; } } if (!al) hang = 0; } }
        let cape = -1; if (edge) { const y = j / H, f = (y - edge[1]) / (edge[3] - edge[1]); if (f > 0 && f < 1) { cape = i / H < edge[0] + (edge[2] - edge[0]) * f ? 1 : 0; if (cape && !al) cape = -1; } } // bord de cape connu
        const A2 = (cape >= 0 ? cape : hang || o1 && o2 ? 1 : !o1 && !o2 || chain || c.arm && !drape ? 0 : 1 - _sm(.2, .32, (o1 ? d1 : d2) / sd)) * 255, t = Math.min(1, mv / 200), z = e * 4; if (al > 0) { r /= al; g /= al; b /= al; }
        const oa = src[z + 3], na = oa * (1 - t) + A2 * t; if (na > 0) for (const [q, v] of [[0, r], [1, g], [2, b]]) s[z + q] = (src[z + q] * oa * (1 - t) + v * A2 * t) / na; s[z + 3] = na;
      }
    }
    // filets restés seuls au bord de l'ancien emplacement
    const thin = (e, k) => s[(e - k) * 4 + 3] < 40 && s[(e + k) * 4 + 3] < 40; for (const c of cuts) for (let j = Math.max(2 * rw, c.y0 - 4); j < Math.min(H - 2 * rw, c.y0 + c.bh + 4); j++, (j & 15) || (yield)) for (let i = Math.max(2 * rw, c.x0 - 4); i < Math.min(W - 2 * rw, c.x0 + c.bw + 4); i++) { const e = j * W + i; if (all[e - rw] < 151 && all[e + rw] < 151 && all[e - rw * W] < 151 && all[e + rw * W] < 151 && all[e - 2 * rw] < 151 && all[e + 2 * rw] < 151) continue; if (s[e * 4 + 3] && (thin(e, rw) || thin(e, rw * W))) s[e * 4 + 3] = 0; }
    // miettes : petits îlots détachés du corps au bord de l'ancien emplacement
    const seen = new Uint8Array(W * H), pile = new Int32Array(W * H), few = H * H / 2200, rd = Math.round(H * .05);
    for (const c of cuts) for (let j = Math.max(1, c.y0 - rd); j < Math.min(H - 1, c.y0 + c.bh + rd); j++, (j & 15) || (yield)) for (let i = Math.max(1, c.x0 - rd); i < Math.min(W - 1, c.x0 + c.bw + rd); i++) {
      const e0 = j * W + i; if (seen[e0] || s[e0 * 4 + 3] < 5) continue; let n = 1, touch = 0, big = 0; pile[0] = e0; seen[e0] = 1;
      for (let q = 0; q < n && !big; q++) { const e = pile[q]; if (all[e] > 60) touch = 1; for (let k = 0; k < 4; k++) { const z = e + (k ? k > 1 ? k > 2 ? -W : W : -1 : 1); if (z < 0 || z >= seen.length) continue; if (seen[z] === 2) big = 1; else if (!seen[z] && s[z * 4 + 3] >= 5) { seen[z] = 1; pile[n++] = z; } else if (all[z] > 60) touch = 1; } if (n >= few) big = 1; }
      if (big) for (let q = 0; q < n; q++) seen[pile[q]] = 2; else if (touch || n < few / 5) for (let q = 0; q < n; q++) s[pile[q] * 4 + 3] = 0;
    }
    // là où la cape réapparaît sous l'arme, elle repart en biais et non en marche d'escalier
    for (const c of cuts) if (!c.arm && Math.abs(c.t[0] - c.g[0]) < .35 * Math.abs(c.t[1] - c.g[1])) for (const sg of [1, -1]) {
      let last = -1, lim = -1; const at0 = j => { for (let q = 0; q < W; q++) if (s[(j * W + (sg > 0 ? q : W - 1 - q)) * 4 + 3] > 128) return q; return -1; };
      for (let j = Math.max(3, Math.round((c.g[1] + .05) * H)); j < H * .9; j++, (j & 7) || (yield)) {
        const q = at0(j); if (q < 0) { last = -1; lim = -1; continue; }
        if (lim < 0 && last >= 0 && last - q > H / 250 && last - q < H * .14 && src[((j - 3) * W + (sg > 0 ? q + 2 : W - 3 - q)) * 4 + 3] > 128) lim = last;
        if (lim >= 0) { lim -= .5; if (q >= lim) lim = -1; else for (let k = 0; k < lim; k++) s[(j * W + (sg > 0 ? k : W - 1 - k)) * 4 + 3] *= Math.max(0, Math.min(1, 1 - lim + k)); }
        last = lim >= 0 ? Math.ceil(lim) : q;
      }
    }
    x.putImageData(S, 0, 0);
  } } catch (e) { cuts.length = 0; }
  // une seule texture : le corps à gauche, les pièces à droite
  let tw = W + 2; for (const e of cuts) { e.tx = tw; tw += e.bw + 2; }
  const T = document.createElement("canvas"); T.width = tw; T.height = H; const tx = T.getContext("2d"); tx.drawImage(c, 0, 0); for (const e of cuts) tx.drawImage(e.k, e.tx, 0);
  const g = POSE.g, tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, T);
  const as = W / H, cx = R.cx * as, top = 1 - Math.min(.45, ART_META[R.nm] || 0), P = p => p ? [p[0] - cx, 1 - p[1]] : null; // repère du personnage
  const occ = new Uint8Array((PNX + 1) * (PNY + 1)); { const q = document.createElement("canvas"), k = 5; q.width = PNX * k; q.height = PNY * k; const qx = q.getContext("2d", { willReadFrequently: true }); qx.drawImage(c, 0, 0, q.width, q.height); const d = qx.getImageData(0, 0, q.width, q.height).data; // sommets utiles : ceux d'une case où il y a quelque chose
    for (let j = 0; j < PNY; j++) for (let i = 0; i < PNX; i++) { let on = 0; for (let v = -1; v <= k && !on; v++) for (let u = -1; u <= k && !on; u++) { const X = i * k + u, Y = j * k + v; if (X >= 0 && Y >= 0 && X < q.width && Y < q.height && d[(Y * q.width + X) * 4 + 3] > 2) on = 1; } if (on) for (const o of [0, 1, PNX + 1, PNX + 2]) occ[j * (PNX + 1) + i + o] = 1; } }
  const r = { pre, tex, W, H, occ, tw, as, cx, top, style: poseStyle(R.nm), hand: D && D.h ? D.h.map(P) : null, shield: P(D && D.sh), free: P(D && D.f), use: POSE.n,
    ws: cuts.filter(e => !e.arm).map(e => { const a = cuts.find(q => q.arm && q.w === e.w), box = q => [q.x0 / H - cx, 1 - q.y0 / H, (q.x0 + q.bw) / H - cx, 1 - (q.y0 + q.bh) / H], uv = q => [q.tx / tw, 0, (q.tx + q.bw) / tw, q.bh / H], o = { g: P(e.w.g), t: P(e.w.t), r: Math.atan2(e.w.t[1] - e.w.g[1], e.w.t[0] - e.w.g[0]) * 57.29578, box: box(e), uv: uv(e), b: null };
      if (a) { const h = P(a.d.h), k = P(a.d.e), l1 = Math.hypot(k[0] - h[0], k[1] - h[1]), l2 = Math.hypot(o.g[0] - k[0], o.g[1] - k[1]); const cr = ((k[0] - h[0]) * (o.g[1] - h[1]) - (k[1] - h[1]) * (o.g[0] - h[0])) / Math.hypot(o.g[0] - h[0], o.g[1] - h[1]); o.b = { q0: cr < -.03 ? -1 : 1, h, e: k, l1, l2, L: (l1 + l2) * .985, box: box(a), uv: uv(a) }; } return o; }) };
  r.fly = POSE_FLY[R.nm.replace(/^mon_/, "")] || null;
  if (r.style === "bete") r.free = [as * .28, top * .56];
  POSE.rigs.set(key, r);
  if (POSE.rigs.size > 16) { let old = null; for (const [k, v] of POSE.rigs) if (!old || v.use < old[1].use) old = [k, v]; if (old && old[1] !== r) { g.deleteTexture(old[1].tex); POSE.rigs.delete(old[0]); } }
  return r;
}

// Les découpes se préparent sur la carte, une par une et pendant les temps morts : le combat démarre sans à-coup.
function poseWarm(wait = 260) {
  clearTimeout(POSE.wt); POSE.wt = setTimeout(() => (window.requestIdleCallback || (f => f({ timeRemaining: () => 9 })))(dl => {
    if (UI.screen !== "map" || !S.run || S.opts.noPose || document.hidden) return; if (!poseGL()) return;
    if (UI.walking || UI.resolving) return poseWarm();
    const W = SC.w, H = SC.h, port = W < H * .85, bar = CB.barH || (port ? H * .34 : H * .2), st = H - bar; // mêmes proportions que cbLayout
    const sc = port ? Math.min(st * .42 * .68 / 200, W / 4.1 / 82, W / 5.2 / 70) : Math.min(st * .475 / 200, Math.min(W / 10, st * .27) / 84), R = SC.dpr || 1, ms = clamp(dl.timeRemaining() - 1, 4, 14);
    for (const h of runParty()) { const k = h.id + sc.toFixed(3); let sp = POSE.warm && POSE.warm[k]; if (!sp || !sp.width) { const L = heroLook(h); sp = heroSprite(L, heroPoseFor(h, "idle"), 0, sc * R * 1.04); if (!sp.blank) (POSE.warm = POSE.warm || {})[k] = sp; }
      if (sp.blank) { if ((POSE.wn = (POSE.wn || 0) + 1) < 40) poseWarm(); return; } const n = POSE.rigs.size; POSE.n++; if (!poseRig(sp, ms)) { if (POSE.job) return poseWarm(0); if ((POSE.wn = (POSE.wn || 0) + 1) < 40) poseWarm(); return; } if (POSE.rigs.size !== n) return poseWarm(30); }
    POSE.wn = 0; POSE.warm = null;
  }, { timeout: 1200 }), wait);
}
{ const _m = SCREENS.map.mount; SCREENS.map.mount = function (a) { const r = _m.call(this, a); try { poseWarm(); } catch (e) { } return r; }; }

// ── Pose voulue à cet instant ──
function poseTarget(u, v, rig, pose, t) {
  const qr = i => { const w = rig.ws[i]; return w && w.b ? w.b.q0 : 1; }, S = POSE_SET[rig.style], o = { a: 0, hx: 0, hy: 0, a2: 0, hx2: 0, hy2: 0, lean: 0, cr: 0, lu: 0, tw: 0, fx: 0, fy: 0, sx: 0, sy: 0, up: 0, q1: qr(0), q2: qr(1), rate: 9 };
  const amp = S0 => { const r = rig.ws[0], r2 = rig.ws[1], big = (u.sz || 1) > 1 ? .8 : 1;
    if (r && S0.a != null) o.a = S0.a - (S.rel ? 0 : r.r); const reachTo = (w, k) => { const b = w.b, L = b.L; return [b.h[0] + k[0] * L - w.g[0], b.h[1] + k[1] * L - w.g[1]]; }; // main voulue → déplacement depuis le repos
    if (S0.k && r && r.b) { [o.hx, o.hy] = reachTo(r, S0.k); } else if (S0.h) { o.hx = S0.h[0]; o.hy = S0.h[1]; } if (r2 && S0.k2 && r2.b) { [o.hx2, o.hy2] = reachTo(r2, S0.k2); o.a2 = S0.a2 - r2.r; } else if (r2) { o.a2 = (S0.a2 != null ? S0.a2 : r2.r) - r2.r; if (S0.h2) { o.hx2 = S0.h2[0]; o.hy2 = S0.h2[1]; } }
    o.q1 = S0.q || 1; o.q2 = S0.q2 || 1; // coude vers le bas (1) ou vers l'arrière (-1)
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
  else if (pose === "walk") { amp(S.g); for (const q of POSE_KEYS) if (q !== "q1" && q !== "q2") o[q] *= .16; o.q1 = qr(0); o.q2 = qr(1); o.wk = 1; o.lean += v.hurt ? .2 : .05; o.a += Math.sin(v.wph || 0) * 3; o.a2 += Math.sin((v.wph || 0) + 2) * 3; o.rate = 12; }
  else if (pose === "talk") { amp(S.g); for (const q of POSE_KEYS) if (q !== "q1" && q !== "q2") o[q] *= .1; o.q1 = qr(0); o.q2 = qr(1); o.lean += .03 + .045 * Math.sin(t * 2.3) + .012 * Math.sin(t * 7.9); o.lu += .012 * Math.sin(t * 2.3 + .6); o.fx += .022 * Math.sin(t * 3.1); o.fy += .03 + .028 * Math.sin(t * 4.3 + 1); o.a += 2.5 * Math.sin(t * 2.7); o.rate = 9; } // il parle : le buste et la main libre accompagnent les mots
  else if (u.side === "h" && !u.agony) { const k = CB.actor === u ? .32 : .13; amp(S.g); for (const q of POSE_KEYS) if (q !== "q1" && q !== "q2") o[q] *= k; o.q1 = qr(0); o.q2 = qr(1); o.lean += .02; o.rate = 6; } // en garde ; plus marqué quand c'est à lui de jouer
  if (rig.hand) o.a = clamp(o.a, -78, 78);
  if (S0Calm()) for (const k of POSE_KEYS) if (k !== "q1" && k !== "q2") o[k] *= .55;
  return o;
}
function S0Calm() { return !!(S && S.opts && S.opts.calm); }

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
  if (P.wk) { const l = 1 - clamp(Y / H, 0, 1), sd = _sm(-.05, .05, X) * 2 - 1, s1 = Math.sin(P.wp), c1 = Math.cos(P.wp); x += P.wk * .105 * l * s1 * sd; y += P.wk * (.045 * l * Math.max(0, c1 * sd) - .013 * s1 * _sm(0, .4, lo)); x += P.wk * .012 * Math.sin(P.wp - 1.2) * _sm(.05, .4, -X) * (1 - l * .5); } // la marche : les jambes s'ouvrent et se ferment, le corps monte quand elles se rejoignent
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
  if (pet) { const a = CB.petAct, V = CB.petV = CB.petV || { tx: 0, a: 1, pose: "idle", pt: 0, flash: 0, kick: 0 }, q = a ? a.help ? a.t < .6 ? "cast" : "idle" : a.t < .09 ? "windup" : a.t < .7 ? "strike" : "idle" : "idle"; if (q !== V.pose) { V.pose = q; V.pt = q === "windup" ? .09 : .62; } else if (V.pt > 0) V.pt -= dt; }
  for (const u of pet ? [...units, pet] : units) {
    const v = u === pet ? CB.petV : CB.vis[u.uid]; if (!v || v.tx == null || u.fallen && !v.dying) continue;
    const e = posePrep(u, v, u === pet ? C.cv : unitSprite(u, "idle"), t, dt, q0); if (e) L.push(e);
  }
  if (!poseRender(L, q0)) return;
  // appareil trop lent pour ce rendu : retour à l'ancienne animation
  if (!window.POSE_FORCE) { POSE.slow += ((performance.now() - t0) - POSE.slow) * .05; if (POSE.n > 90 && POSE.slow > 14) { if ((POSE.q || 1) > .6) { POSE.q = (POSE.q || 1) * .8; POSE.slow = 7; } else { POSE.ok = false; POSE.cells.clear(); } } }
}
// un combattant à cet instant : la pose voulue, la position intermédiaire, la géométrie
function posePrep(u, v, sp, t, dt, q0 = 1) {
  const rig = poseRig(sp); if (!rig) return null;
  let pose = v.pose || "idle"; if (u.side === "h" && u.agony && pose === "idle") pose = "agony";
  if (v.pose !== v._lp) { v._lp = v.pose; v.ptMax = v.pt; }
  const o = poseTarget(u, v, rig, pose, t), P = v.rp && v.rp.rig === rig.style ? v.rp : (v.rp = Object.assign({ rig: rig.style, tr: [] }, ...POSE_KEYS.map(k => ({ [k]: 0 }))));
  const e = { u, v, sp, rig, P, ih: sp.rig.ih * q0, ph: u.uid.length * 1.7 + (u.uid.charCodeAt(u.uid.length - 1) || 0) * .37, pose }; P.wp = v.wph || 0;
  if (pose === "idle" && v.E && v.E.pose === "idle" && v.E.rig === rig && v.E.ih === e.ih && !v.dying && (v.sk = !v.sk)) { v.dt2 = dt; return v.E; } dt += v.dt2 || 0; v.dt2 = 0; // au repos, la respiration est lente : une image sur deux suffit
  const sub = pose === "strike" && rig.ws.length ? 8 : 1, k = 1 - Math.exp(-dt / sub * o.rate); // pendant le coup : positions intermédiaires, pour une traînée bien courbe
  for (let i = 0; i < sub; i++) { for (const q of POSE_KEYS) P[q] += (o[q] - P[q]) * k; poseGeom(e, t, i < sub - 1); poseTip(e); }
  poseTrail(e); return v.E = e;
}
// tous les combattants d'une liste, dans une même planche (POSE.cells), en un seul rendu
function poseRender(L, q0 = 1) {
  if (!L.length) return false; const g = POSE.g;
  // rangement : chaque combattant n'occupe que la place de sa pose du moment
  L.sort((a, b) => b.ch - a.ch); const lim = Math.min(POSE.maxT, 2048); let x = 0, y = 0, rh = 0, W = 0, area = 0;
  for (const e of L) { if (x + e.cw > lim) { x = 0; y += rh; rh = 0; } e.x = x; e.y = y; x += e.cw; rh = Math.max(rh, e.ch); W = Math.max(W, x); area += e.cw * e.ch; }
  const Ht = y + rh; if (Ht > lim || W > lim) { POSE.q = q0 * .85; return false; } if (area > 3.4e6) POSE.q = q0 * .93; // budget de pixels : reste fluide sur téléphone
  if (POSE.cv.width < W || POSE.cv.height < Ht) { POSE.cv.width = Math.max(POSE.cv.width, W); POSE.cv.height = Math.max(POSE.cv.height, Ht); }
  const CW = POSE.cv.width, CH = POSE.cv.height; g.viewport(0, 0, CW, CH); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.SCISSOR_TEST);
  for (const e of L) poseDraw(g, e, CW, CH);
  g.disable(g.SCISSOR_TEST);
  const A = POSE.a2; if (A.width !== CW || A.height !== CH) { A.width = CW; A.height = CH; } const ax = A.getContext("2d"); ax.clearRect(0, 0, W + 8, Ht + 8); ax.drawImage(POSE.cv, 0, 0, W, Ht, 0, 0, W, Ht);
  for (const e of L) POSE.cells.set(e.u.uid, e);
  return true;
}
// lite : seulement la pointe des armes (positions intermédiaires d'un coup), sans le maillage
function poseGeom(e, t, lite) {
  const { u, rig, P, ih } = e, V = e.V = e.v.V0 && e.v.V0.length === POSE.vx ? e.v.V0 : (e.v.V0 = new Float32Array(POSE.vx)), agony = e.pose === "agony", big = (u.sz || 1) > 1, T = rig.top;
  P.br = Math.sin(t * (big ? 1.5 : 2.1) + e.ph) * (big ? .018 : .014) * (agony ? 1.8 : 1); P.rip = agony ? .5 : 1; P.wind = Math.min(1.5, Math.abs(P.lu) * 5 + Math.abs(P.lean) * 2);
  const idle = Math.sin(t * 1.05 + e.ph * 1.3) * .012, L0 = P.lean; P.lean += idle;
  // ce qui entraîne le corps : la ou les mains qui tiennent l'arme, la main libre, le bouclier
  const dr = P.drag = [], reach = (gr, hx, hy) => { const n = Math.hypot(hx, hy); return { on: n > .002, g: gr, s: [clamp(gr[0], -.09, .09) * .8, T * .77], d: [hx, hy], r0: .035, r1: Math.max(.085, n * 1.7) }; };
  const w0 = rig.ws[0], w1 = rig.ws[1], rot = (a, c, p) => { const s = Math.sin(-a / 57.29578), k = Math.cos(-a / 57.29578), dx = p[0] - c[0], dy = p[1] - c[1]; return [dx * k - dy * s, dx * s + dy * k]; };
  const mid = rig.hand ? [(rig.hand[0][0] + rig.hand[1][0]) / 2, (rig.hand[0][1] + rig.hand[1][1]) / 2] : null;
  if (w0) { if (mid) { const w = rig.hand.map(h => { const q = rot(P.a, mid, h); return [P.hx + mid[0] + q[0] - h[0], P.hy + mid[1] + q[1] - h[1]]; }), A = rig.hand.map((h, i) => reach(h, w[i][0], w[i][1]));
      // chaque bras entraîne un peu l'autre main : on corrige pour que les deux tombent juste
      const k01 = poseW(A[0], rig.hand[1]), k10 = poseW(A[1], rig.hand[0]), det = 1 - k01 * k10; if (det > .12) for (const c of [0, 1]) { const a = w[0][c], b = w[1][c]; A[0].d[c] = (a - k10 * b) / det; A[1].d[c] = (b - k01 * a) / det; } else { A[1].on = false; }
      dr.push(...A); } else if (!w0.b) dr.push(reach(w0.g, P.hx, P.hy)); }
  if (w1 && !w1.b) dr.push(reach(w1.g, P.hx2, P.hy2));
  if (rig.free && (P.fx || P.fy)) { const d = reach(rig.free, P.fx, P.fy); if (rig.style === "bete") { d.s = null; d.r0 = .04; d.r1 = .3; } dr.push(d); }
  if (rig.shield && (P.sx || P.sy)) dr.push({ on: true, g: rig.shield, s: null, d: [P.sx, P.sy], r0: .13, r1: .34 });
  let n = 0; const B = e.B = [1e9, 1e9, -1e9, -1e9], put = (x, y, a, b, h) => { x *= ih; y *= -ih; if (x < B[0]) B[0] = x; if (x > B[2]) B[2] = x; if (y < B[1]) B[1] = y; if (y > B[3]) B[3] = y; V[n++] = x; V[n++] = y; V[n++] = a; V[n++] = b; V[n++] = h; }; // en pixels, pieds à l'origine
  const bw = rig.W / rig.tw;
  if (!lite) for (let j = 0, q = 0; j <= PNY; j++) for (let i = 0; i <= PNX; i++, q++) { const fx = i / PNX, fy = j / PNY; if (rig.occ && !rig.occ[q]) { V[n] = n ? V[n - 5] : 0; V[n + 1] = n ? V[n - 4] : 0; V[n + 2] = fx * bw; V[n + 3] = fy; V[n + 4] = 1 - fy; n += 5; continue; } poseWarp(rig, P, fx * rig.as - rig.cx, 1 - fy, t, e.ph, _o2); put(_o2[0], _o2[1], fx * bw, fy, 1 - fy); }
  // armes : pivot autour de la main, qui a suivi le corps
  e.tips = [];
  const arm = (w, a, dx, dy, el) => { const c = mid && w === w0 ? mid : w.g; let mx, my, A; const lean = P.lean * 57.29578 * .55;
    if (c === mid) { const [h1, h2] = rig.hand; poseWarp(rig, P, h1[0], h1[1], t, e.ph, _o2); const ax = _o2[0], ay = _o2[1]; poseWarp(rig, P, h2[0], h2[1], t, e.ph, _o2); mx = (ax + _o2[0]) / 2; my = (ay + _o2[1]) / 2; A = -(Math.atan2(_o2[1] - ay, _o2[0] - ax) - Math.atan2(h2[1] - h1[1], h2[0] - h1[0])) * 57.29578; }
    else if (w.b) { // bras articulé : l'épaule suit le buste, la main va où il faut, le coude se plie
      const b = w.b, q0 = P.lean * .7; poseWarp(rig, P, b.h[0], b.h[1], t, e.ph, _o2); const sx = _o2[0], sy = _o2[1], rx = w.g[0] - b.h[0], ry = w.g[1] - b.h[1], still = 1 - Math.min(1, Math.hypot(dx, dy) * 6);
      let tx = rx + dx, ty = ry + dy; { const ca = Math.cos(-q0 * still), sa = Math.sin(-q0 * still), u = tx * ca - ty * sa; ty = tx * sa + ty * ca; tx = u; } // au repos, le bras suit l'inclinaison du buste
      let d = Math.hypot(tx, ty) || 1e-4; const mn = Math.abs(b.l1 - b.l2) + .02, mxd = (b.l1 + b.l2) * .998, dc = clamp(d, mn, mxd); tx *= dc / d; ty *= dc / d; d = dc;
      const th = Math.atan2(ty, tx), al = Math.acos(clamp((b.l1 * b.l1 + d * d - b.l2 * b.l2) / (2 * b.l1 * d), -1, 1)), u1 = th - el * al, ex = Math.cos(u1) * b.l1, ey = Math.sin(u1) * b.l1;
      const r1 = u1 - Math.atan2(b.e[1] - b.h[1], b.e[0] - b.h[0]), r2 = Math.atan2(ty - ey, tx - ex) - Math.atan2(w.g[1] - b.e[1], w.g[0] - b.e[0]), c1 = Math.cos(r1), s1 = Math.sin(r1), c2 = Math.cos(r2), s2 = Math.sin(r2);
      let bx = (b.e[0] - b.h[0]) / b.l1 + (w.g[0] - b.e[0]) / b.l2, by = (b.e[1] - b.h[1]) / b.l1 + (w.g[1] - b.e[1]) / b.l2; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;
      if (!lite) for (let j = 0; j <= ANY; j++) for (let i = 0; i <= ANX; i++) { const fx = i / ANX, fy = j / ANY, px = b.box[0] + (b.box[2] - b.box[0]) * fx, py = b.box[1] + (b.box[3] - b.box[1]) * fy, k = _sm(-.035, .035, (px - b.e[0]) * bx + (py - b.e[1]) * by);
        const ax = px - b.h[0], ay = py - b.h[1], gx = px - b.e[0], gy = py - b.e[1]; put(sx + (ax * c1 - ay * s1) * (1 - k) + (ex + gx * c2 - gy * s2) * k, sy + (ax * s1 + ay * c1) * (1 - k) + (ey + gx * s2 + gy * c2) * k, b.uv[0] + (b.uv[2] - b.uv[0]) * fx, b.uv[1] + (b.uv[3] - b.uv[1]) * fy, py); }
      const hx = w.g[0] - b.e[0], hy = w.g[1] - b.e[1]; mx = sx + ex + hx * c2 - hy * s2; my = sy + ey + hx * s2 + hy * c2; A = a + Math.sin(t * 1.4 + e.ph) * 1.2 + lean * (.3 + .7 * still);
    } else { poseWarp(rig, P, c[0], c[1], t, e.ph, _o2); mx = _o2[0]; my = _o2[1]; A = a + Math.sin(t * 1.4 + e.ph) * 1.2 + (Math.abs(a) < 8 ? lean : lean * .3); }
    if (!w.b) n += (ANX + 1) * (ANY + 1) * 5; // pas de bras articulé : place laissée vide
    for (const [bx, by, a0, b0] of [[0, 1, 0, 1], [2, 1, 2, 1], [0, 3, 0, 3], [2, 3, 2, 3]]) { const q = rot(A, c, [w.box[bx], w.box[by]]); put(mx + q[0], my + q[1], w.uv[a0], w.uv[b0], w.box[by]); }
    const tp = rot(A, c, w.t); e.tips.push([mx, my, Math.atan2(-tp[1], tp[0]), Math.hypot(tp[0], tp[1])]); }; // main, angle et longueur (repère de l'écran) : traînée de l'arme
  if (w0) arm(w0, P.a, P.hx, P.hy, P.q1); if (w1) arm(w1, P.a2, P.hx2, P.hy2, P.q2); P.lean = L0;
  e.n = n; e.ni = w1 ? POSE.nAll : w0 ? (POSE.nAll + POSE.nBody) / 2 : POSE.nBody;
}
function poseDraw(g, e, CW, CH) {
  const { v, rig } = e; g.scissor(e.x, CH - e.y - e.ch, e.cw, e.ch); g.uniform4f(POSE.u.m, 2 / CW, -2 / CH, (e.x + e.ox) / CW * 2 - 1, 1 - (e.y + e.oy) / CH * 2);
  g.bindTexture(g.TEXTURE_2D, rig.tex); g.bufferData(g.ARRAY_BUFFER, e.V.subarray(0, e.n), g.DYNAMIC_DRAW);
  const die = v.dying ? clamp(1 - v.a, 0, 1) : 0;
  if (e.pose === "agony") g.uniform4f(POSE.u.c, .275, .03, .03, .38); else g.uniform4f(POSE.u.c, .64, .08, .08, e.pose === "hurt" ? .16 : 0);
  g.uniform1f(POSE.u.f, Math.min(1, v.flash || 0) * .7); g.uniform2f(POSE.u.d, die > 0 ? 1.05 - die * 1.25 - .08 : 9, die > .55 ? 1 - (die - .55) / .45 : 1);
  g.drawElements(g.TRIANGLES, e.ni, g.UNSIGNED_SHORT, 0);
  for (const r of e.rib) { g.bindTexture(g.TEXTURE_2D, poseTrailTex(g)); g.bufferData(g.ARRAY_BUFFER, r.V, g.DYNAMIC_DRAW); g.uniform4f(POSE.u.c, r.c[0], r.c[1], r.c[2], .4); g.uniform1f(POSE.u.f, 0); g.uniform2f(POSE.u.d, 9, r.a); g.drawArrays(g.TRIANGLE_STRIP, 0, r.V.length / 5); }
}

// ── Traînée de l'arme : un ruban de lumière qui suit la pointe, dessiné dans la même passe ──
// la traînée part de la position armée
function poseTip(e) { const T = e.P.tr, on = e.pose === "strike" && !e.v.dying && e.tips.length, q = e.tips.map(q => q.slice()); if (on && e.P.last && T.length && !T[T.length - 1]) T.push(e.P.last); T.push(on ? q : null); e.P.last = q; while (T.length > 56) T.shift(); }
function poseTrail(e) {
  const { u, v, P, ih, B } = e, T = P.tr; e.rib = []; 
  if (!S0Calm()) for (let q = 0; q < e.tips.length; q++) {
    const L = []; let i0 = T.length - 1; while (i0 >= 0 && T[i0] && T[i0][q]) i0--;
    for (let i = i0 + 1; i < T.length; i++) { const b = T[i][q]; if (i === i0 + 1) { L.push(b); continue; } const a = T[i - 1][q], da = Math.atan2(Math.sin(b[2] - a[2]), Math.cos(b[2] - a[2])), n = Math.max(1, Math.min(14, Math.ceil(Math.abs(da) / .09))); for (let k = 1; k <= n; k++) { const f = k / n; L.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + da * f, a[3]]); } }
    let sweep = 0, cut = L.length - 1; while (cut > 0 && sweep < 1.05) { sweep += Math.abs(L[cut][2] - L[cut - 1][2]); cut--; } L.splice(0, cut); if (L.length < 3) continue; // un quart de tour suffit
    if (sweep < .12) continue;
    const V = new Float32Array(L.length * 10); let n = 0;
    L.forEach((p, i) => { const cs = Math.cos(p[2]), sn = Math.sin(p[2]), f = i / (L.length - 1); for (const [r, w] of [[.55, 0], [1.03, 1]]) { const x = (p[0] + cs * p[3] * r) * ih, y = (-p[1] + sn * p[3] * r) * ih; if (x < B[0]) B[0] = x; if (x > B[2]) B[2] = x; if (y < B[1]) B[1] = y; if (y > B[3]) B[3] = y; V[n++] = x; V[n++] = y; V[n++] = f; V[n++] = w; V[n++] = 0; } });
    e.rib.push({ V, c: hexRgb(skillColor(u, "")).map(k => k / 255), a: Math.min(1, sweep * 1.6) });
  }
  e.ox = Math.ceil(-B[0]) + 2; e.oy = Math.ceil(-B[1]) + 2; e.cw = e.ox + Math.ceil(B[2]) + 2; e.ch = e.oy + Math.ceil(B[3]) + 2; // case au plus juste
}
function poseTrailTex(g) {
  if (POSE.tt) return POSE.tt; const c = document.createElement("canvas"); c.width = 64; c.height = 32; const x = c.getContext("2d"), D = x.createImageData(64, 32);
  for (let y = 0; y < 32; y++) for (let i = 0; i < 64; i++) { const w = (y + .5) / 32, f = (i + .5) / 64, z = (y * 64 + i) * 4; D.data[z] = 255; D.data[z + 1] = 250; D.data[z + 2] = 238; D.data[z + 3] = 255 * Math.pow(f, 2.2) * (.42 * _sm(0, .8, w) + .5 * _sm(.7, .9, w)) * (1 - _sm(.93, 1, w)); }
  x.putImageData(D, 0, 0); POSE.tt = g.createTexture(); g.bindTexture(g.TEXTURE_2D, POSE.tt); for (const [k, m] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, m); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); return POSE.tt;
}
// ── Dessin dans la scène ──
function poseBlit(x, uid) { const e = POSE.ok && POSE.cells.get(uid); if (!e) return false; const k = e.sp.rig.ih / e.ih; x.drawImage(POSE.a2, e.x, e.y, e.cw, e.ch, -e.ox * k, -e.oy * k, e.cw * k, e.ch * k); return true; }
{ const f0 = drawUnitBody; drawUnitBody = function (x, u, v, sp, pose, t) {
    const e = POSE.cells.get(u.uid); if (!e || !POSE.ok) return f0.apply(this, arguments);
    const die = v.dying ? clamp(1 - v.a, 0, 1) : 0; if (die > 0) ashFx(u, v, die);
    if (v.lg && v.lg.t < v.lg.d * 1.15 && !S0Calm() && Math.abs(v.lg.dx) > 40) for (const [q, al] of [[2, .13], [1, .24]]) { x.save(); x.translate(-Math.abs(v.lg.dx) * .13 * q * (sp.hd || 1), -v.lg.dy * .13 * q * (sp.hd || 1)); x.globalAlpha = al * v.a; poseBlit(x, u.uid); x.restore(); } // images de l'élan
    x.globalAlpha = v.dying ? 1 : v.a; poseBlit(x, u.uid);
  }; }
