import { bahasa, dwi } from '../tx';

/** Membaca angka yang diketik orang. Indonesia: 150.000 dan 12,5. Inggris: 150,000 dan 12.5. */
export function bacaAngka(s: string, en = bahasa() === 'en'): number {
  let b = s.replace(/[\s\u00a0]|Rp/gi, '');
  if (en) b = b.replace(/,/g, '');
  else if (b.includes(',') || /^[-+]?[1-9]\d{0,2}(\.\d{3})+$/.test(b)) b = b.replace(/\./g, '').replace(',', '.');
  return b.length < 40 && /^[-+]?(\d+\.?\d*|\.\d+)$/.test(b) ? Number(b) : NaN;
}
export const tulisAngka = (n: number, desimal = 2) =>
  new Intl.NumberFormat(bahasa() === 'en' ? 'en' : 'id', { maximumFractionDigits: desimal }).format(Object.is(n, -0) ? 0 : n);

// ---------------------------------------------------------------- suhu
export type Suhu = 'C' | 'F' | 'K' | 'R';
export const SUHU: [Suhu, string, string][] = [['C', 'Celsius', '°C'], ['F', 'Fahrenheit', '°F'], ['K', 'Kelvin', 'K'], ['R', dwi('Reamur', 'Réaumur'), '°R']];
const keC: Record<Suhu, (n: number) => number> = { C: (n) => n, F: (n) => ((n - 32) * 5) / 9, K: (n) => n - 273.15, R: (n) => n * 1.25 };
const dariC: Record<Suhu, (n: number) => number> = { C: (n) => n, F: (n) => (n * 9) / 5 + 32, K: (n) => n + 273.15, R: (n) => n * 0.8 };
export function ubahSuhu(n: number, dari: Suhu): Record<Suhu, number> {
  const c = keC[dari](n);
  if (c < -273.15 - 1e-9) throw new Error(dwi('Tidak ada suhu yang lebih dingin dari −273,15 °C.', 'Nothing can be colder than −273.15 °C.'));
  return Object.fromEntries(SUHU.map(([s]) => [s, Number(dariC[s](c).toFixed(6))])) as Record<Suhu, number>;
}

// ---------------------------------------------------------------- Romawi
const ROMAWI: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export function keRomawi(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) throw new Error(dwi('Angka Romawi hanya ada untuk 1 sampai 3.999.', 'Roman numerals only cover 1 to 3,999.'));
  let s = '';
  for (const [v, r] of ROMAWI) while (n >= v) { s += r; n -= v; }
  return s;
}
export function dariRomawi(s: string): number {
  const r = s.trim().toUpperCase();
  let n = 0, i = 0;
  for (const [v, h] of ROMAWI) while (r.startsWith(h, i)) { n += v; i += h.length; }
  // Ditulis ulang supaya bentuk yang keliru seperti IIII atau VX ditolak.
  if (!r || i !== r.length || n > 3999 || keRomawi(n) !== r) throw new Error(dwi(`"${s.trim().slice(0, 40)}" bukan angka Romawi yang benar.`, `"${s.trim().slice(0, 40)}" is not a valid Roman numeral.`));
  return n;
}

// ---------------------------------------------------------------- basis
const DIGIT = '0123456789abcdefghijklmnopqrstuvwxyz';
export function bacaBasis(s: string, basis: number): bigint {
  let b = s.trim().toLowerCase().replace(/[\s_]/g, '');
  const minus = b.startsWith('-');
  if (minus) b = b.slice(1);
  const awalan = ({ 2: '0b', 8: '0o', 16: '0x' } as Record<number, string>)[basis];
  if (awalan && b.startsWith(awalan)) b = b.slice(2);
  if (!b) throw new Error(dwi('Tulis angkanya dulu.', 'Type a number first.'));
  let n = 0n;
  for (const c of b) {
    const d = DIGIT.indexOf(c);
    if (d < 0 || d >= basis) throw new Error(dwi(`"${c}" tidak ada di basis ${basis}.`, `"${c}" does not exist in base ${basis}.`));
    n = n * BigInt(basis) + BigInt(d);
  }
  return minus ? -n : n;
}
export const tulisBasis = (n: bigint, basis: number) => n.toString(basis).toUpperCase();

// ---------------------------------------------------------------- rumus
/** Mengubah tulisan sehari-hari menjadi rumus yang dipahami mathjs. */
export function siapkanRumus(s: string, en = bahasa() === 'en'): string {
  let r = s.replace(/[×·]/g, '*').replace(/[÷:]/g, '/').replace(/[−–]/g, '-').replace(/π/g, 'pi').replace(/√\s*(\d+(?:[.,]\d+)*|pi)/g, 'sqrt($1)').replace(/√/g, 'sqrt')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/(\d)\s*[xX]\s*(?=[\d(.])/g, '$1*').replace(/\)\s*[xX]\s*(?=[\d(.])/g, ')*').replace(/\*\*/g, '^').replace(/Rp\.?\s*/gi, '');
  if (en) return r.replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
  r = r.replace(/(?<![\d.,])[1-9]\d{0,2}(?:\.\d{3})+(?![\d.])/g, (x) => x.replace(/\./g, ''));
  // Di dalam fungsi, pemisah nilainya titik koma: max(1,5; 2).
  return r.replace(/(\d),(?=\d)/g, '$1.').replace(/;/g, ',');
}
