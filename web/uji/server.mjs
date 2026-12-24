// Menyajikan dist/ persis seperti Aset.kt di Android: CSP yang sama dan alamat tak dikenal kembali ke index.html.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const akar = path.resolve(import.meta.dirname, '../dist');
export const CSP = fs.readFileSync(path.resolve(import.meta.dirname, '../csp.txt'), 'utf8').trim();
const MIME = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', wasm: 'application/wasm', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', ttf: 'font/ttf', txt: 'text/plain' };

export const mulai = (port = 4173) => new Promise((ok) => {
  const s = http.createServer((q, r) => {
    let p = path.join(akar, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!p.startsWith(akar) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
      if (path.extname(p)) { r.writeHead(404); return r.end(); }
      p = path.join(akar, 'index.html');
    }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(p).slice(1)] ?? 'application/octet-stream', 'Content-Security-Policy': CSP });
    fs.createReadStream(p).pipe(r);
  }).listen(port, () => ok(s));
});
if (process.argv[1] === import.meta.filename) mulai().then(() => console.log('http://localhost:4173'));
