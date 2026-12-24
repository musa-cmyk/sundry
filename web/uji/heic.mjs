// Foto HEIC (iPhone) harus bisa dibuka
import { buka } from './alat.mjs';
const b = await buka({ port: 4179 });
for (const a of ['converters/convert-to-jpg', 'image-generic/resize', 'pdf/convert-to-pdf']) {
  const p = await b.halaman();
  await p.goto(`${b.dasar}/${a}`, { waitUntil: 'networkidle0' });
  await (await p.$('input[data-masukan]')).uploadFile(process.argv[2] ?? new URL('./berkas/orang.heic', import.meta.url).pathname);
  if (a.endsWith('resize')) { await p.waitForSelector('#tool img', { timeout: 60000 }); await (await p.$('#tool input.MuiInputBase-input')).type('200'); }
  const ok = await p.waitForFunction(() => [...document.querySelectorAll('[data-ada-hasil]')].some((x) => x.dataset.adaHasil === 'true'), { timeout: 60000 }).then(() => true, () => false);
  console.log(ok ? 'ok' : 'GAGAL', a, await p.evaluate(() => document.querySelector('#hasil')?.innerText.slice(0, 120)), p.galat.slice(0, 2));
  if (!ok) process.exitCode = 1;
}
await b.tutup();
