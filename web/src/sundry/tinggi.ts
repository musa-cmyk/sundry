/**
 * Kotak yang tingginya menyesuaikan isi harus mengukur seluruh teks di setiap ketikan, jadi untuk teks panjang tingginya dibuat tetap.
 * Kata raksasa tanpa spasi (misalnya kode Base64) dipotong di huruf mana pun, karena mencari tempat potongnya sangat lambat.
 */
export function tinggiKotak(teks: string | undefined, min: number, maks: number) {
  if (!teks || teks.length <= 5_000) return { minRows: min, maxRows: maks };
  return { rows: Math.min(maks, 12), ...(/\S{2000}/.test(teks) ? { sx: { '& textarea': { wordBreak: 'break-all' } } } : {}) };
}
