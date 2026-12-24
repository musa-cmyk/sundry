import { dwi } from '../tx';
import { acakBulat } from './acak';

// ---------------------------------------------------------------- gaya huruf
const kataKata = (s: string) =>
  s.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').replace(/(\p{N})(\p{Lu}\p{Ll})/gu, '$1 $2').replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, '$1 $2').match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const besar = (k: string) => { const [a = '', ...s] = [...k]; return a.toUpperCase() + s.join('').toLowerCase(); };
const gabung = (p: string, f: (k: string, i: number) => string) => (s: string) => s.split('\n').map((b) => kataKata(b).map(f).join(p)).join('\n');
const kecil = (k: string) => k.toLowerCase();
export const GAYA: [string, string, (s: string) => string][] = [
  ['Huruf Besar Tiap Kata', 'Capital Each Word', (s) => s.replace(/[\p{L}\p{M}\p{N}'’]+/gu, besar)],
  ['Huruf besar di awal kalimat', 'Sentence case', (s) => s.toLowerCase().replace(/(^|[.!?]\s+|\n\s*)(\p{L})/gu, (_, a, b) => a + b.toUpperCase())],
  ['HURUF BESAR SEMUA', 'ALL CAPITALS', (s) => s.toUpperCase()],
  ['huruf kecil semua', 'all lowercase', (s) => s.toLowerCase()],
  ['camelCase', 'camelCase', gabung('', (k, i) => (i ? besar(k) : kecil(k)))],
  ['PascalCase', 'PascalCase', gabung('', besar)],
  ['snake_case', 'snake_case', gabung('_', kecil)],
  ['CONSTANT_CASE', 'CONSTANT_CASE', gabung('_', (k) => k.toUpperCase())],
  ['kebab-case', 'kebab-case', gabung('-', kecil)],
  ['dot.case', 'dot.case', gabung('.', kecil)]
];

// ---------------------------------------------------------------- ejaan radio (abjad ICAO)
const RADIO = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
const ANGKA_ID = 'nol satu dua tiga empat lima enam tujuh delapan sembilan'.split(' ');
const ANGKA_EN = 'Zero One Two Three Four Five Six Seven Eight Nine'.split(' ');
export function ejaRadio(s: string, en: boolean): [string, string][] {
  return [...s.normalize('NFD').replace(/\p{M}/gu, '')].filter((c) => /\S/.test(c)).map((c) => {
    const i = c.toUpperCase().charCodeAt(0) - 65;
    if (i >= 0 && i < 26) return [c.toUpperCase(), RADIO[i]];
    if (/[0-9]/.test(c)) return [c, (en ? ANGKA_EN : ANGKA_ID)[+c]];
    const t: Record<string, [string, string]> = { '-': ['strip', 'dash'], '.': ['titik', 'dot'], '@': ['at', 'at'], '/': ['garis miring', 'slash'], _: ['garis bawah', 'underscore'] };
    return [c, t[c]?.[en ? 1 : 0] ?? c];
  });
}

// ---------------------------------------------------------------- biner
export const keBiner = (s: string) => Array.from(new TextEncoder().encode(s), (b) => b.toString(2).padStart(8, '0')).join(' ');
export function dariBiner(s: string): string {
  const b = s.replace(/\s+/g, '');
  if (!/^[01]*$/.test(b)) throw new Error(dwi('Kode biner hanya berisi 0 dan 1.', 'Binary only contains 0 and 1.'));
  if (b.length % 8) throw new Error(dwi(`Panjangnya harus kelipatan 8 angka, ini ${b.length}.`, `The length must be a multiple of 8, this is ${b.length}.`));
  const a = Uint8Array.from(b.match(/.{8}/g) ?? [], (x) => parseInt(x, 2));
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(a);
  } catch {
    throw new Error(dwi('Kode ini bukan teks.', 'This code is not text.'));
  }
}

// ---------------------------------------------------------------- morse
const MORSE: Record<string, string> = Object.fromEntries(
  ('A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--.. ' +
    '0----- 1.---- 2..--- 3...-- 4....- 5..... 6-.... 7--... 8---.. 9----.').split(' ').map((x) => [x.slice(1), x[0]])
);
Object.assign(MORSE, { '.-.-.-': '.', '--..--': ',', '..--..': '?', '-.-.--': '!', '-..-.': '/', '.--.-.': '@', '-....-': '-', '---...': ':', '-...-': '=', '.-.-.': '+', '.----.': "'", '.-..-.': '"', '-.--.': '(', '-.--.-': ')' });
export function dariMorse(s: string, titik = '.', garis = '-'): string {
  const b = s.replaceAll(titik || '.', '.').replaceAll(garis || '-', '-').replace(/[•·]/g, '.').replace(/[–—−_]/g, '-').trim();
  if (!b) return '';
  return b.split('\n').map((x) => x.trim().split(/\s*[/|]\s*|\s{3,}/).map((k) => k.split(/\s+/).filter(Boolean).map((h) => MORSE[h] ?? '\ufffd').join('')).join(' ')).join('\n');
}

// ---------------------------------------------------------------- teks contoh
// Kalimat karangan sendiri, bebas dipakai.
const ID = `Pagi itu halaman sekolah masih basah oleh sisa hujan semalam.|Ibu menata kue di atas meja sambil menunggu tamu datang.|Perahu kecil itu melaju pelan melewati deretan rumah panggung.|Seekor kucing tidur di dekat jendela tanpa menghiraukan suara jalan.|Setiap sore anak-anak bermain layang-layang di tanah lapang.|Kopi di warung ujung gang selalu habis sebelum tengah hari.|Kakek menyimpan surat lama di dalam kaleng biskuit berwarna merah.|Kereta terakhir berangkat tepat ketika lampu kota mulai menyala.|Petani memeriksa saluran air sebelum matahari benar-benar tinggi.|Di perpustakaan kecil itu tersimpan ratusan buku cerita daerah.|Angin laut membawa aroma garam sampai ke teras rumah.|Mereka sepakat berangkat lebih awal supaya tidak terjebak macet.|Tukang kayu itu mengukur dua kali sebelum memotong papan.|Pasar menjadi ramai begitu truk sayur tiba dari pegunungan.|Hujan turun lebih lama daripada yang diperkirakan semua orang.|Guru meminta setiap kelompok menceritakan hasil pengamatannya.|Jalan setapak itu berakhir di tepi danau yang tenang.|Adik menggambar peta harta karun di belakang buku tulisnya.|Lampu minyak di sudut ruangan menyala redup sepanjang malam.|Rapat selesai lebih cepat karena semua orang sudah membaca catatannya.|Bibi menanam cabai dan tomat di dalam ember bekas.|Suara gamelan terdengar samar dari balai desa.|Sopir bus itu hafal nama hampir semua penumpangnya.|Kami menunggu di bawah pohon mangga sampai panas mereda.`.split('|');
// Potongan "De finibus bonorum et malorum" karya Cicero, 45 SM (milik umum).
const LATIN = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');
export function teksContoh(jenis: 'id' | 'latin', paragraf: number, kalimat: number): string {
  let sisa: string[] = [];
  const ambilId = () => {
    if (!sisa.length) sisa = [...ID];
    return sisa.splice(acakBulat(sisa.length), 1)[0];
  };
  const ambilLatin = (awal: boolean) => {
    const k = awal ? LATIN.slice(0, 8) : Array.from({ length: 6 + acakBulat(8) }, () => LATIN[acakBulat(LATIN.length)]);
    return besar(k[0]) + (k.length > 1 ? ' ' + k.slice(1).join(' ') : '') + '.';
  };
  return Array.from({ length: paragraf }, (_, p) => Array.from({ length: kalimat }, (_, i) => (jenis === 'id' ? ambilId() : ambilLatin(!p && !i))).join(' ')).join('\n\n');
}

// ---------------------------------------------------------------- Outlook Safelinks
export function bukaSafelinks(s: string): { asli: string; situs: string }[] {
  const h: { asli: string; situs: string }[] = [];
  for (const u of s.match(/https?:\/\/[^\s<>"']+/gi) ?? []) {
    try {
      const a = new URL(u.replaceAll('&amp;', '&'));
      if (!/(^|\.)safelinks\.protection\.(outlook\.com|office365\.us|partner\.outlook\.cn)$/i.test(a.hostname)) continue;
      const b = new URL(a.searchParams.get('url') ?? '');
      if (/^(https?|mailto):$/.test(b.protocol)) h.push({ asli: b.href, situs: b.hostname || b.pathname });
    } catch { /* bukan link yang utuh */ }
  }
  return h;
}
