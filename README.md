# Sundry

**134 alat harian untuk gambar, PDF, video, audio, dan teks. Semuanya diproses di HP, tanpa internet.**

Dibuat oleh **musa-cmyk · Ruang Digital** · [☕ Dukung pengembangan](https://saweria.co/pixeldev) · Lisensi [GPL-3.0-or-later + NOTICE](#lisensi)

Berbasis [OmniTools](https://github.com/iib0011/omni-tools) karya Ibrahima Gaye Coulibaly dan para kontributornya (lisensi MIT).
Sundry adalah proyek terpisah, tidak berafiliasi dengan OmniTools.

## Memasang

1. Dari HP, unduh **[Sundry.apk](https://github.com/musa-cmyk/sundry/releases/latest/download/Sundry.apk)**.
2. Buka berkasnya, lalu izinkan **Instal dari sumber ini**.

Perlu Android 8 atau lebih baru, dengan Android System WebView versi 100 ke atas (diperbarui lewat Play Store).
Versi baru muncul di lonceng di dalam aplikasi. Sundry tidak dirilis di Play Store.

## Isinya

- **Gambar:** kompres, ubah ukuran, potong, hapus latar foto orang, tanda air, kode QR, ambil tulisan dari gambar (Indonesia, Inggris, Arab), buka HEIC
- **PDF:** gabung, pisah, putar, kompres, kunci, isi dan buat formulir, beri catatan, ubah ke PNG atau EPUB
- **Video dan audio:** potong, kompres, gabung, putar, ubah kecepatan, ambil suara, buat GIF
- **Teks, angka, waktu, daftar, CSV, JSON, XML:** puluhan pekerjaan kecil sehari-hari

Cari dengan kalimat biasa ("kecilkan foto"), simpan favorit, atau kirim berkas langsung dari aplikasi lain lewat **Bagikan → Sundry**.
Hasilnya tersimpan di **Download/Sundry**. Bahasa Indonesia dan Inggris, tema terang dan gelap.

## Privasi

Berkas tidak pernah meninggalkan HP. Halaman alat berjalan dari dalam APK dan semua alamat lain diblokir.
Aplikasi hanya memakai internet untuk memeriksa info dan versi baru di GitHub. Tidak ada iklan, akun, atau pelacakan.

## Batas yang perlu diketahui

- Hapus latar hanya untuk foto **orang**.
- Memproses video di HP lebih lambat daripada di laptop. Biarkan Sundry terbuka sampai selesai.
- Kompres PDF bekerja dengan mengecilkan gambar di dalamnya. PDF yang isinya hanya teks hampir tidak berubah ukurannya.

## Yang berubah dari OmniTools

Asal: [iib0011/omni-tools](https://github.com/iib0011/omni-tools) commit
[`18e02ba`](https://github.com/iib0011/omni-tools/commit/18e02bac593b7b3d91a8932b5b23d9a409033529) (7 Desember 2026), disimpan di [`web/`](web).

**Ditambah**
- Cangkang Android (`android/`): pemilih berkas, simpan ke Download, buka, bagikan, terima kiriman, pembaruan
- Tampilan baru untuk HP, pencarian dengan kalimat, terjemahan Indonesia penuh
- Semua mesin dan data (FFmpeg, OCR, PDF, model) disertakan, jadi tidak ada yang diambil dari internet
- Tombol **Proses** dan batas ukuran untuk pekerjaan berat, dengan kemajuan dan tombol batal

**Diganti**

| Di OmniTools | Di Sundry | Alasan |
|---|---|---|
| Ghostscript WASM (kompres dan kunci PDF) | pdf-lib (`@cantoo/pdf-lib`, MIT) | Lisensi dan asal binernya tidak jelas |
| `@imgly/background-removal` | MODNet (Apache-2.0) | Data latih modelnya hanya untuk nonkomersial |
| `heic2any` | `heic-to` (LGPL-3.0) | Membawa libheif tanpa mencantumkan lisensinya |
| Monaco Editor | Kotak teks biasa | Diambil dari internet dan sulit dipakai di layar sentuh |
| Iconify (diambil dari internet) | Phosphor Icons (MIT) | Supaya jalan tanpa internet |

**Dibuang:** locize, tautan Discord dan bintang GitHub, logo OmniTools, bahasa selain Indonesia dan Inggris.

**Diperbaiki:** potong video yang kehilangan gambar, PNG transparan yang tidak transparan, transparansi yang keluar sebagai JPG,
angka yang berubah saat diketik di kalkulator, karakter khusus di EPUB dan QR Wi-Fi, dan kegagalan FFmpeg yang tidak dilaporkan.

## Membangun sendiri

Perlu Node 22, JDK 17, dan Android SDK 35.

```bash
cd web
npm ci
npm test                 # uji satuan
npm run build            # hasil di web/dist, sekaligus memeriksa lisensi
node uji/semua.mjs       # mencoba semua alat dengan berkas nyata (perlu Chrome)
cd ../android
./gradlew daftarPustaka
node ../web/scripts/sundry/lisensi.mjs --sebar app/build/pustaka.json
mkdir -p app/src/main/assets && cp -r ../web/dist app/src/main/assets/web
./gradlew assembleDebug
```

Build gagal kalau ada komponen dengan lisensi yang belum disetujui. Daftarnya di
[`web/scripts/sundry/lisensi.mjs`](web/scripts/sundry/lisensi.mjs).

APK rilis dibangun oleh [GitHub Actions](.github/workflows/build.yml) dan ditandatangani dengan satu kunci tetap dari Secrets
`SUNDRY_KEYSTORE_B64` dan `SUNDRY_KEY_PASS`. Tanpa kunci itu, tidak ada rilis yang diterbitkan.

## Dukungan

Sundry gratis dan semua fiturnya terbuka. Kalau membantu, dukung lewat [Saweria](https://saweria.co/pixeldev).
Masalah dan saran: [Issues](https://github.com/musa-cmyk/sundry/issues).

## Lisensi

Copyright (C) 2026 musa-cmyk · Ruang Digital. [GPL-3.0-or-later](LICENSE), dengan ketentuan tambahan di [NOTICE](NOTICE) yang hanya berlaku
untuk bagian buatan musa-cmyk. Bagian dari OmniTools tetap MIT: [web/LICENSE](web/LICENSE).
Komponen lain dimuat di `THIRD_PARTY_LICENSES.txt` pada setiap rilis dan di **Tentang → Lisensi komponen**.
Kode sumber FFmpeg dan komponen GPL/LGPL lain: [SUMBER.md](SUMBER.md).
