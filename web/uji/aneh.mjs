// Masukan kosong, salah, sangat panjang, emoji, dan Arab di setiap alat buatan sendiri: tidak boleh ada yang macet atau rusak.
import { buka } from './alat.mjs';
const b = await buka({ port: 4181 });
const p = await b.halaman();
const daftar = [];
for (const k of ['gambar', 'teks', 'waktu', 'angka', 'keamanan', 'teknis']) {
  await p.goto(`${b.dasar}/kategori/${k}`, { waitUntil: 'networkidle0' });
  daftar.push(...(await p.$$eval('[data-alat]', (e) => e.map((x) => x.dataset.alat))));
}
const ANEH = { kosong: '', spasi: '   \n ', salah: '!!@@##<b>x</b>"\'\\', panjang: 'aB9 '.repeat(25_000), 'satu kata panjang': 'x'.repeat(100_000), 'angka panjang': '9'.repeat(5_000), emoji: '👨‍👩‍👧‍👦😀🇮🇩', arab: 'السلام عليكم ٠١٢٣', nul: '\u0000\ufeff\u202e' };
let gagal = 0, n = 0;
for (const alat of daftar) {
  await p.goto(`${b.dasar}/${alat}`, { waitUntil: 'networkidle0' });
  if (!(await p.$('#tool [data-kolom]')) && !/^(keamanan|teknis)\//.test(alat) && !/biner|gaya|markdown|telepon/.test(alat)) continue;
  n++;
  for (const [nama, isi] of Object.entries(ANEH)) {
    const awal = p.galat.length, t = Date.now();
    await p.evaluate((v) => {
      for (const e of document.querySelectorAll('#tool [data-kolom], #tool [data-testid=text-input], #tool [data-cocok]')) {
        const s = Object.getOwnPropertyDescriptor(e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value').set;
        s.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, isi);
    await new Promise((s) => setTimeout(s, 120));
    const r = await p.evaluate(() => ({ ada: !!document.querySelector('#tool'), lebar: document.documentElement.scrollWidth, buruk: /NaN|undefined|\[object|Infinity|∞/.exec(document.querySelector('#tool')?.innerText ?? '')?.[0] }));
    const ms = Date.now() - t, g = p.galat.slice(awal).filter((x) => !/404/.test(x));
    if (!r.ada || r.lebar > 360 || r.buruk || g.length || ms > 6000) { gagal++; console.log('GAGAL', alat, nama, r, ms + 'ms', g.slice(0, 2)); }
  }
}
// Pola yang sengaja dibuat macet: harus dihentikan sendiri, dan layarnya tetap menjawab.
await p.goto(`${b.dasar}/teknis/regex`, { waitUntil: 'networkidle0' });
await (await p.$('#tool [data-kolom]')).type('(a+)+$');
await (await p.$('#tool [data-testid=text-input]')).type('a'.repeat(40) + '!');
const mulai = Date.now();
const berhenti = await p.waitForFunction(() => /dihentikan/.test(document.querySelector('#hasil')?.innerText), { timeout: 8000 }).then(() => true, () => false);
if (!berhenti) { gagal++; console.log('GAGAL regex macet tidak dihentikan'); } else console.log(`ok   regex macet dihentikan setelah ${Date.now() - mulai} ms`);
console.log(`${n} alat, ${Object.keys(ANEH).length} macam masukan, ${gagal} masalah`);
await b.tutup();
process.exit(gagal ? 1 : 0);
