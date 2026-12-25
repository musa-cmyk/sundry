/** Izin berkas Linux (chmod). Angka 0 sampai 4095. */
import { dwi } from '../tx';
export const hurufIzin = (n: number) => {
  const c = Array.from({ length: 9 }, (_, i) => (n & (256 >> i) ? 'rwx'[i % 3] : '-'));
  for (const [bit, i, h] of [[2048, 2, 's'], [1024, 5, 's'], [512, 8, 't']] as const) if (n & bit) c[i] = c[i] === 'x' ? h : h.toUpperCase();
  return c.join('');
};
export const angkaIzin = (n: number) => n.toString(8).padStart(3, '0');
export function bacaIzin(s: string): number {
  const t = s.trim().replace(/^chmod\s+/, '').split(/\s+/)[0] ?? '';
  if (/^[0-7]{3,4}$/.test(t)) return parseInt(t, 8);
  const h = /^[-dlbcps]?([r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-])[.+@]?$/.exec(t)?.[1];
  if (!h) throw new Error(dwi('Tulis tiga angka 0 sampai 7, misalnya 755, atau bentuk hurufnya, misalnya rwxr-xr-x.', 'Write three digits from 0 to 7, such as 755, or the letters, such as rwxr-xr-x.'));
  let n = 0;
  [...h].forEach((c, i) => { if (/[rwxst]/.test(c)) n |= 256 >> i; });
  if (/s/i.test(h[2])) n |= 2048; if (/s/i.test(h[5])) n |= 1024; if (/t/i.test(h[8])) n |= 512;
  return n;
}
