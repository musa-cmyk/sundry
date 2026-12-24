import { all, create, type MathJsInstance } from 'mathjs/number';
import { dwi } from '../tx';
import { siapkanRumus } from './angka';

const m = create(all, {}) as unknown as MathJsInstance;
const hitungAsli = m.evaluate!.bind(m);
// Hanya hitungan: pintu untuk mengubah atau memperluas mesinnya ditutup.
const tolak = () => { throw new Error('tidak tersedia'); };
m.import({ import: tolak, createUnit: tolak, evaluate: tolak, parse: tolak, simplify: tolak, derivative: tolak, resolve: tolak, reviver: tolak }, { override: true });

export function hitungRumus(tulisan: string, en?: boolean): number {
  if (tulisan.length > 1000) throw new Error(dwi('Rumusnya terlalu panjang.', 'The formula is too long.'));
  let h: unknown;
  try {
    h = hitungAsli(siapkanRumus(tulisan, en));
  } catch {
    throw new Error(dwi('Rumusnya belum bisa dibaca. Periksa kurung dan tandanya.', 'That formula could not be read. Check the brackets and signs.'));
  }
  if (typeof h === 'boolean') h = Number(h);
  if (typeof h !== 'number') throw new Error(dwi('Hasilnya bukan angka.', 'The result is not a number.'));
  if (!Number.isFinite(h)) throw new Error(dwi('Tidak bisa dibagi nol.', 'You cannot divide by zero.'));
  return Number(h.toPrecision(14));
}
