import { tools } from '@tools/index';
import type { DefinedTool } from '@tools/defineTool';
import { ALAT_BARU } from './daftarBaru';
import { dwi } from './tx';

/** [ikon Phosphor, kata pencarian sehari-hari] untuk setiap alat. */
const ISI: Record<string, [string, string]> = {
  ...Object.fromEntries(ALAT_BARU.map((a) => [a.jalur, [a.ikon, a.kata] as [string, string]])),
  'image-generic/compress': ['file-archive', 'kecil ringan perkecil kecilkan ukuran foto gambar kompres mb kb ringkas'],
  'image-generic/resize': ['resize', 'ukuran besar kecil perbesar piksel dimensi foto gambar lebar tinggi'],
  'image-generic/crop': ['crop', 'potong pangkas crop foto gambar lingkaran bulat'],
  'image-generic/remove-background': ['user-focus', 'hapus hilang latar belakang background foto orang pas transparan ktp'],
  'image-generic/image-to-text': ['scan', 'baca tulisan teks foto gambar ocr salin pindai scan ketik'],
  'converters/convert-to-jpg': ['file-jpg', 'ubah konversi jpg jpeg heic iphone webp png foto gambar'],
  'converters/convert-to-webp': ['file-image', 'ubah konversi webp jpg png foto gambar'],
  'png/convert-jgp-to-png': ['file-png', 'ubah konversi jpg jpeg png foto gambar'],
  'image-generic/editor': ['pencil-line', 'edit sunting hias tulis gambar foto filter warna terang'],
  'image-generic/watermark': ['stamp', 'tanda air watermark cap logo lindungi hak cipta foto gambar'],
  'image-generic/rotate': ['arrow-clockwise', 'putar miring balik tegak foto gambar'],
  'image-generic/qr-code': ['qr-code', 'qr barcode kode wifi tautan link kontak undangan'],
  'image-generic/split-to-pages': ['grid-four', 'bagi besar poster cetak tempel halaman a4 peta gambar'],
  'image-generic/change-colors': ['paint-bucket', 'ganti warna tukar gambar foto'],
  'image-generic/change-opacity': ['drop-half', 'tembus pandang transparan samar pudar gambar foto'],
  'image-generic/create-transparent': ['selection-background', 'transparan latar putih hapus hilang logo gambar'],
  'png/compress-png': ['arrows-in-line-vertical', 'kecil perkecil kompres png gambar ringan'],
  'pdf/compress-pdf': ['file-archive', 'kecil perkecil kecilkan kompres pdf dokumen ringan ukuran mb'],
  'pdf/merge-pdf': ['arrows-merge', 'gabung satukan jadi satu pdf dokumen berkas'],
  'pdf/split-pdf': ['files', 'pisah ambil halaman bagi potong pdf dokumen'],
  'pdf/convert-to-pdf': ['file-pdf', 'gambar foto jadi ubah konversi pdf jpg scan dokumen'],
  'pdf/pdf-to-png': ['images', 'pdf jadi ubah konversi gambar foto png jpg halaman'],
  'pdf/protect-pdf': ['lock', 'kunci sandi password proteksi amankan rahasia pdf dokumen'],
  'pdf/editor': ['signature', 'edit sunting tanda tangan ttd catat coret sorot tulis isi pdf dokumen'],
  'pdf/rotate-pdf': ['arrows-clockwise', 'putar miring terbalik tegak pdf halaman dokumen'],
  'pdf/form-pdf': ['list-checks', 'formulir isian form kolom centang pdf buat'],
  'pdf/extract-image-from-pdf': ['image', 'ambil gambar foto dari pdf dokumen'],
  'pdf/pdf-to-epub': ['book-open', 'buku elektronik ebook epub baca pdf ubah konversi'],
  'string/statistics': ['chart-bar', 'hitung jumlah kata huruf karakter kalimat paragraf teks'],
  'string/replacer': ['magnifying-glass', 'cari ganti ubah kata teks tulisan'],
  'string/remove-duplicate-lines': ['eraser', 'hapus ganda dobel duplikat sama baris teks'],
  'string/uppercase': ['text-aa', 'huruf besar kapital teks tulisan'],
  'string/text-compare': ['git-diff', 'banding beda selisih perubahan dua teks naskah'],
  'string/password-generator': ['password', 'kata sandi password acak kuat aman akun buat'],
  'string/join': ['text-columns', 'gabung sambung satukan baris teks'],
  'string/split': ['columns', 'pisah pecah bagi potong teks'],
  'string/reverse': ['arrow-u-down-left', 'balik terbalik cermin teks tulisan'],
  'string/repeat': ['repeat', 'ulang gandakan berkali teks spam'],
  'string/truncate': ['dots-three', 'potong pendek singkat ringkas batas karakter teks'],
  'string/email-extractor': ['at', 'ambil kumpul alamat email surel dari teks'],
  'string/censor': ['eye-slash', 'sensor tutup sembunyi kata kasar jorok teks'],
  'string/table-text-converter': ['table', 'tabel markdown csv html mysql json ubah konversi'],
  'string/quote': ['quotes', 'tanda kutip petik teks'],
  'string/randomize-case': ['shuffle', 'acak huruf besar kecil alay teks'],
  'string/extract-substring': ['textbox', 'ambil sebagian potongan teks karakter'],
  'string/rotate': ['arrow-bend-up-left', 'geser putar huruf karakter teks'],
  'string/palindrome': ['check-circle', 'palindrom sama depan belakang periksa cek kata'],
  'string/create-palindrome': ['magic-wand', 'palindrom buat kata cermin'],
  'string/to-morse': ['waveform', 'morse sandi pramuka titik garis kode'],
  'string/slug-generator': ['link', 'slug alamat judul artikel blog url tautan'],
  'string/base64': ['binary', 'base64 b64 encode decode kode'],
  'string/rot13': ['detective', 'rot13 sandi rahasia caesar kode'],
  'string/unicode': ['asterisk', 'unicode escape kode karakter'],
  'string/hidden-character-detector': ['scan', 'karakter tersembunyi tak terlihat unicode periksa cek'],
  'string/url-encode-string': ['export', 'url encode persen alamat tautan link'],
  'string/url-decode-string': ['download-simple', 'url decode persen alamat tautan link'],
  'string/url-editor': ['globe', 'url alamat web parameter utm tautan link ubah'],
  'string/bcrypt': ['hash-straight', 'hash bcrypt sandi password'],
  'video/compress': ['file-archive', 'kecil perkecil kecilkan kompres video ringan ukuran wa whatsapp status mb'],
  'video/trim': ['scissors', 'potong ambil bagian durasi pendek video cuplik'],
  'video/merge-video': ['arrows-merge', 'gabung sambung satukan video'],
  'converters/video-to-gif': ['gif', 'video jadi gif animasi stiker ubah konversi'],
  'video/resize': ['resize', 'ukuran resolusi 480p 720p 1080p video ubah'],
  'video/crop-video': ['crop', 'potong pinggir bidang bingkai video crop'],
  'video/rotate': ['arrow-clockwise', 'putar miring tegak video'],
  'video/flip': ['flip-horizontal', 'balik cermin terbalik video'],
  'video/change-speed': ['speedometer', 'cepat lambat slow motion kecepatan video'],
  'video/loop': ['repeat', 'ulang putar terus video'],
  'video/add-audio': ['music-notes-plus', 'tambah lagu musik suara audio ke video ganti'],
  'gif/images-to-gif': ['film-strip', 'foto gambar jadi gif animasi gerak'],
  'gif/change-speed': ['speedometer', 'cepat lambat kecepatan gif animasi'],
  'audio/extract-audio': ['music-note', 'ambil suara lagu dari video jadi mp3 ubah konversi audio'],
  'audio/trim': ['scissors', 'potong ambil bagian lagu suara audio nada dering ringtone mp3'],
  'audio/merge-audio': ['arrows-merge', 'gabung sambung satukan lagu suara audio mp3'],
  'converters/audio-converter': ['waveform', 'ubah konversi audio suara lagu mp3 wav aac ogg m4a flac'],
  'audio/change-speed': ['speedometer', 'cepat lambat kecepatan lagu suara audio'],
  'audio/loop': ['repeat', 'ulang putar terus lagu suara audio'],
  'time/time-between-dates': ['calendar-dots', 'selisih jarak hari tanggal umur usia lama hitung berapa'],
  'time/date-weekday-calculator': ['calendar-check', 'hari apa tanggal lahir jatuh tahun cari'],
  'time/check-leap-years': ['calendar', 'tahun kabisat februari 29 cek'],
  'time/convert-days-to-hours': ['clock', 'hari jam ubah konversi satuan waktu'],
  'time/convert-hours-to-days': ['clock-counter-clockwise', 'jam hari ubah konversi satuan waktu'],
  'time/convert-seconds-to-time': ['timer', 'detik menit jam ubah konversi waktu'],
  'time/convert-time-to-seconds': ['hourglass', 'jam menit detik ubah konversi waktu'],
  'time/convert-time-to-decimal': ['calculator', 'jam kerja lembur gaji desimal ubah konversi waktu'],
  'time/truncate-clock-time': ['hourglass-medium', 'bulatkan hilang detik menit jam waktu'],
  'time/convert-unix-to-date': ['swap', 'unix epoch timestamp tanggal ubah konversi'],
  'time/crontab-guru': ['robot', 'cron jadwal otomatis server linux'],
  'time/discord-timestamp': ['chat-circle-dots', 'discord waktu jam tanggal'],
  'number/sum': ['plus', 'jumlah tambah total hitung angka nilai uang belanja'],
  'number/number-to-words': ['text-t', 'terbilang angka huruf kata kuitansi rupiah tulis bilangan'],
  'number/random-number-generator': ['dice-five', 'acak undian kocok lotre dadu angka nomor'],
  'number/byte-converter': ['hard-drives', 'kb mb gb tb byte satuan data memori ubah konversi'],
  'number/generate': ['hash', 'deret urut nomor angka buat daftar'],
  'number/arithmetic-sequence': ['function', 'barisan aritmetika deret matematika beda suku'],
  'number/random-port-generator': ['plugs-connected', 'port jaringan server acak'],
  'number/generic-calc/ohms-law': ['lightning', 'hukum ohm listrik tegangan arus hambatan volt ampere fisika ipa'],
  'number/generic-calc/area-sphere': ['circle', 'luas permukaan bola matematika bangun ruang jari'],
  'number/generic-calc/volume-sphere': ['sphere', 'volume isi bola matematika bangun ruang jari'],
  'number/generic-calc/cable-voltage-drop': ['plug', 'kabel listrik penurunan tegangan daya rugi'],
  'number/generic-calc/slackline-tension': ['barbell', 'tali jemuran tegangan slackline beban'],
  'list/sort': ['sort-ascending', 'urut abjad daftar nama az nilai'],
  'list/shuffle': ['shuffle', 'acak kocok undian giliran daftar nama kelompok'],
  'list/chunk': ['squares-four', 'bagi kelompok regu tim grup daftar nama'],
  'list/find-unique': ['fingerprint', 'unik beda tidak ganda duplikat daftar'],
  'list/find-most-popular': ['trend-up', 'terbanyak sering muncul suara hitung voting daftar'],
  'list/reverse': ['arrow-u-down-left', 'balik urutan terbalik daftar'],
  'list/duplicate': ['copy', 'ganda salin perbanyak daftar'],
  'list/rotate': ['arrows-clockwise', 'geser putar giliran piket daftar'],
  'list/truncate': ['dots-three', 'potong sisakan batasi daftar'],
  'list/wrap': ['package', 'bungkus tambah kutip kurung daftar'],
  'list/unwrap': ['gift', 'buka hapus kutip kurung bungkus daftar'],
  'csv/csv-to-json': ['brackets-curly', 'csv excel json ubah konversi data'],
  'csv/csv-to-tsv': ['text-indent', 'csv tsv tab ubah konversi data'],
  'csv/csv-to-xml': ['file-code', 'csv xml ubah konversi data'],
  'csv/csv-to-yaml': ['list-bullets', 'csv yaml yml ubah konversi data'],
  'csv/tsv-to-json': ['file-csv', 'tsv json ubah konversi data'],
  'csv/change-csv-separator': ['arrows-left-right', 'pemisah koma titik excel csv ganti'],
  'csv/find-incomplete-csv-records': ['warning-circle', 'periksa cek kurang kosong lengkap csv data'],
  'csv/insert-csv-columns': ['columns-plus-right', 'tambah sisip kolom csv data'],
  'csv/swap-csv-columns': ['swap', 'tukar pindah kolom csv data'],
  'csv/transpose-csv': ['table', 'transpos baris kolom tukar csv data'],
  'csv/csv-rows-to-columns': ['rows', 'baris jadi kolom csv data'],
  'json/prettify': ['brackets-curly', 'json rapi format indah baca'],
  'json/validateJson': ['check-circle', 'json periksa cek benar salah valid'],
  'json/minify': ['arrows-in-line-vertical', 'json padat kecil minify'],
  'json/json-to-csv': ['file-csv', 'json csv excel ubah konversi'],
  'json/json-to-xml': ['file-code', 'json xml ubah konversi'],
  'json/json-comparison': ['git-diff', 'json banding beda selisih'],
  'json/sort': ['sort-ascending', 'json urut kunci'],
  'json/stringify': ['quotes', 'json string teks objek javascript'],
  'json/escape-json': ['code', 'json escape kutip karakter'],
  'xml/xml-beautifier': ['brackets-angle', 'xml rapi format indah'],
  'xml/xml-validator': ['check-circle', 'xml periksa cek benar salah valid']
};

export type Kategori =
  | 'gambar' | 'pdf' | 'teks' | 'video' | 'audio' | 'waktu'
  | 'angka' | 'keamanan' | 'daftar' | 'teknis';

export const KATEGORI: { id: Kategori; ikon: string; nama: [string, string] }[] = [
  { id: 'gambar', ikon: 'image', nama: ['Gambar', 'Images'] },
  { id: 'pdf', ikon: 'file-pdf', nama: ['PDF', 'PDF'] },
  { id: 'teks', ikon: 'text-t', nama: ['Teks', 'Text'] },
  { id: 'video', ikon: 'film-strip', nama: ['Video & GIF', 'Video & GIF'] },
  { id: 'audio', ikon: 'music-notes', nama: ['Audio', 'Audio'] },
  { id: 'waktu', ikon: 'clock', nama: ['Waktu', 'Time'] },
  { id: 'angka', ikon: 'hash', nama: ['Angka', 'Numbers'] },
  { id: 'keamanan', ikon: 'shield-check', nama: ['Keamanan', 'Security'] },
  { id: 'daftar', ikon: 'list-bullets', nama: ['Daftar', 'Lists'] },
  { id: 'teknis', ikon: 'wrench', nama: ['Teknis', 'Technical'] }
];

const ASAL: Record<string, Kategori> = {
  'image-generic': 'gambar', png: 'gambar', pdf: 'pdf', string: 'teks',
  video: 'video', gif: 'video', audio: 'audio', time: 'waktu',
  number: 'angka', list: 'daftar', csv: 'teknis', json: 'teknis', xml: 'teknis', keamanan: 'keamanan', teknis: 'teknis'
};
const PENGECUALIAN: Record<string, Kategori> = {
  'string/password-generator': 'keamanan',
  'string/bcrypt': 'keamanan',
  'converters/convert-to-jpg': 'gambar',
  'converters/convert-to-webp': 'gambar',
  'converters/video-to-gif': 'video',
  'converters/audio-converter': 'audio'
};

export interface Alat {
  jalur: string;
  ikon: string;
  kata: string;
  kategori: Kategori;
  asli: DefinedTool;
}

const urutan = Object.keys(ISI);

export const ALAT: Alat[] = tools
  .map((asli) => {
    const [ikon, kata] = ISI[asli.path] ?? ['puzzle-piece', ''];
    return {
      jalur: asli.path,
      ikon,
      kata,
      kategori: PENGECUALIAN[asli.path] ?? ASAL[asli.type] ?? 'teks',
      asli
    };
  })
  .sort(
    (a, b) =>
      (urutan.indexOf(a.jalur) + 1 || 999) -
      (urutan.indexOf(b.jalur) + 1 || 999)
  );

export const cariAlat = (jalur: string) =>
  ALAT.find((a) => a.jalur === jalur.replace(/^\/|\/$/g, ''));

/** Alat berat menunggu tombol Proses, supaya HP tidak bekerja setiap kali pilihan diubah. */
export const alatBerat = (jalur: string) => {
  const a = cariAlat(jalur);
  return (
    !!a &&
    (a.kategori === 'video' ||
      a.kategori === 'audio' ||
      /remove-background|image-to-text|compress-pdf|protect-pdf|pdf-to-|extract-image/.test(
        a.jalur
      ))
  );
};

/** Alat yang bisa menerima berkas atau teks dari menu Bagikan. */
export function alatUntuk(mime: string, nama: string, banyak: boolean): Alat[] {
  const n = nama.toLowerCase();
  const punya = (re: RegExp) => ALAT.filter((a) => re.test(a.jalur));
  if (mime.startsWith('image/') || /\.hei[cf]$/.test(n))
    return punya(
      banyak
        ? /^(image-generic\/(compress|resize|rotate|watermark)|converters\/convert-to|pdf\/convert-to-pdf|gif\/images)/
        : /^(image-generic\/(?!qr-code|kode-warna)|png\/|converters\/convert-to|pdf\/convert-to-pdf)/
    ).filter((a) =>
      a.jalur === 'png/compress-png'
        ? mime === 'image/png'
        : a.jalur === 'png/convert-jgp-to-png'
        ? mime === 'image/jpeg'
        : true
    );
  if (mime === 'application/pdf' || n.endsWith('.pdf'))
    return banyak
      ? punya(/^pdf\/merge-pdf/)
      : punya(/^pdf\/(?!convert-to-pdf)/);
  if (mime.startsWith('video/'))
    return banyak
      ? punya(/^video\/merge-video/)
      : punya(/^(video\/(?!merge-video)|audio\/extract-audio|converters\/video-to-gif)/);
  if (mime.startsWith('audio/'))
    return banyak
      ? punya(/^audio\/merge-audio/)
      : punya(/^(audio\/(?!extract|merge)|converters\/audio-converter)/);
  if (/json/.test(mime) || n.endsWith('.json')) return punya(/^(json\/|teknis\/ubah-data)/);
  if (/ya?ml|toml/.test(mime) || /\.(ya?ml|toml)$/.test(n)) return punya(/^teknis\/ubah-data/);
  if (/csv/.test(mime) || n.endsWith('.csv')) return punya(/^csv\/(?!tsv)/);
  if (/xml/.test(mime) || n.endsWith('.xml')) return punya(/^(xml\/|teknis\/ubah-data)/);
  return punya(
    /^(string\/(?!password)|list\/|number\/(sum|number-to-words))/
  );
}

/** Kategori yang panjang dibagi menurut jenis datanya. */
const BAGIAN: Record<string, string> = { csv: 'CSV', json: 'JSON', xml: 'XML' };
const BAGIAN_TEKNIS: [RegExp, [string, string]][] = [
  [/ubah-data|base64|html|regex|sql/, ['Data dan kode', 'Data and code']],
  [/jwt|basic|http|mime|ip|mac/, ['Web dan jaringan', 'Web and networks']],
  [/./, ['Server dan perangkat', 'Servers and devices']]
];
export const bagianAlat = (a: Alat): string => (a.kategori === 'teknis' ? BAGIAN[a.jalur.split('/')[0]] ?? dwi(...BAGIAN_TEKNIS.find(([r]) => r.test(a.jalur))![1]) : '');
