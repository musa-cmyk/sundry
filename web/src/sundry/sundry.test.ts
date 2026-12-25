import { describe, expect, it } from 'vitest';
import type { TFunction } from 'i18next';
import { ALAT, alatUntuk } from './katalog';
import { akar, cari } from './cari';
import { teksBaru } from './daftarBaru';
import ikon from './ikon.json';
import { rapikanNama } from './berkas';
import { siapkanPerintah } from '../lib/ffmpeg';
import { lepasPrediktor } from '../pages/tools/pdf/compress-pdf/service';
import { susunParagraf } from '../pages/tools/pdf/pdf-to-epub/service';

const namaId: Record<string, unknown> = Object.fromEntries(
  Object.entries(import.meta.glob<Record<string, unknown>>('../locales/id/*.json', { eager: true, import: 'default' })).map(([k, v]) => [k.match(/(\w+)\.json/)![1], v])
);
namaId.baru = teksBaru('id');
const t = ((k: string) => {
  const [ns, jalur] = k.split(':');
  return jalur.split('.').reduce((o, x) => (o as Record<string, unknown>)?.[x], namaId[ns] as unknown) ?? k;
}) as unknown as TFunction;
const urutan = (q: string) => cari(q, t).map((a) => a.jalur);

describe('katalog', () => {
  it('setiap alat punya ikon, kata pencarian, dan nama Indonesia', () => {
    for (const a of ALAT) {
      expect(a.kata, a.jalur).not.toBe('');
      expect(ikon, a.jalur).toHaveProperty(a.ikon);
      expect(String(t(a.asli.name as never)), a.jalur).not.toMatch(/:|^$/);
    }
    expect(new Set(ALAT.map((a) => a.jalur)).size).toBe(ALAT.length);
  });
  it('berkas kiriman ditawari alat yang cocok', () => {
    expect(alatUntuk('application/pdf', 'a.pdf', false).map((a) => a.jalur)).toContain('pdf/compress-pdf');
    const foto = alatUntuk('image/jpeg', 'a.jpg', false).map((a) => a.jalur);
    expect(foto[0]).toBe('image-generic/compress');
    expect(foto).not.toContain('image-generic/kode-warna');
    expect(alatUntuk('application/pdf', 'a.pdf', true).map((a) => a.jalur)).toEqual(['pdf/merge-pdf']);
    expect(alatUntuk('video/mp4', 'a.mp4', false).map((a) => a.jalur)).toContain('audio/extract-audio');
    for (const m of ['image/jpeg', 'audio/mpeg', 'text/plain', 'text/csv', 'application/json', 'text/xml']) expect(alatUntuk(m, 'x', false).length, m).toBeGreaterThan(0);
  });
});

describe('pencarian kalimat biasa', () => {
  it.each([
    ['ubah yaml ke json', 'teknis/ubah-data'], ['rapikan sql', 'teknis/sql'], ['arti kode 404', 'teknis/kode-http'], ['batalkan commit', 'teknis/contekan-git'], ['docker run ke compose', 'teknis/docker-compose'], ['pembuat mac address', 'teknis/mac'],
    ['versi android', 'teknis/info-perangkat'], ['izin berkas 755', 'teknis/chmod'], ['hitung subnet', 'teknis/ipv4'], ['baca token jwt', 'teknis/jwt'], ['uji regex', 'teknis/regex'], ['gambar jadi base64', 'teknis/berkas-base64'],
    ['diskon 20 persen', 'number/persen'], ['cek sidik berkas', 'keamanan/sidik'], ['nomor hp jadi +62', 'string/telepon'], ['kunci pesan pakai sandi', 'keamanan/kunci-teks'],
    ['cek kekuatan password', 'keamanan/kekuatan-sandi'], ['cari emoji ketawa', 'string/emoji'], ['celsius ke fahrenheit', 'number/suhu'], ['angka romawi 2026', 'number/romawi'], ['kapan selesai koreksi', 'time/perkiraan-selesai'],
    ['hitung mundur', 'time/stopwatch'], ['kalkulator', 'number/rumus'], ['huruf besar tiap kata', 'string/gaya-huruf'], ['kode warna hex', 'image-generic/kode-warna'], ['lorem ipsum', 'string/teks-contoh'], ['biner ke desimal', 'number/basis'], ['buat kode voucher', 'keamanan/kode-acak'],
    ['aku mau mengecilkan foto', 'image-generic/compress'], ['kecilin pdf', 'pdf/compress-pdf'], ['gabungin pdf jadi satu', 'pdf/merge-pdf'],
    ['potong lagu buat nada dering', 'audio/trim'], ['video jadi mp3', 'audio/extract-audio'], ['ambil suara dari video', 'audio/extract-audio'],
    ['hapus latar belakang foto', 'image-generic/remove-background'], ['bikin qr wifi', 'image-generic/qr-code'], ['foto jadi pdf', 'pdf/convert-to-pdf'],
    ['hitung umur', 'time/time-between-dates'], ['menghitung jumlah kata', 'string/statistics'], ['terbilang rupiah', 'number/number-to-words'],
    ['kunci pdf pakai password', 'pdf/protect-pdf'], ['acak nama siswa', 'list/shuffle'], ['tanda tangan pdf', 'pdf/editor'], ['heic ke jpg', 'converters/convert-to-jpg'],
    ['kompres vidio', 'video/compress'], ['pdf merge', 'pdf/merge-pdf'], ['base64', 'string/base64']
  ])('%s', (q, harap) => expect(urutan(q).slice(0, 3)).toContain(harap));
  it('imbuhan dilepas', () => {
    expect(akar('mengecilkan')).toContain('kecil');
    expect(akar('memotong')).toContain('potong');
    expect(akar('menyalin')).toContain('salin');
  });
  it('kata yang tidak ada tidak memunculkan apa pun', () => expect(urutan('xyzqwk')).toEqual([]));
});

describe('berkas', () => {
  it('nama berkas dirapikan', () => {
    expect(rapikanNama('output-omni-tools.txt')).toBe('output-olahin.txt');
    expect(rapikanNama('a/b:c?.pdf')).toBe('a_b_c_.pdf');
    expect(rapikanNama('x'.repeat(200) + '.pdf')).toMatch(/^x+\.pdf$/);
  });
  it('perintah FFmpeg hanya ditambah untuk MP4 yang disandikan ulang', () => {
    expect(siapkanPerintah(['-i', 'a', 'b.mp4'])).toContain('veryfast');
    expect(siapkanPerintah(['-i', 'a', '-c', 'copy', 'b.mp4'])).toEqual(['-i', 'a', '-c', 'copy', 'b.mp4']);
    expect(siapkanPerintah(['-i', 'a', '-c:a', 'copy', 'b.mp4'])).toContain('yuv420p');
    expect(siapkanPerintah(['-i', 'a', 'b.mp3'])).toEqual(['-i', 'a', 'b.mp3']);
  });
  it('prediktor PNG (Up dan Sub) dilepas', () => {
    expect([...lepasPrediktor(new Uint8Array([1, 5, 1, 1, 2, 1, 1, 1]), 15, 3, 1)]).toEqual([5, 6, 7, 6, 7, 8]);
  });
  it('paragraf disusun dari jarak antarbaris', () => {
    const b = (str: string, y: number) => ({ str, hasEOL: true, height: 10, transform: [1, 0, 0, 1, 0, y] });
    expect(susunParagraf([b('Satu', 100), b('dua', 88), b('Tiga', 50)])).toEqual(['Satu dua', 'Tiga']);
  });
});
