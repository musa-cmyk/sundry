import { useEffect } from 'react';
import type { BerkasKiriman } from './native';

/** Berkas atau teks yang dikirim dari menu Bagikan aplikasi lain, menunggu alat dibuka. */
interface Kiriman {
  berkas: BerkasKiriman[];
  teks?: string;
}

let kiriman: Kiriman | null = null;
const pendengar = new Set<() => void>();

export const lihatKiriman = () => kiriman;
export function terimaKiriman(k: Kiriman | null) {
  kiriman = k;
  pendengar.forEach((f) => f());
}
export const saatKiriman = (f: () => void) => {
  pendengar.add(f);
  return () => void pendengar.delete(f);
};

const ambil = async (b: BerkasKiriman): Promise<File> => {
  const r = await fetch(b.url);
  if (!r.ok) throw new Error('kiriman');
  return new File([await r.blob()], b.nama, { type: b.mime });
};

/** Masukan berkas memakai ini supaya kiriman langsung terisi begitu alatnya dibuka. */
export function useKirimanBerkas(
  cocok: (nama: string, mime: string) => boolean,
  pakai: (files: File[]) => void,
  banyak = false
) {
  useEffect(() => {
    const ada = kiriman?.berkas.filter((b) => cocok(b.nama, b.mime)) ?? [];
    if (!ada.length) return;
    terimaKiriman(null);
    void Promise.all((banyak ? ada : ada.slice(0, 1)).map(ambil))
      .then(pakai)
      .catch(() => {});
    // Hanya sekali, saat alat dibuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export function useKirimanTeks(pakai: (teks: string) => void) {
  useEffect(() => {
    if (!kiriman) return;
    const { teks, berkas } = kiriman;
    if (teks) {
      terimaKiriman(null);
      pakai(teks);
    } else if (berkas[0] && berkas[0].ukuran < 20 * 1024 * 1024) {
      terimaKiriman(null);
      void ambil(berkas[0])
        .then((f) => f.text())
        .then(pakai)
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
