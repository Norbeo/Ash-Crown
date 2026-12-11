// Petit serveur statique pour les tours visuels : node test/tour/serve.js [dossier=dist] [port=8765]
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, "../../dist")), PORT = +process.argv[3] || 8765;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".mp3": "audio/mpeg", ".json": "application/json", ".webmanifest": "application/manifest+json" };
http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!p.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }); r.end(b); });
}).listen(PORT, "127.0.0.1", () => console.log("http://127.0.0.1:" + PORT + "/ ←", ROOT));
