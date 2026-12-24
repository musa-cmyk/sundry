import type { TFunction } from 'i18next';
import { ALAT, KATEGORI, type Alat } from './katalog';

/**
 * Pencarian yang memahami kalimat biasa. Gagasannya dari Pustaka Repo
 * (src/scripts/sinonim.js dan peringkat.js): kata umum dibuang, imbuhan dilepas,
 * dan alat yang memuat paling banyak kata didahulukan.
 */
const UMUM = new Set(
  ('aku saya kami kita mau ingin pengen pingin butuh perlu bisa tolong cara gimana bagaimana untuk buat bikin agar supaya biar yang dan atau di ke dari dengan pakai pake jadi menjadi ini itu nya sih dong ya apa apakah ada alat aplikasi file berkas dokumennya satu sebuah beberapa secara lebih sangat banget lagi saja aja ' +
    'i want to need how can a an the my please make for of in into with from and or is it this that some tool app me be').split(' ')
);

const PADANAN: Record<string, string> = {
  hp: 'ponsel', pict: 'gambar', picture: 'gambar', photo: 'foto', image: 'gambar',
  photos: 'foto', images: 'gambar', pas: 'latar', bg: 'latar', background: 'latar',
  shrink: 'kecil', smaller: 'kecil', reduce: 'kecil', compress: 'kompres',
  enlarge: 'besar', cut: 'potong', trim: 'potong', merge: 'gabung', combine: 'gabung',
  join: 'gabung', split: 'pisah', convert: 'ubah', change: 'ganti', song: 'lagu',
  music: 'lagu', sound: 'suara', voice: 'suara', word: 'kata', words: 'kata',
  count: 'hitung', password: 'sandi', lock: 'kunci', sign: 'tanda', signature: 'tangan',
  rotate: 'putar', flip: 'balik', random: 'acak', shuffle: 'acak', sort: 'urut',
  age: 'umur', date: 'tanggal', remove: 'hapus', delete: 'hapus', kompress: 'kompres',
  compres: 'kompres', poto: 'foto', gede: 'besar', gedein: 'besar', kecilin: 'kecil',
  gambarnya: 'gambar', nyatuin: 'satu', satuin: 'satukan', motong: 'potong',
  ngedit: 'edit', ngubah: 'ubah', ngitung: 'hitung', ngunci: 'kunci', jpeg: 'jpg',
  ttd: 'ttd', gabungin: 'gabung', pisahin: 'pisah', hilangin: 'hilang', apus: 'hapus',
  apusin: 'hapus', mp3: 'mp3', kompresin: 'kompres', puter: 'putar', urutin: 'urut'
};

const rata = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Bentuk-bentuk kata setelah imbuhan Indonesia dilepas: "mengecilkan" -> "kecil". */
export function akar(kata: string): string[] {
  const hasil = new Set([kata]);
  let dasar = [kata];
  const tanpaAkhir = kata.replace(/(nya|kan|in|an|i)$/, '');
  if (tanpaAkhir.length >= 4) dasar.push(tanpaAkhir);
  for (const k of dasar) {
    const aturan: [RegExp, string[]][] = [
      [/^meng(?=.)/, ['', 'k']], [/^meny(?=.)/, ['s']], [/^mem(?=.)/, ['', 'p']],
      [/^men(?=.)/, ['', 't']], [/^me(?=[lrwymn])/, ['']], [/^peng(?=.)/, ['', 'k']],
      [/^pem(?=.)/, ['', 'p']], [/^pen(?=.)/, ['', 't']], [/^per(?=.)/, ['']],
      [/^memper(?=.)/, ['']], [/^di(?=.{4})/, ['']], [/^ter(?=.{4})/, ['']],
      [/^ber(?=.{4})/, ['']], [/^pe(?=[lrw])/, ['']], [/^nge?(?=.{4})/, ['', 'k']]
    ];
    for (const [re, ganti] of aturan)
      if (re.test(k)) for (const g of ganti) hasil.add(k.replace(re, g));
    hasil.add(k);
  }
  return [...hasil].filter((k) => k.length >= 2);
}

const beda1 = (a: string, b: string): boolean => {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const sa = a.slice(i), sb = b.slice(i);
  return sa.slice(1) === sb || sb.slice(1) === sa || sa.slice(1) === sb.slice(1);
};

interface Indeks { alat: Alat; nama: string[]; kata: string[]; arti: string[] }
let indeks: Indeks[] | null = null;

const buatIndeks = (t: TFunction): Indeks[] =>
  ALAT.map((alat) => {
    const s = (k: string) => rata(String(t(k as never))).split(' ');
    const kat = KATEGORI.find((k) => k.id === alat.kategori)!;
    return {
      alat,
      nama: s(alat.asli.name),
      kata: [
        ...alat.kata.split(' '),
        ...alat.asli.keywords.flatMap((k) => rata(k).split(' ')),
        ...rata(kat.nama.join(' ')).split(' ')
      ],
      arti: s(alat.asli.shortDescription)
    };
  });

const cocok = (daftar: string[], bentuk: string[]): number => {
  let n = 0;
  for (const b of bentuk)
    for (const d of daftar) {
      if (d === b) return 1;
      if (b.length >= 3 && d.startsWith(b)) n = Math.max(n, 0.75);
      else if (d.length >= 4 && b.startsWith(d)) n = Math.max(n, 0.7);
    }
  return n;
};

export function cari(kalimat: string, t: TFunction): Alat[] {
  indeks ??= buatIndeks(t);
  const semua = rata(kalimat).split(' ').filter(Boolean);
  let kata = semua.filter((k) => !UMUM.has(k));
  if (!kata.length) kata = semua;
  if (!kata.length) return [];
  const konsep = kata.map((k) => {
    const p = PADANAN[k];
    return [...akar(k), ...(p ? [p] : [])];
  });
  const nilai = (longgar: boolean) =>
    indeks!
      .map((x) => {
        let total = 0, kena = 0;
        for (const b of konsep) {
          let n = Math.max(
            cocok(x.nama, b) * 3,
            cocok(x.kata, b) * 2.6,
            cocok(x.arti, b) * 1
          );
          if (!n && longgar)
            n = [...x.nama, ...x.kata].some((d) =>
              b.some((k) => k.length >= 4 && d.length >= 4 && beda1(d, k))
            ) ? 1.2 : 0;
          if (n) kena++;
          total += n;
        }
        return { alat: x.alat, kena, nilai: total + kena * 4 };
      })
      .filter((x) => x.kena);
  let h = nilai(false);
  if (!h.some((x) => x.kena === konsep.length)) h = nilai(true);
  const terbanyak = Math.max(0, ...h.map((x) => x.kena));
  // Satu kata yang meleset boleh, tetapi hasil yang jauh kurang cocok hanya mengganggu.
  return h
    .filter((x) => x.kena >= terbanyak)
    .sort((a, b) => b.nilai - a.nilai || ALAT.indexOf(a.alat) - ALAT.indexOf(b.alat))
    .map((x) => x.alat);
}
