// Menyalin semua yang di OmniTools diambil dari internet ke public/vendor, supaya ikut di dalam APK.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const akar = path.resolve(import.meta.dirname, '../..');
const nm = (p) => path.join(akar, 'node_modules', p);
const tujuan = path.join(akar, 'public/vendor');
fs.rmSync(tujuan, { recursive: true, force: true });

const salin = (asal, ke) => {
  const t = path.join(tujuan, ke);
  fs.mkdirSync(path.dirname(t), { recursive: true });
  fs.cpSync(asal, t, { recursive: true });
};

// FFmpeg (video dan audio)
for (const f of ['ffmpeg-core.js', 'ffmpeg-core.wasm']) salin(nm('@ffmpeg/core/dist/esm/' + f), 'ffmpeg/' + f);

// pdf.js: peta karakter (termasuk Arab dan CJK), font baku, dekoder gambar
for (const d of ['cmaps', 'standard_fonts', 'wasm', 'iccs']) salin(nm('pdfjs-dist/' + d), 'pdfjs/' + d);

// Tesseract (tulisan dari gambar): Indonesia, Inggris, Arab
salin(nm('tesseract.js/dist/worker.min.js'), 'tesseract/worker.min.js');
for (const f of ['tesseract-core-simd-lstm.wasm.js', 'tesseract-core-lstm.wasm.js']) salin(nm('tesseract.js-core/' + f), 'tesseract/' + f);
// Disimpan tanpa .gz karena alat build Android membuka sendiri aset berakhiran .gz dan mengganti namanya.
fs.mkdirSync(path.join(tujuan, 'tesseract/bahasa'), { recursive: true });
for (const b of ['ind', 'eng', 'ara'])
  fs.writeFileSync(path.join(tujuan, `tesseract/bahasa/${b}.traineddata`), zlib.gunzipSync(fs.readFileSync(nm(`@tesseract.js-data/${b}/4.0.0_best_int/${b}.traineddata.gz`))));

// EmbedPDF (editor PDF): mesin PDFium dan font cadangan
salin(nm('@embedpdf/pdfium/dist/pdfium.wasm'), 'embedpdf/pdfium.wasm');
for (const f of ['NotoSans-Regular.ttf', 'NotoSans-Bold.ttf']) salin(nm('@embedpdf/fonts-latin/fonts/' + f), 'embedpdf/fonts/' + f);
for (const f of ['NotoNaskhArabic-Regular.ttf', 'NotoNaskhArabic-Bold.ttf']) salin(nm('@embedpdf/fonts-arabic/fonts/' + f), 'embedpdf/fonts/' + f);

// ONNX Runtime dan model MODNet (hapus latar)
for (const f of ['ort-wasm-simd-threaded.wasm', 'ort-wasm-simd-threaded.mjs']) salin(nm('onnxruntime-web/dist/' + f), 'ort/' + f);
salin(path.join(akar, 'model/modnet.onnx'), 'model/modnet.onnx');

const ukuran = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? ukuran(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
for (const d of fs.readdirSync(tujuan)) console.log(d.padEnd(12), (ukuran(path.join(tujuan, d)) / 1048576).toFixed(1), 'MB');
