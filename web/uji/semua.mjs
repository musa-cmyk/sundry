// Mencoba setiap alat dengan berkas nyata di Chrome tanpa internet, lalu menyimpan hasilnya untuk diperiksa periksa.py.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { buka } from './alat.mjs';

const B = (n) => path.join(import.meta.dirname, 'berkas', n);
const OUT = process.env.HASIL ?? '/tmp/hasil';
const saring = process.argv[2] ? new RegExp(process.argv[2]) : null;
fs.mkdirSync(OUT, { recursive: true });

const BERKAS = {
  'gif/change-speed': ['anim.gif'], 'gif/images-to-gif': ['foto.jpg', 'orang.jpg'], 'png/compress-png': ['logo.png'],
  'image-generic/create-transparent': ['logo.png'], 'image-generic/remove-background': ['orang.jpg'], 'image-generic/image-to-text': ['tulisan.png'],
  'pdf/merge-pdf': ['dokumen.pdf', 'dokumen.pdf'], 'video/merge-video': ['video.mp4', 'video.mp4'], 'audio/merge-audio': ['audio.mp3', 'audio.mp3'],
  'video/add-audio': ['video.mp4', 'audio.mp3'], 'pdf/convert-to-pdf': ['foto.jpg', 'logo.png']
};
const BAWAAN = { sidik: 'dokumen.pdf', image: 'foto.jpg', pdf: 'dokumen.pdf', video: 'video.mp4', audio: 'audio.mp3' };
const TEKS = {
  'list/sort': 'jeruk,apel,mangga,apel', 'list/shuffle': 'a,b,c,d', 'list/find-unique': 'apel,jeruk,apel', 'list/find-most-popular': 'apel,jeruk,apel', 'list/rotate': 'a,b,c',
  'json/json-comparison': '{"a":1}',
  'string/bcrypt': 'rahasia', 'string/to-morse': 'SOS', 'string/uppercase': 'halo dunia', 'string/censor': 'kata jelek', 'string/hidden-character-detector': 'a\u202eb',
  'number/number-to-words': '1250000', 'number/sum': '10\n20\n12.5', 'xml/xml-validator': '<a><b/></a>', 'xml/xml-beautifier': '<a><b>1</b></a>', 'string/url-editor': 'https://contoh.id/a?x=1&y=2',
  'string/gaya-huruf': 'Nama lengkap siswa', 'string/teks-biner': 'Hai 😀', 'string/telepon': '0812-3456-7890\n6281234567891\n123',
  'string/markdown': '# Judul\n\nTulisan **tebal**.\n\n<script>alert(1)</script>', 'keamanan/kunci-teks': 'rahasia سلام 🌙',
  'teknis/ubah-data': 'nama: Budi\nnip: 198503152010011002\nnilai: [90, 85]', 'teknis/karakter-html': '<b>Halo & "apa"</b>',
  'teknis/jwt': 'eyJ0eXAiOiJKV1QiLA0KICJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJqb2UiLA0KICJleHAiOjEzMDA4MTkzODAsDQogImh0dHA6Ly9leGFtcGxlLmNvbS9pc19yb290Ijp0cnVlfQ.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
  'teknis/regex': 'Lahir 2015-03-12 dan 2016-07-01', 'teknis/sql': "select nama,nilai from siswa where kelas='4A' order by nama", 'teknis/docker-compose': 'docker run -d --name web -p 8080:80 nginx',
  'keamanan/safelinks': 'https://nam02.safelinks.protection.outlook.com/?url=https%3A%2F%2Fcontoh.id%2Fsurat&data=x',
  'number/byte-converter': '5\n10', 'string/text-compare': 'satu dua'
};
const ketik = (...isi) => async (p) => {
  const k = await p.$$('#tool [data-kolom]');
  for (const [i, v] of isi.entries()) if (v !== null) { await k[i].focus(); await k[i].evaluate((e) => e.select()); await p.keyboard.press('Backspace'); await k[i].type(v); }
};
const tekan = async (p, teks) => { for (const e of await p.$$('#tool button, #tool [role=radio]')) if ((await e.evaluate((x) => x.innerText.trim())) === teks) return e.click(); throw new Error('tombol tidak ada: ' + teks); };
const LANGKAH = {
  'number/persen': ketik('150.000', '20'), 'number/rumus': ketik('(25.000 × 3) + 10%'), 'number/suhu': ketik('100'), 'number/romawi': ketik('2026'), 'number/basis': ketik('255'),
  'time/stopwatch': async (p) => { await p.click('#utama'); await new Promise((s) => setTimeout(s, 1200)); await p.click('#utama'); },
  'time/perkiraan-selesai': ketik('25', '3', '10', '19.30'), 'time/format-tanggal': ketik('25 Desember 2026 14.30'),
  'string/ejaan-radio': ketik('AD 43'), 'string/emoji': async (p) => { await ketik('ketawa')(p); }, 'image-generic/kode-warna': ketik('biru tua'),
  'teknis/regex': async (p) => { await ketik('(\\d{4})-(\\d\\d)', '$2/$1')(p); await p.waitForFunction(() => document.querySelector('#hasil')?.innerText.length > 3); },
  'teknis/basic-auth': ketik('Aladdin', 'open sesame'), 'teknis/kode-http': ketik('404'), 'teknis/mime': ketik('docx'), 'teknis/ipv4': ketik('10.0.5.7/20'), 'teknis/chmod': ketik('640'), 'teknis/contekan-git': ketik('batalkan'),
  'teknis/mac': async (p) => { await ketik('00:03:93:12:34:56')(p); await p.waitForFunction(() => /Apple/.test(document.querySelector('#hasil')?.innerText), { timeout: 15000 }); },
  'keamanan/kekuatan-sandi': ketik('kuda-baterai-jendela-awan'), 'keamanan/kunci-teks': ketik('sandi uji'),
  'keamanan/otp': ketik('JBSW Y3DP EHPK 3PXP'), 'keamanan/sidik': async (p) => { await p.waitForSelector('#hasil', { timeout: 30000 }); await p.type('[data-cocok]', createHash('sha256').update(fs.readFileSync(B('dokumen.pdf'))).digest('hex').toUpperCase()); },
  'pdf/protect-pdf': async (p) => { for (const e of await p.$$('input[type=password]')) await e.type('Rahasia123'); },
  'pdf/split-pdf': async (p) => { await (await p.$('#tool .MuiTextField-root input')).type('1,3-4'); },
  'string/url-editor': async (p) => { for (const e of await p.$$('#tool button')) if (/Uraikan/.test(await e.evaluate((x) => x.innerText))) await e.click(); },
  'number/generic-calc/ohms-law': async (p) => isiAngka(p), 'number/generic-calc/cable-voltage-drop': async (p) => isiAngka(p),
  'number/generic-calc/area-sphere': async (p) => isiAngka(p), 'number/generic-calc/volume-sphere': async (p) => isiAngka(p), 'number/generic-calc/slackline-tension': async (p) => isiAngka(p),
  'image-generic/qr-code': async (p) => { await (await p.$('#tool .MuiTextField-root input')).type('https://contoh.id'); },
  'pdf/form-pdf': async (p) => {
    await p.waitForSelector('[data-isian=text]:not([disabled])', { timeout: 20000 });
    for (const j of ['text', 'textarea', 'checkbox', 'radio', 'label']) await p.click(`[data-isian=${j}]`);
  }
};
async function isiAngka(p) {
  for (const e of await p.$$('#tool input[type=number]:not([disabled])')) { await e.click({ clickCount: 3 }); await p.keyboard.press('Backspace'); await e.type('55'); }
  await p.evaluate(() => document.activeElement.blur());
}

const b = await buka();
let p = await b.halaman();
const daftar = [];
for (const k of ['gambar', 'pdf', 'teks', 'video', 'audio', 'waktu', 'angka', 'keamanan', 'daftar', 'teknis']) {
  await p.goto(`${b.dasar}/kategori/${k}`, { waitUntil: 'networkidle0' });
  daftar.push(...(await p.$$eval('[data-alat]', (e) => e.map((x) => x.dataset.alat))));
}
const laporan = [];
for (const alat of daftar.filter((a) => !saring || saring.test(a))) {
  const r = { alat, ok: false, hasil: [] };
  const t0 = Date.now();
  await p.close();
  p = await b.halaman();
  try {
    await p.goto(`${b.dasar}/${alat}`, { waitUntil: 'networkidle0' });
    await p.waitForSelector('#tool', { timeout: 15000 });
    const masukan = await p.$$('input[data-masukan]:not([data-masukan=teks])');
    if (masukan.length) {
      const f = BERKAS[alat];
      if (f && masukan.length === 1) await masukan[0].uploadFile(...f.map(B));
      else for (const [i, m] of masukan.entries()) await m.uploadFile(B(f?.[i] ?? BAWAAN[await m.evaluate((e) => e.dataset.masukan)]));
      await new Promise((s) => setTimeout(s, 1500));
    } else if (TEKS[alat] !== undefined) {
      const kotak = await p.$$('[data-testid=text-input]');
      for (const [i, k] of kotak.entries()) { await k.click(); await k.evaluate((e, v) => { const s = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; s.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, TEKS[alat] + (i && alat !== 'json/json-comparison' ? ' tiga' : i ? ' ' : '')); }
    } else {
      const lipat = await p.evaluateHandle(() => [...document.querySelectorAll('.MuiAccordionSummary-root')].find((e) => /^(Contoh|Examples)/.test(e.innerText.trim())) ?? null);
      if (lipat.asElement()) { await lipat.asElement().evaluate((e) => e.click()); await new Promise((s) => setTimeout(s, 350)); }
      const c = await p.$('[data-contoh="0"]');
      if (c) await c.evaluate((e) => e.click());
      r.contoh = !!c;
    }
    if (LANGKAH[alat]) await LANGKAH[alat](p);
    await new Promise((s) => setTimeout(s, 700));
    r.lebar = await p.evaluate(() => document.documentElement.scrollWidth);
    const proses = await p.$('#proses');
    if (proses) { await p.waitForSelector('#proses:not([disabled])', { timeout: 5000 }); await proses.evaluate((e) => e.click()); }
    if (/pdf\/editor|image-generic\/editor/.test(alat)) {
      await new Promise((s) => setTimeout(s, 6000));
      r.ok = true; r.teks = 'editor terbuka';
    } else {
      await p.waitForFunction(() => {
        if (document.querySelector('#hasil [role=status]:not([data-benar])')) return false;
        const h = [...document.querySelectorAll('[data-ada-hasil]')];
        if (h.length) return h.some((x) => x.dataset.adaHasil === 'true');
        const x = [...document.querySelectorAll('[data-testid=text-result]')];
        if (x.length) return x.some((e) => e.value);
        return document.querySelector('#hasil')?.innerText.length > 3 || !document.querySelector('#hasil');
      }, { timeout: +(process.env.BATAS ?? 60000) });
      await new Promise((s) => setTimeout(s, 500));
      r.angka = await p.$$eval('#tool input[type=number]', (e) => e.map((x) => x.value)).catch(() => []);
      r.teks = await p.evaluate(() => [...document.querySelectorAll('[data-testid=text-result]')].map((e) => e.value).join('\n---\n') || document.querySelector('#hasil')?.innerText?.slice(0, 3000));
      r.tampil = await p.evaluate(() => document.querySelector('#tool')?.innerText.slice(0, 3000));
      const s = await p.$('#simpan:not([disabled])');
      if (s) {
        await s.evaluate((e) => e.click());
        await p.waitForFunction(() => window.__hasil.length > 0, { timeout: 20000 });
        for (const [i, h] of (await p.evaluate(() => Promise.all(window.__hasil.map(async (x) => { const a = new Uint8Array(await x.blob.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return { nama: x.nama, isi: btoa(s) }; })))).entries()) {
          const f = `${alat.replace(/\//g, '__')}__${i}${path.extname(h.nama)}`;
          fs.writeFileSync(path.join(OUT, f), Buffer.from(h.isi, 'base64'));
          r.hasil.push({ berkas: f, nama: h.nama });
        }
      }
      r.ok = true;
    }
    if (process.env.FOTO) await p.screenshot({ path: path.join(OUT, alat.replace(/\//g, '__') + '.png'), fullPage: true });
  } catch (e) {
    r.salah = String(e.message ?? e).slice(0, 300);
    r.layar = await p.evaluate(() => document.querySelector('.notistack-SnackbarContainer')?.innerText).catch(() => '');
    await p.screenshot({ path: path.join(OUT, 'GAGAL__' + alat.replace(/\//g, '__') + '.png') }).catch(() => {});
  }
  r.galat = p.galat.filter((g) => !/favicon|404/.test(g));
  r.ms = Date.now() - t0;
  laporan.push(r);
  fs.writeFileSync(path.join(OUT, 'laporan.json'), JSON.stringify({ laporan, luar: b.luar }, null, 1));
  console.log(r.ok ? 'ok  ' : 'GAGAL', alat, r.ms + 'ms', r.lebar > 360 ? `LEBAR ${r.lebar}` : '', r.salah ?? '', r.layar ?? '', r.galat.length ? '\n     ! ' + r.galat.slice(0, 2).join('\n     ! ') : '');
}
fs.writeFileSync(path.join(OUT, 'laporan.json'), JSON.stringify({ laporan, luar: b.luar }, null, 1));
console.log(`\n${laporan.filter((r) => r.ok).length}/${laporan.length} alat berhasil. Permintaan ke luar: ${b.luar.length}`, b.luar.slice(0, 5));
await b.tutup();
process.exit(laporan.every((r) => r.ok) && !b.luar.length ? 0 : 1);
