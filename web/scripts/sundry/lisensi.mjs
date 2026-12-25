// Membuat THIRD_PARTY_LICENSES.txt dan lisensi.json, dan menggagalkan build kalau ada lisensi yang belum disetujui.
// Pakai --sebar <berkas json> untuk menggabungkan daftar pustaka Android (lihat android/app/build.gradle.kts).
import fs from 'node:fs';
import path from 'node:path';

const akar = path.resolve(import.meta.dirname, '../..');
const repo = path.resolve(akar, '..');

/** Lisensi yang boleh digabung dengan GPL-3.0-or-later. Tambah hanya setelah diperiksa. */
const DISETUJUI = new Set([
  'MIT', 'ISC', '0BSD', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', 'Unlicense', 'CC0-1.0', 'Zlib', 'BlueOak-1.0.0',
  'MPL-2.0', 'OFL-1.1', 'LGPL-3.0', 'GPL-2.0-or-later', 'GPL-3.0-or-later', 'Python-2.0', 'WTFPL', 'MIT-0',
  // Lisensi bebas dari Unicode, disetujui FSF untuk digabung dengan GPL. Dipakai untuk data emoji.
  'Unicode-3.0'
]);
/** Paket yang package.json-nya kosong atau tidak baku. Isinya sudah dibaca di berkas LICENSE paketnya. */
const DIPERIKSA = {
  'exif-parser': 'MIT', // LICENSE.md: The MIT License, Bruno Windels, Daniel Leinich
  '@embedpdf/plugin-form': 'MIT', // LICENSE: MIT License, CloudPDF
  'dom-walk': 'MIT',
  rgbcolor: 'MIT'
};
/** Hanya dipakai saat membangun atau menguji, atau oleh perintah terminal bawaan paketnya (argparse di markdown-it). Tidak ikut di dalam APK. */
const TIDAK_IKUT = /^(@types\/|type-fest$|typescript$|vite$|vitest$|argparse$)/;

const urai = (teks) => {
  const t = String(teks).replace(/[()]/g, '').trim();
  if (/ OR /.test(t)) return t.split(' OR ').some((x) => urai(x));
  return t.split(' AND ').every((x) => DISETUJUI.has(x.trim()));
};
const kunci = JSON.parse(fs.readFileSync(path.join(akar, 'package-lock.json'), 'utf8')).packages;
const daftar = new Map();
const salah = [];

for (const [jalur, info] of Object.entries(kunci)) {
  if (!jalur || info.dev || info.optional && !fs.existsSync(path.join(akar, jalur))) continue;
  const dir = path.join(akar, jalur);
  if (!fs.existsSync(path.join(dir, 'package.json'))) continue;
  const p = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const nama = p.name ?? jalur.split('node_modules/').pop();
  if (TIDAK_IKUT.test(nama)) continue;
  let l = DIPERIKSA[nama] ?? (typeof p.license === 'object' ? p.license?.type : p.license);
  if (!l && Array.isArray(p.licenses)) l = p.licenses.map((x) => x.type ?? x).join(' OR ');
  if (!l || !urai(l)) {
    salah.push(`${nama}@${p.version}: ${l ?? 'tidak dicantumkan'}`);
    continue;
  }
  const berkas = fs.readdirSync(dir).filter((f) => /^(licen[cs]e|copying|notice|copyright|feel-free)/i.test(f) && fs.statSync(path.join(dir, f)).isFile());
  const teks = berkas.map((f) => fs.readFileSync(path.join(dir, f), 'utf8').trim()).join('\n\n');
  const pembuat = typeof p.author === 'string' ? p.author : p.author?.name ?? '';
  const repoUrl = (typeof p.repository === 'string' ? p.repository : p.repository?.url ?? p.homepage ?? '').replace(/^git\+|\.git$/g, '').replace(/^git:/, 'https:');
  daftar.set(`${nama}@${p.version}`, { nama, versi: p.version, lisensi: l, situs: repoUrl, teks: teks || `${nama}\nLisensi: ${l}\n${pembuat ? 'Pembuat: ' + pembuat.replace(/<[^>]*>/g, '').trim() : ''}` });
}

// Komponen yang bukan paket npm biasa
for (const t of JSON.parse(fs.readFileSync(path.join(akar, 'scripts/sundry/komponen.json'), 'utf8'))) {
  if (!urai(t.lisensi)) salah.push(`${t.nama}: ${t.lisensi}`);
  daftar.set('!' + t.nama, { ...t, teks: [t.pengantar, t.berkas && fs.readFileSync(path.join(repo, t.berkas), 'utf8').trim(), t.teks].filter(Boolean).join('\n\n') });
}
const i = process.argv.indexOf('--sebar');
if (i > 0) for (const t of JSON.parse(fs.readFileSync(process.argv[i + 1], 'utf8'))) {
  if (!urai(t.lisensi)) salah.push(`${t.nama}: ${t.lisensi}`);
  daftar.set('~' + t.nama, t);
}

const rakitan = path.join(akar, 'dist/assets');
if (fs.existsSync(rakitan) && fs.readdirSync(rakitan).some((f) => f.endsWith('.js') && fs.readFileSync(path.join(rakitan, f), 'utf8').includes('ArgumentParser')))
  salah.push('argparse ikut terbungkus di dalam APK: PSF-2.0');

if (salah.length) {
  console.error('\nLISENSI BELUM DISETUJUI:\n  ' + salah.join('\n  ') + '\nPeriksa dulu, lalu ganti paketnya atau tambahkan di scripts/sundry/lisensi.mjs.\n');
  process.exit(1);
}

const urut = [...daftar.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
const garis = '='.repeat(88);
const teks = [
  'LISENSI KOMPONEN PIHAK KETIGA / THIRD-PARTY LICENSES',
  'Olahin: https://github.com/musa-cmyk/sundry',
  'Kode sumber komponen GPL dan LGPL: lihat SUMBER.md di repo Olahin.',
  '', ...urut.map((x) => `${garis}\n${x.nama}${x.versi ? ' ' + x.versi : ''}\nLisensi: ${x.lisensi}\n${x.situs ?? ''}\n${garis}\n\n${x.teks}\n`)
].join('\n');
fs.writeFileSync(path.join(repo, 'THIRD_PARTY_LICENSES.txt'), teks);
if (fs.existsSync(path.join(akar, 'dist'))) fs.writeFileSync(path.join(akar, 'dist/THIRD_PARTY_LICENSES.txt'), teks);
const hitung = {};
for (const x of urut) hitung[x.lisensi] = (hitung[x.lisensi] ?? 0) + 1;
console.log(`${urut.length} komponen, semua disetujui:`, hitung);
