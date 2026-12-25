// Membuat src/sundry/data/emoji.json: emoji, nama, dan kata kunci Indonesia serta Inggris dari CLDR (Unicode-3.0).
// Jalankan lagi hanya kalau versi datanya diganti: node scripts/sundry/emoji.mjs
import fs from 'node:fs';
import path from 'node:path';

const akar = path.resolve(import.meta.dirname, '../..');
const baca = (p) => JSON.parse(fs.readFileSync(path.join(akar, 'node_modules', p), 'utf8'));
const cldr = (b) => baca(`cldr-annotations-full/annotations/${b}/annotations.json`).annotations.annotations;
const id = cldr('id'), en = cldr('en');
const grup = baca('unicode-emoji-json/data-by-group.json');
const isi = [];
let tanpa = 0;
for (const [g, k] of grup.entries())
  for (const e of k.emojis) {
    // Emoji yang lebih baru sering belum bisa digambar HP lama.
    if (Number(e.emoji_version) > 15) continue;
    const c = (x) => x[e.emoji] ?? x[e.emoji.replaceAll('\ufe0f', '')];
    const a = c(id), b = c(en);
    if (!a) tanpa++;
    isi.push([e.emoji, g, a?.tts?.[0] ?? e.name, [...new Set((a?.default ?? []).join(' ').split(' '))].join(' '), b?.tts?.[0] ?? e.name, [...new Set((b?.default ?? []).join(' ').split(' '))].join(' ')]);
  }
fs.mkdirSync(path.join(akar, 'src/sundry/data'), { recursive: true });
fs.writeFileSync(path.join(akar, 'src/sundry/data/emoji.json'), '[\n' + isi.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n');
console.log(isi.length, 'emoji,', tanpa, 'tanpa nama Indonesia. Kelompok:', grup.map((x) => x.name).join(' | '));
