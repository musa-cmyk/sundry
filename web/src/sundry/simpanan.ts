/** Favorit dan riwayat singkat, hanya di HP ini. */
const baca = (k: string): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(k) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
const tulis = (k: string, v: string[]) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* penyimpanan penuh atau dimatikan: tidak apa-apa */
  }
};
export const favorit = () => baca('favorit');
export const adalahFavorit = (j: string) => favorit().includes(j);
export const gantiFavorit = (j: string) => {
  const f = favorit();
  tulis('favorit', f.includes(j) ? f.filter((x) => x !== j) : [j, ...f]);
};
export const terakhir = () => baca('terakhir');
export const catatPakai = (j: string) =>
  tulis('terakhir', [j, ...terakhir().filter((x) => x !== j)].slice(0, 6));
