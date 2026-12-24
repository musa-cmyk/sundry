/**
 * Jembatan ke bagian Android. Objek `SundryBridge` hanya disuntikkan ke halaman dari dalam APK
 * (lihat android/.../Jembatan.kt), jadi di browser biasa semua fungsi memakai cadangan.
 */
type Balasan = Record<string, unknown> & { galat?: string };
type Kejadian =
  | { ev: 'tema'; gelap: boolean }
  | { ev: 'lencana'; jumlah: number }
  | { ev: 'masuk'; berkas: BerkasKiriman[]; teks?: string }
  | { ev: 'kembali' };

export interface BerkasKiriman {
  url: string;
  nama: string;
  mime: string;
  ukuran: number;
}

interface Bridge {
  postMessage(pesan: string): void;
  onmessage: ((e: MessageEvent<string>) => void) | null;
}

const bridge = (window as unknown as { SundryBridge?: Bridge }).SundryBridge;
export const diAndroid = !!bridge;

let nomor = 0;
const tunggu = new Map<number, (b: Balasan) => void>();
const pendengar = new Map<string, Set<(k: never) => void>>();
const tertunda = new Map<string, Kejadian>();

if (bridge) {
  bridge.onmessage = (e) => {
    const p = JSON.parse(e.data);
    if (p.ev) {
      const ada = pendengar.get(p.ev);
      if (ada?.size) ada.forEach((f) => f(p as never));
      else tertunda.set(p.ev, p);
    } else {
      tunggu.get(p.id)?.(p);
      tunggu.delete(p.id);
    }
  };
}

/** Mengirim perintah dan menunggu jawabannya. Menolak kalau Android melaporkan galat. */
export function panggil(
  cmd: string,
  data: Record<string, unknown> = {}
): Promise<Balasan> {
  if (!bridge) return Promise.resolve({});
  return new Promise((selesai, gagal) => {
    const id = ++nomor;
    tunggu.set(id, (b) => (b.galat ? gagal(new Error(b.galat)) : selesai(b)));
    bridge.postMessage(JSON.stringify({ ...data, id, cmd }));
  });
}

export function dengar<E extends Kejadian['ev']>(
  ev: E,
  f: (k: Extract<Kejadian, { ev: E }>) => void
): () => void {
  if (!pendengar.has(ev)) pendengar.set(ev, new Set());
  pendengar.get(ev)!.add(f as (k: never) => void);
  const lama = tertunda.get(ev);
  if (lama) {
    tertunda.delete(ev);
    f(lama as Extract<Kejadian, { ev: E }>);
  }
  return () => pendengar.get(ev)?.delete(f as (k: never) => void);
}

export type Layar = 'notif' | 'dukung' | 'tentang' | 'bagikan';
export const bukaLayar = (layar: Layar) => void panggil('layar', { layar });
