// Mengambil hanya ikon Phosphor yang disebut di kode, lalu menulis src/sundry/ikon.json.
import fs from 'node:fs';
import path from 'node:path';

const akar = path.resolve(import.meta.dirname, '../..');
const ph = JSON.parse(fs.readFileSync(path.join(akar, 'node_modules/@iconify-json/ph/icons.json'), 'utf8')).icons;
const dipakai = new Set(['puzzle-piece']);
const telusuri = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) telusuri(p);
    else if (/\.tsx?$/.test(e.name)) {
      const s = fs.readFileSync(p, 'utf8');
      for (const m of s.matchAll(/<Ikon\s[^>]*?nama=(?:"([\w-]+)"|\{([^}]*)\})/g))
        for (const n of (m[1] ?? m[2]).match(/[\w-]+/g) ?? []) if (ph[n]) dipakai.add(n);
      if (/sundry\/(katalog|daftarBaru)|ZonaPilih|form-pdf|home\/index/.test(p))
        for (const m of s.matchAll(/'([a-z][a-z0-9-]+)'/g)) if (ph[m[1]]) dipakai.add(m[1]);
      for (const m of s.matchAll(/ikon: '([\w-]+)'/g)) if (!ph[m[1]]) throw new Error('Ikon tidak ada: ' + m[1]);
    }
  }
};
telusuri(path.join(akar, 'src'));
const isi = Object.fromEntries([...dipakai].sort().map((n) => [n, ph[n].body]));
fs.writeFileSync(path.join(akar, 'src/sundry/ikon.json'), JSON.stringify(isi, null, 1) + '\n');
console.log(dipakai.size, 'ikon');
