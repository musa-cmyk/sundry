// Sidik berkas 500 MB: harus benar, dan memorinya tidak ikut membengkak.
import fs from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { buka } from './alat.mjs';
const f = '/tmp/besar.bin', MB = 1048576;
const h = createHash('sha256'), k = fs.openSync(f, 'w');
for (let i = 0; i < 500; i++) { const p = randomBytes(MB); h.update(p); fs.writeSync(k, p); }
fs.closeSync(k);
const benar = h.digest('hex');
const b = await buka({ port: 4182 }), p = await b.halaman();
await p.goto(b.dasar + '/keamanan/sidik', { waitUntil: 'networkidle0' });
await (await p.$('input[type=file][data-masukan=sidik]')).uploadFile(f);
const t = Date.now();
await p.waitForSelector('#hasil', { timeout: 600000 });
const teks = await p.$eval('#hasil', (e) => e.innerText), m = await p.metrics();
fs.unlinkSync(f);
console.log(teks.includes(benar) ? 'ok   sidik 500 MB benar' : 'GAGAL sidik 500 MB', ((Date.now() - t) / 1000).toFixed(0) + ' dtk', 'memori halaman', (m.JSHeapUsedSize / MB).toFixed(0) + ' MB');
await b.tutup();
process.exit(teks.includes(benar) ? 0 : 1);
