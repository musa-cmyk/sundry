import { diAndroid, panggil } from './native';
import { dwi } from './tx';

export interface Tersimpan {
  nama: string;
  uri: string;
  mime: string;
}

const pendengar = new Set<(t: Tersimpan) => void>();
export const saatTersimpan = (f: (t: Tersimpan) => void) => {
  pendengar.add(f);
  return () => void pendengar.delete(f);
};
const pendengarGalat = new Set<(p: string) => void>();
export const saatGagalSimpan = (f: (p: string) => void) => {
  pendengarGalat.add(f);
  return () => void pendengarGalat.delete(f);
};

const klikAsli = HTMLAnchorElement.prototype.click;

/** Nama berkas yang aman untuk semua HP. */
export function rapikanNama(nama: string): string {
  const bersih = nama
    .replace(/omni-?tools/gi, 'olahin')
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_')
    .trim()
    .replace(/^\.+/, '');
  if (!bersih) return 'olahin';
  if (bersih.length <= 120) return bersih;
  const titik = bersih.lastIndexOf('.');
  const ext = titik > 0 && bersih.length - titik < 12 ? bersih.slice(titik) : '';
  return bersih.slice(0, 120 - ext.length) + ext;
}

const POTONG = 768 * 1024; // kelipatan 3, supaya base64 tiap potongan utuh

const base64 = (b: Blob): Promise<string> =>
  new Promise((ok, gagal) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1] ?? '');
    r.onerror = () => gagal(r.error);
    r.readAsDataURL(b);
  });

let antrean: Promise<unknown> = Promise.resolve();

/** Mengirim isi berkas ke Android sepotong-sepotong, supaya berkas besar tidak memenuhi memori. */
function kirim(
  blob: Blob,
  nama: string,
  tujuan: 'unduhan' | 'bagikan' | 'klip'
): Promise<Tersimpan> {
  const kerja = antrean
    .catch(() => {})
    .then(async () => {
      const mime = (blob.type || 'application/octet-stream').split(';')[0];
      const { sid } = await panggil('simpanMulai', {
        nama: rapikanNama(nama),
        mime,
        ukuran: blob.size,
        tujuan
      });
      try {
        for (let i = 0; i < blob.size; i += POTONG)
          await panggil('simpanPotong', {
            sid,
            isi: await base64(blob.slice(i, i + POTONG))
          });
        const h = await panggil('simpanSelesai', { sid });
        return { nama: String(h.nama), uri: String(h.uri), mime };
      } catch (e) {
        await panggil('simpanBatal', { sid }).catch(() => {});
        throw e;
      }
    });
  antrean = kerja.catch(() => {});
  return kerja;
}

/** Menyimpan ke Download/Olahin. Di browser biasa: unduhan biasa. */
export async function simpan(blob: Blob, nama: string): Promise<void> {
  const uji = (window as unknown as { __hasil?: { nama: string; blob: Blob }[] })
    .__hasil;
  if (uji) uji.push({ nama: rapikanNama(nama), blob });
  if (!diAndroid) {
    if (!uji) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = rapikanNama(nama);
      klikAsli.call(a);
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    }
    pendengar.forEach((f) =>
      f({ nama: rapikanNama(nama), uri: '', mime: blob.type })
    );
    return;
  }
  try {
    const t = await kirim(blob, nama, 'unduhan');
    pendengar.forEach((f) => f(t));
    void panggil('sukses');
  } catch (e) {
    const p =
      e instanceof Error && e.message
        ? e.message
        : dwi('Berkas gagal disimpan.', 'The file could not be saved.');
    pendengarGalat.forEach((f) => f(p));
  }
}

export async function bagikan(blob: Blob, nama: string): Promise<void> {
  if (!diAndroid) {
    const file = new File([blob], rapikanNama(nama), { type: blob.type });
    if (navigator.canShare?.({ files: [file] }))
      await navigator.share({ files: [file] }).catch(() => {});
    return;
  }
  const t = await kirim(blob, nama, 'bagikan');
  await panggil('bagikan', { uri: t.uri, mime: t.mime });
  void panggil('sukses');
}

export const bukaTersimpan = (t: Tersimpan) =>
  panggil('bukaBerkas', { uri: t.uri, mime: t.mime });
export const bagikanTersimpan = (t: Tersimpan) =>
  panggil('bagikan', { uri: t.uri, mime: t.mime });

/** `rahasia` membuat Android tidak menampilkan isinya di pratinjau papan klip. */
export async function salinTeks(teks: string, rahasia = false): Promise<void> {
  if (diAndroid) {
    await panggil('salinTeks', { teks, rahasia });
    void panggil('sukses');
  } else await papanKlipAsli?.writeText(teks);
}

const papanKlipAsli = navigator.clipboard;

/**
 * OmniTools dan pustakanya mengunduh lewat <a download> atau navigator.clipboard, dan keduanya
 * tidak bekerja di dalam WebView. Di sini semuanya dialihkan ke simpan() dan salin().
 */
export function pasangPengalih(): void {
  const alihkan = (a: HTMLAnchorElement): boolean => {
    if (!a.hasAttribute('download') || !/^(blob|data):/.test(a.href))
      return false;
    const nama = a.download || 'olahin';
    // fetch() memegang isi blob sejak dipanggil, jadi tetap aman walau URL-nya langsung dicabut.
    fetch(a.href)
      .then((r) => r.blob())
      .then((b) => simpan(b, nama))
      .catch(() =>
        pendengarGalat.forEach((f) =>
          f(dwi('Berkas gagal disimpan.', 'The file could not be saved.'))
        )
      );
    return true;
  };
  HTMLAnchorElement.prototype.click = function () {
    if (!alihkan(this)) klikAsli.call(this);
  };
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a');
      if (a && alihkan(a)) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );

  if (diAndroid)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (teks: string) => salinTeks(teks),
        write: async (isi: ClipboardItem[]) => {
          const item = isi[0];
          const jenis = item.types[0];
          const blob = await item.getType(jenis);
          const t = await kirim(
            blob,
            'olahin.' + (jenis.split('/')[1] || 'png'),
            'klip'
          );
          await panggil('salinBerkas', { uri: t.uri });
          void panggil('sukses');
        }
      }
    });
}

const MB = 1024 * 1024;
const ram = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
const kecil = ram !== undefined && ram <= 3;

/** Batas ukuran per jenis berkas, lebih rendah untuk HP dengan memori kecil. */
export const BATAS = {
  image: 60 * MB,
  pdf: (kecil ? 80 : 150) * MB,
  audio: (kecil ? 100 : 200) * MB,
  video: (kecil ? 120 : 250) * MB,
  teks: 20 * MB
};

export const ukuranTeks = (n: number): string =>
  n >= MB
    ? `${(n / MB).toFixed(n >= 10 * MB ? 0 : 1)} MB`
    : `${Math.max(1, Math.round(n / 1024))} KB`;

const jenisBerkas = (f: File): keyof typeof BATAS => {
  const j = f.type.split('/')[0];
  if (j === 'image' || j === 'audio' || j === 'video') return j;
  if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) return 'pdf';
  if (/\.(mkv|mp4|mov|avi|webm|3gp)$/i.test(f.name)) return 'video';
  if (/\.(hei[cf]|png|jpe?g|webp|gif|svg)$/i.test(f.name)) return 'image';
  return 'teks';
};

/** Pesan kalau berkas (atau gabungannya) terlalu besar, atau null kalau boleh. */
export function terlaluBesar(files: File[]): string | null {
  for (const f of files) {
    const batas = BATAS[jenisBerkas(f)];
    if (f.size > batas)
      return dwi(
        `"${f.name}" berukuran ${ukuranTeks(f.size)}. Batasnya ${ukuranTeks(
          batas
        )} supaya aplikasi tidak kehabisan memori.`,
        `"${f.name}" is ${ukuranTeks(f.size)}. The limit is ${ukuranTeks(
          batas
        )} so the app does not run out of memory.`
      );
    if (f.size === 0)
      return dwi(`"${f.name}" kosong.`, `"${f.name}" is empty.`);
  }
  const total = files.reduce((n, f) => n + f.size, 0);
  const batas = BATAS[files[0] ? jenisBerkas(files[0]) : 'teks'] * 1.5;
  if (files.length > 1 && total > batas)
    return dwi(
      `Total berkas ${ukuranTeks(total)}. Batas sekali proses ${ukuranTeks(
        batas
      )}. Kurangi jumlahnya.`,
      `The files add up to ${ukuranTeks(total)}. The limit is ${ukuranTeks(
        batas
      )} at a time. Remove some.`
    );
  return null;
}
