// Serveur qui imite GitHub Pages sur un réseau mobile : gzip, ETag, débit total et latence bridés.
// node test/tour/slow.js [dossier=dist] [port=8770] [kbit/s=2000] [latence ms=150]
const http = require("http"), fs = require("fs"), path = require("path"), zlib = require("zlib"), crypto = require("crypto");
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, "../../dist")), PORT = +process.argv[3] || 8770, KB = (+process.argv[4] || 2000) / 8, LAT = +process.argv[5] || 150;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".mp3": "audio/mpeg", ".woff": "font/woff", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const Q = []; let on = 0; const LOG = []; const T0 = Date.now(); const cache = {};
function pump() { if (on) return; on = 1; const step = () => { let b = KB * 1024 * .02; const t = Q.length; if (!t) { on = 0; return; } let g = 0; while (b > 0 && Q.length && g++ < 400) { const j = Q.shift(); if (j.r.destroyed) continue; const n = Math.min(1460, j.b.length - j.i); j.r.write(j.b.subarray(j.i, j.i + n)); j.i += n; b -= n; if (j.i < j.b.length) Q.push(j); else { j.r.end(); LOG.push([Date.now() - T0, j.p, j.b.length]); } } setTimeout(step, 20); }; step(); }
http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/__log") { r.writeHead(200, { "Content-Type": "application/json" }); r.end(JSON.stringify({ now: Date.now() - T0, log: LOG })); return; } if (u === "/__reset") { LOG.length = 0; return r.end("ok"); }
  const p = path.join(ROOT, u.replace(/\/$/, "/index.html")); let st; try { st = fs.statSync(p); } catch (e) { r.writeHead(404); return r.end(); }
  const x = path.extname(p), k = p + st.mtimeMs, gz = /\.(html|js|webmanifest)$/.test(p); const c = cache[k] || (cache[k] = (() => { const b = fs.readFileSync(p); return { b: gz ? zlib.gzipSync(b, { level: 6 }) : b, e: '"' + crypto.createHash("md5").update(b).digest("hex").slice(0, 12) + '"' }; })());
  setTimeout(() => { const H = { "Content-Type": TYPES[x] || "application/octet-stream", ETag: c.e, "Cache-Control": "max-age=600" }; if (q.headers["if-none-match"] === c.e) { r.writeHead(304, H); LOG.push([Date.now() - T0, u + " 304", 0]); return r.end(); } if (gz) H["Content-Encoding"] = "gzip"; H["Content-Length"] = c.b.length; r.writeHead(200, H); Q.push({ r, b: c.b, i: 0, p: u }); pump(); }, LAT);
}).listen(PORT, "127.0.0.1", () => console.log("ok", PORT));
