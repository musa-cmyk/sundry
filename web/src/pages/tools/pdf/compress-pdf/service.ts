import {
  decodePDFRawStream, EncryptedPDFError, PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef
} from 'pdf-lib';
import { CompressionLevel, InitialValuesType } from './types';

/**
 * Kompresi PDF tanpa Ghostscript. Berkas Ghostscript di OmniTools tidak menyebut lisensi maupun
 * asalnya dan diambil dari CDN pihak ketiga, jadi Olahin memakai cara sendiri dengan pdf-lib (MIT):
 * gambar di dalam PDF diperkecil dan disimpan ulang sebagai JPEG, sedangkan teks dan garis tidak disentuh.
 */
const TINGKAT: Record<CompressionLevel, { sisi: number; mutu: number }> = {
  low: { sisi: 2400, mutu: 0.82 },
  medium: { sisi: 1650, mutu: 0.66 },
  high: { sisi: 1100, mutu: 0.48 }
};
const n = PDFName.of;

const angka = (d: PDFDict, k: string) => {
  const v = d.lookup(n(k));
  return v instanceof PDFNumber ? v.asNumber() : undefined;
};
const namaFilter = (d: PDFDict): string | undefined => {
  const f = d.lookup(n('Filter'));
  if (f instanceof PDFName) return f.asString();
  if (f instanceof PDFArray && f.size() === 1) return String(f.lookup(0));
  return f ? 'campuran' : undefined;
};

/** Jumlah saluran warna, atau undefined kalau ruang warnanya tidak aman untuk diubah (CMYK, Indexed, Lab). */
function saluran(d: PDFDict): 1 | 3 | undefined {
  const cs = d.lookup(n('ColorSpace'));
  if (cs === n('DeviceRGB')) return 3;
  if (cs === n('DeviceGray')) return 1;
  if (cs instanceof PDFArray) {
    const jenis = String(cs.lookup(0));
    if (jenis === '/CalRGB') return 3;
    if (jenis === '/CalGray') return 1;
    if (jenis === '/ICCBased') {
      const icc = cs.lookup(1);
      const c = icc instanceof PDFRawStream ? angka(icc.dict, 'N') : undefined;
      return c === 1 || c === 3 ? c : undefined;
    }
  }
  return undefined;
}

/** Melepas prediktor PNG/TIFF yang tidak ditangani pdf-lib. */
export function lepasPrediktor(data: Uint8Array, prediktor: number, kolom: number, bpp: number): Uint8Array {
  const baris = kolom * bpp;
  if (prediktor === 2) {
    const o = data.slice();
    for (let y = 0; y + baris <= o.length; y += baris)
      for (let x = bpp; x < baris; x++) o[y + x] = (o[y + x] + o[y + x - bpp]) & 255;
    return o;
  }
  if (prediktor < 10) return data;
  const tinggi = Math.floor(data.length / (baris + 1));
  const o = new Uint8Array(tinggi * baris);
  for (let y = 0; y < tinggi; y++) {
    const asal = y * (baris + 1), jenis = data[asal], t = y * baris;
    for (let x = 0; x < baris; x++) {
      const kiri = x >= bpp ? o[t + x - bpp] : 0;
      const atas = y ? o[t + x - baris] : 0;
      const sudut = y && x >= bpp ? o[t + x - baris - bpp] : 0;
      let tambah = 0;
      if (jenis === 1) tambah = kiri;
      else if (jenis === 2) tambah = atas;
      else if (jenis === 3) tambah = (kiri + atas) >> 1;
      else if (jenis === 4) {
        const p = kiri + atas - sudut, a = Math.abs(p - kiri), b = Math.abs(p - atas), c = Math.abs(p - sudut);
        tambah = a <= b && a <= c ? kiri : b <= c ? atas : sudut;
      }
      o[t + x] = (data[asal + 1 + x] + tambah) & 255;
    }
  }
  return o;
}

async function bacaGambar(s: PDFRawStream, lebar: number, tinggi: number): Promise<ImageBitmap | null> {
  const d = s.dict;
  const warna = saluran(d);
  if (!warna || (angka(d, 'BitsPerComponent') ?? 8) !== 8) return null;
  const filter = namaFilter(d);
  if (filter === '/DCTDecode')
    return createImageBitmap(new Blob([new Uint8Array(s.contents)], { type: 'image/jpeg' }), {
      imageOrientation: 'none', colorSpaceConversion: 'none'
    } as ImageBitmapOptions);
  if (filter !== '/FlateDecode') return null;
  let parms = d.lookup(n('DecodeParms'));
  if (parms instanceof PDFArray) parms = parms.lookup(0);
  let isi = decodePDFRawStream(s).decode();
  if (parms instanceof PDFDict) isi = lepasPrediktor(isi, angka(parms, 'Predictor') ?? 1, angka(parms, 'Columns') ?? lebar, warna);
  if (isi.length < lebar * tinggi * warna) return null;
  const px = new ImageData(lebar, tinggi);
  for (let i = 0; i < lebar * tinggi; i++) {
    px.data[i * 4] = isi[i * warna];
    px.data[i * 4 + 1] = isi[i * warna + (warna === 3 ? 1 : 0)];
    px.data[i * 4 + 2] = isi[i * warna + (warna === 3 ? 2 : 0)];
    px.data[i * 4 + 3] = 255;
  }
  return createImageBitmap(px);
}

export async function compressPdf(pdfFile: File, options: InitialValuesType): Promise<File> {
  if (pdfFile.type !== 'application/pdf') throw new Error('The provided file is not a PDF');
  let dok: PDFDocument;
  try {
    dok = await PDFDocument.load(await pdfFile.arrayBuffer(), { updateMetadata: false });
  } catch (e) {
    if (e instanceof EncryptedPDFError) throw new Error('This PDF is locked. Remove its password first.');
    throw e;
  }
  const { sisi, mutu } = TINGKAT[options.compressionLevel];
  const objek = dok.context.enumerateIndirectObjects();
  const topeng = new Set<PDFRef>();
  for (const [, o] of objek)
    if (o instanceof PDFRawStream)
      for (const k of ['SMask', 'Mask']) {
        const r = o.dict.get(n(k));
        if (r instanceof PDFRef) topeng.add(r);
      }

  for (const [ref, o] of objek) {
    if (!(o instanceof PDFRawStream)) continue;
    const d = o.dict;
    if (d.lookup(n('Subtype')) !== n('Image')) {
      // Isi halaman yang belum dikompres sama sekali cukup dipadatkan tanpa mengubah isinya.
      if (!d.has(n('Filter')) && o.contents.length > 512 && d.lookup(n('Type')) !== n('Metadata'))
        dok.context.assign(ref, dok.context.flateStream(o.contents, Object.fromEntries(
          d.entries().filter(([k]) => k !== n('Length')).map(([k, v]) => [k.decodeText(), v])
        )));
      continue;
    }
    const lebar = angka(d, 'Width') ?? 0, tinggi = angka(d, 'Height') ?? 0;
    if (topeng.has(ref) || lebar * tinggi < 16_000 || o.contents.length < 8_000 || d.has(n('Decode')) ||
      d.lookup(n('Mask')) instanceof PDFArray || String(d.lookup(n('ImageMask'))) === 'true') continue;
    const lembut = d.lookup(n('SMask'));
    if (lembut instanceof PDFRawStream && lembut.dict.has(n('Matte'))) continue;
    try {
      const gambar = await bacaGambar(o, lebar, tinggi);
      if (!gambar) continue;
      const skala = Math.min(1, sisi / Math.max(gambar.width, gambar.height));
      const kanvas = new OffscreenCanvas(Math.max(1, Math.round(gambar.width * skala)), Math.max(1, Math.round(gambar.height * skala)));
      const c = kanvas.getContext('2d', { alpha: false })!;
      c.imageSmoothingQuality = 'high';
      c.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
      gambar.close();
      const jpeg = new Uint8Array(await (await kanvas.convertToBlob({ type: 'image/jpeg', quality: mutu })).arrayBuffer());
      if (jpeg.length > o.contents.length * 0.9) continue;
      const baru = d.clone(dok.context);
      baru.set(n('Filter'), n('DCTDecode'));
      baru.set(n('ColorSpace'), n('DeviceRGB'));
      baru.set(n('BitsPerComponent'), PDFNumber.of(8));
      baru.set(n('Width'), PDFNumber.of(kanvas.width));
      baru.set(n('Height'), PDFNumber.of(kanvas.height));
      baru.delete(n('DecodeParms'));
      dok.context.assign(ref, PDFRawStream.of(baru, jpeg));
    } catch (e) {
      console.warn('Gambar dilewati:', e);
    }
  }
  const isi = await dok.save({ useObjectStreams: true });
  const nama = pdfFile.name.replace(/\.pdf$/i, '') + '-kecil.pdf';
  return new File([isi.length < pdfFile.size ? new Uint8Array(isi) : pdfFile], nama, { type: 'application/pdf' });
}
