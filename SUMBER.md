# Kode sumber komponen GPL dan LGPL

*Source code of the GPL and LGPL components shipped in Sundry.*

Beberapa mesin di dalam APK Sundry sudah berbentuk biner (WebAssembly atau JavaScript hasil kompilasi).
Kode sumber persis untuk versi yang dipakai tersedia di sini, gratis:

**[Arsip kode sumber: rilis `sumber-1`](https://github.com/musa-cmyk/sundry/releases/tag/sumber-1)**

Arsip itu dibuat otomatis oleh [`.github/workflows/sumber.yml`](.github/workflows/sumber.yml) dari repo aslinya, tanpa perubahan apa pun,
dan disimpan di repo ini supaya tetap ada walaupun repo aslinya berubah. Commit persisnya tercatat di `DAFTAR.txt` di rilis itu.

## `@ffmpeg/core` 0.12.10 (GPL-2.0-or-later)

Dipakai untuk alat video, audio, dan GIF. Berkas `ffmpeg-core.wasm` diambil apa adanya dari paket npm `@ffmpeg/core` 0.12.10.

- Resep build dan perekatnya: [ffmpegwasm/ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) commit `71aa99d37c02a7b4c435275ca9ef50e612f6efa1`
- Kode sumber di dalamnya, sesuai `Dockerfile` pada commit itu:

| Bagian | Versi | Lisensi |
|---|---|---|
| FFmpeg | n5.1.4 | GPL-2.0-or-later (dibangun dengan `--enable-gpl`) |
| x264 | cabang `4-cores` | GPL-2.0-or-later |
| x265 | 3.4 | GPL-2.0-or-later |
| LAME | `master` (3.100) | LGPL-2.0-or-later |
| FriBidi | v1.0.9 | LGPL-2.1-or-later |
| libvpx | v1.13.1 | BSD-3-Clause |
| Ogg, Theora, Vorbis, Opus | v1.3.4, v1.1.1, v1.3.3, v1.3.1 | BSD-3-Clause |
| libwebp | v1.3.2 | BSD-3-Clause |
| zlib | v1.2.11 | Zlib |
| FreeType | VER-2-10-4 | FTL atau GPL-2.0 (dipakai di bawah GPL-2.0) |
| HarfBuzz | 5.2.0 | MIT |
| libass | 0.15.0 | ISC |
| zimg | release-3.0.5 | WTFPL |

**Membangun ulang:** buka arsip `ffmpeg.wasm`, lalu jalankan `make prd` (perlu Docker). Ganti berkas di
`web/public/vendor/ffmpeg/`, lalu bangun APK seperti di [README](README.md).

## `heic-to` 1.6.6, libheif, dan libde265 (LGPL-3.0-or-later)

Dipakai untuk membuka foto HEIC dari iPhone. Diambil apa adanya dari paket npm `heic-to` 1.6.6.

- [hoppergee/heic-to](https://github.com/hoppergee/heic-to) tag `v1.6.6`
- [strukturag/libheif](https://github.com/strukturag/libheif) tag `v1.23.6`
- [strukturag/libde265](https://github.com/strukturag/libde265) tag `v1.0.16`

**Mengganti dengan versi Anda sendiri:** bangun libheif sesuai README `heic-to`, taruh hasilnya di `web/node_modules/heic-to`, lalu bangun APK.
Semua kode Sundry terbuka, jadi APK dengan pustaka pengganti bisa dibangun siapa saja.

## Sundry sendiri

Kode sumber setiap versi APK adalah tag dengan nomor yang sama di repo ini, misalnya APK v1.0.5 dibangun dari tag `v1.0.5`.
