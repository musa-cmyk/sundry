import { useEffect, useState } from 'react';
import type { JawabBerat, TugasBerat } from './alat/berat.worker';
import { dwi } from './tx';

/** Mengerjakan tugas berat di belakang layar dan menghentikannya kalau terlalu lama, supaya aplikasinya tidak macet. */
export function usePekerja<T>(tugas: TugasBerat | null, batas = 4000): { hasil: T | null; galat: string; sibuk: boolean } {
  const [h, setH] = useState<{ hasil: T | null; galat: string; sibuk: boolean }>({ hasil: null, galat: '', sibuk: false });
  const kunci = JSON.stringify(tugas);
  useEffect(() => {
    if (!tugas) return setH({ hasil: null, galat: '', sibuk: false });
    setH((x) => ({ ...x, sibuk: true }));
    let p: Worker | undefined, habis = 0;
    // Menunggu sebentar supaya tidak bekerja di setiap ketukan huruf.
    const mulai = window.setTimeout(() => {
      p = new Worker(new URL('./alat/berat.worker.ts', import.meta.url), { type: 'module' });
      const selesai = (hasil: T | null, galat = '') => { clearTimeout(habis); p?.terminate(); setH({ hasil, galat, sibuk: false }); };
      p.onmessage = (e: MessageEvent<JawabBerat>) => ('galat' in e.data ? selesai(null, e.data.galat) : selesai(e.data.hasil as T));
      p.onerror = () => selesai(null, dwi('Tidak bisa dikerjakan. Coba lagi.', 'That did not work. Try again.'));
      habis = window.setTimeout(() => selesai(null, dwi('Terlalu lama, jadi dihentikan. Coba isi yang lebih pendek atau pola yang lebih sederhana.', 'It took too long and was stopped. Try a shorter text or a simpler pattern.')), batas);
      p.postMessage(tugas);
    }, 150);
    return () => { clearTimeout(mulai); clearTimeout(habis); p?.terminate(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci, batas]);
  return h;
}
