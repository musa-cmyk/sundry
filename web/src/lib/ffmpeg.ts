import { FFmpeg } from '@ffmpeg/ffmpeg';
import { aturSibuk, Dibatalkan } from 'sundry/sibuk';

/** Mesin FFmpeg (GPL-2.0-or-later) ikut di dalam APK, lihat scripts/sundry/aset.mjs dan SUMBER.md. */
const dasar = () => new URL(import.meta.env.BASE_URL + 'vendor/ffmpeg/', location.href).href;

let mesin: FFmpeg | null = null;
let memuat: Promise<FFmpeg> | null = null;
let dibatalkan = false;

type FFmpegTaskContext = {
  ffmpeg: FFmpeg;
  tempFile: (extension: string) => string;
};

async function getFFmpeg(): Promise<FFmpeg> {
  if (mesin?.loaded) return mesin;
  memuat ??= (async () => {
    const f = new FFmpeg();
    f.on('progress', ({ progress }) => {
      if (progress > 0 && progress <= 1) aturSibuk({ persen: Math.min(99, Math.round(progress * 100)), batal: batalkan });
    });
    f.on('log', ({ message }) => {
      catatan.push(message);
      if (catatan.length > 40) catatan.shift();
    });
    await f.load({ coreURL: dasar() + 'ffmpeg-core.js', wasmURL: dasar() + 'ffmpeg-core.wasm' });
    mesin = f;
    return f;
  })();
  try {
    return await memuat;
  } finally {
    memuat = null;
  }
}

const catatan: string[] = [];

/**
 * Untuk MP4 yang disandikan ulang: preset cepat (FFmpeg di WebView hanya memakai satu inti),
 * warna 8-bit yang bisa diputar semua HP, dan info di depan supaya bisa langsung diputar.
 */
export function siapkanPerintah(args: string[]): string[] {
  const keluar = args[args.length - 1] ?? '';
  const salin = args.some((x, i) => x === 'copy' && /^-(c|codec|c:v|codec:v|vcodec)$/.test(args[i - 1]));
  if (!keluar.endsWith('.mp4') || salin || args.includes('-vn')) return args;
  const tambah = ['-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
  if (!args.includes('-preset')) tambah.push('-preset', 'veryfast');
  return [...args.slice(0, -1), ...tambah, keluar];
}

/** Menghentikan FFmpeg. Dipakai tombol Batalkan, atau setelah FFmpeg kehabisan memori. */
export function resetFFmpeg(): void {
  mesin?.terminate();
  mesin = null;
  memuat = null;
}
function batalkan() {
  dibatalkan = true;
  resetFFmpeg();
}

// FFmpeg worker is not safe for concurrent operations.
let taskQueue: Promise<unknown> = Promise.resolve();

export async function runFFmpegTask<T>(task: (context: FFmpegTaskContext) => Promise<T>): Promise<T> {
  const run = taskQueue
    .catch(() => {})
    .then(async () => {
      dibatalkan = false;
      catatan.length = 0;
      aturSibuk({ persen: null, batal: null });
      const tempFiles = new Set<string>();
      const tempFile = (extension: string) => {
        const filename = `${crypto.randomUUID()}${extension}`;
        tempFiles.add(filename);
        return filename;
      };
      let ffmpeg: FFmpeg | null = null;
      try {
        ffmpeg = await getFFmpeg();
        // OmniTools tidak memeriksa kode keluar, sehingga hasil yang gagal terlihat seperti berkas kosong.
        const asli = ffmpeg;
        const terjaga = new Proxy(asli, {
          get(o, k) {
            const v = Reflect.get(o, k, o);
            if (k === 'exec')
              return async (...a: Parameters<FFmpeg['exec']>) => {
                const kode = await o.exec(siapkanPerintah(a[0]), ...(a.slice(1) as []));
                if (kode !== 0) throw new Error('FFmpeg failed');
                return kode;
              };
            return typeof v === 'function' ? v.bind(o) : v;
          }
        });
        aturSibuk({ persen: null, batal: batalkan });
        return await task({ ffmpeg: terjaga, tempFile });
      } catch (galat) {
        if (dibatalkan) throw new Dibatalkan();
        console.error('FFmpeg:', galat, catatan.slice(-12).join('\n'));
        // Setelah kehabisan memori mesin tidak bisa dipakai lagi; yang berikutnya memuat mesin baru.
        if (/memory|abort|unreachable/i.test(String(galat))) resetFFmpeg();
        throw galat;
      } finally {
        aturSibuk(null);
        if (ffmpeg?.loaded && !dibatalkan)
          await Promise.all([...tempFiles].map((file) => ffmpeg!.deleteFile(file).catch(() => {})));
      }
    });
  taskQueue = run.catch(() => {});
  return run;
}
