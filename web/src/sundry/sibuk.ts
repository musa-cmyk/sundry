import { useSyncExternalStore } from 'react';
import { panggil } from './native';

/** Pekerjaan berat yang sedang berjalan (FFmpeg): dipakai lembar kemajuan dan tombol Batalkan. */
interface Sibuk {
  persen: number | null;
  batal: (() => void) | null;
}
let keadaan: Sibuk | null = null;
const pendengar = new Set<() => void>();
export function aturSibuk(s: Sibuk | null) {
  // Layar dijaga tetap menyala selama video diproses, karena HP yang tidur bisa menghentikannya.
  if (!!s !== !!keadaan) void panggil('sibuk', { ya: !!s });
  keadaan = s;
  pendengar.forEach((f) => f());
}
export const lihatSibuk = () => keadaan;
export const useSibuk = () =>
  useSyncExternalStore(
    (f) => {
      pendengar.add(f);
      return () => pendengar.delete(f);
    },
    () => keadaan
  );
export class Dibatalkan extends Error {}
