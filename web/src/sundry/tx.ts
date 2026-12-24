import kamus from './kamus-id.json';
import kamusTambahan from './kamus-tambahan.json';

export type Bahasa = 'id' | 'en';

const daftar: Record<string, string> = { ...kamus, ...kamusTambahan };

/** Bahasa aplikasi. Bawaannya Indonesia; saat uji unit memakai teks asli (Inggris). */
export function bahasa(): Bahasa {
  if (import.meta.env?.MODE === 'test') return 'en';
  try {
    return localStorage.getItem('lang') === 'en' ? 'en' : 'id';
  } catch {
    return 'id';
  }
}

const aktif = bahasa();

/**
 * Menerjemahkan teks yang ditulis langsung di kode OmniTools. Kuncinya teks Inggris aslinya,
 * jadi teks yang belum ada di kamus tetap tampil dalam bahasa Inggris.
 * Mengganti bahasa memuat ulang halaman, sehingga aman dipakai di tingkat modul.
 */
export function tx(teks: string): string {
  return aktif === 'id' ? daftar[teks] ?? teks : teks;
}

/** Teks buatan Olahin sendiri: ditulis dua bahasa di tempat pemakaiannya. */
export const dwi = (id: string, en: string): string =>
  aktif === 'id' ? id : en;

/** Pesan kesalahan bebas (dari pustaka atau layanan) menjadi kalimat yang bisa dibaca. */
export function pesanGalat(galat: unknown): string {
  const asli =
    galat instanceof Error
      ? galat.message
      : typeof galat === 'string'
      ? galat
      : '';
  if (/memory|allocation|out of bounds|Array buffer/i.test(asli))
    return dwi(
      'Memori HP tidak cukup untuk berkas ini. Coba berkas yang lebih kecil.',
      'Not enough memory for this file. Try a smaller one.'
    );
  if (!asli || /^\s*(\[object|undefined)/.test(asli))
    return dwi(
      'Berkas ini tidak bisa diproses. Coba berkas lain.',
      'This file could not be processed. Try another one.'
    );
  return tx(asli);
}
