import { sidik, type JenisSidik } from './keamanan';

export interface Tugas { isi: Blob; jenis: JenisSidik[]; kunci?: Uint8Array }
export interface Jawab { maju?: number; hasil?: Partial<Record<JenisSidik, string>>; galat?: string }
const kirim = (j: Jawab) => (self as unknown as { postMessage(j: Jawab): void }).postMessage(j);
self.onmessage = async (e: MessageEvent<Tugas>) => {
  const { isi, jenis, kunci } = e.data;
  try {
    const h = await sidik(isi, jenis, kunci, isi.size > 8 * 1024 * 1024 ? (maju) => kirim({ maju }) : undefined);
    kirim({ hasil: Object.fromEntries(jenis.map((j, i) => [j, h[i]])) });
  } catch (g) {
    kirim({ galat: String(g) });
  }
};
