// Meringkas daftar pembuat perangkat (IEEE, lewat paket oui-data) menjadi nama saja: "Nama<TAB>awalan awalan ...".
import fs from 'node:fs';
import path from 'node:path';
const akar = path.resolve(import.meta.dirname, '../..');
const asal = JSON.parse(fs.readFileSync(path.join(akar, 'node_modules/oui-data/index.json'), 'utf8'));
const m = new Map();
for (const [k, v] of Object.entries(asal)) {
  const n = v.split('\n')[0].replace(/\s+/g, ' ').trim();
  if (!m.has(n)) m.set(n, []);
  m.get(n).push(k.toUpperCase());
}
const isi = [...m].sort(([a], [b]) => a.localeCompare(b, 'en')).map(([n, k]) => `${n}\t${k.sort().join(' ')}`).join('\n') + '\n';
fs.writeFileSync(path.join(akar, 'src/sundry/data/mac.txt'), isi);
console.log(m.size, 'pembuat,', Object.keys(asal).length, 'awalan,', (isi.length / 1e6).toFixed(2), 'MB');
