import Color from 'color';
import namaCss from 'color-name';
import { dwi } from '../tx';

const ID: Record<string, string> = { merah: 'red', biru: 'blue', hijau: 'green', kuning: 'yellow', hitam: 'black', putih: 'white', abu: 'gray', 'abu-abu': 'gray', jingga: 'orange', oranye: 'orange', ungu: 'purple', cokelat: 'brown', coklat: 'brown', 'merah muda': 'pink', emas: 'gold', perak: 'silver', 'biru muda': 'lightblue', 'biru tua': 'darkblue', 'hijau muda': 'lightgreen', 'hijau tua': 'darkgreen', nila: 'indigo', toska: 'turquoise' };
const bulat = (n: number) => Math.round(n);

export function bacaWarna(s: string): [number, number, number] {
  const b = s.trim().toLowerCase();
  const gagal = () => new Error(dwi('Warnanya belum dikenali. Contoh: #2747C7, rgb(39, 71, 199), atau biru.', 'That colour is not recognised. Example: #2747C7, rgb(39, 71, 199) or blue.'));
  const cmyk = b.match(/^cmyk\(\s*([\d.]+)%?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?\s*\)$/);
  if (cmyk) {
    const [c, m, y, k] = cmyk.slice(1).map((x) => Number(x) / 100);
    if ([c, m, y, k].some((x) => !(x <= 1))) throw gagal();
    return [c, m, y].map((x) => bulat(255 * (1 - x) * (1 - k))) as [number, number, number];
  }
  if (!b) throw gagal();
  try {
    const w = Color(ID[b] ?? (/^[0-9a-f]{3}([0-9a-f]{3})?$/.test(b) ? '#' + b : /^\d+\s*[, ]\s*\d+\s*[, ]\s*\d+$/.test(b) ? `rgb(${b.split(/[\s,]+/).join(',')})` : b));
    return w.rgb().array().slice(0, 3).map(bulat) as [number, number, number];
  } catch {
    throw gagal();
  }
}
/** Nama CSS terdekat, dihitung dengan jarak warna "redmean". */
export function namaWarna([r, g, b]: [number, number, number]): { nama: string; tepat: boolean } {
  let baik = '', d = Infinity;
  for (const [n, [R, G, B]] of Object.entries(namaCss as Record<string, [number, number, number]>)) {
    const m = (r + R) / 2, x = (2 + m / 256) * (r - R) ** 2 + 4 * (g - G) ** 2 + (2 + (255 - m) / 256) * (b - B) ** 2;
    if (x < d) { d = x; baik = n; }
  }
  return { nama: baik, tepat: d === 0 };
}
export function bentukWarna(rgb: [number, number, number]): [string, string][] {
  const [r, g, b] = rgb, w = Color.rgb(rgb);
  const [h, s, l] = w.hsl().array().map(bulat);
  const k = 1 - Math.max(r, g, b) / 255;
  const [c, m, y] = [r, g, b].map((x) => (k === 1 ? 0 : bulat(((1 - x / 255 - k) / (1 - k)) * 100)));
  const n = namaWarna(rgb);
  return [
    ['HEX', '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase()],
    ['RGB', `rgb(${r}, ${g}, ${b})`], ['HSL', `hsl(${h}, ${s}%, ${l}%)`], ['CMYK', `cmyk(${c}%, ${m}%, ${y}%, ${bulat(k * 100)}%)`],
    [n.tepat ? dwi('Nama CSS', 'CSS name') : dwi('Nama CSS terdekat', 'Closest CSS name'), n.nama]
  ];
}
