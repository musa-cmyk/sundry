import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = worker;

const dasar = import.meta.env.BASE_URL + 'vendor/pdfjs/';
/** Font baku, peta karakter, dan dekoder gambar pdf.js, semuanya dari dalam APK. */
export const OPSI_PDF = {
  cMapUrl: dasar + 'cmaps/', cMapPacked: true,
  standardFontDataUrl: dasar + 'standard_fonts/',
  wasmUrl: dasar + 'wasm/', iccUrl: dasar + 'iccs/',
  isEvalSupported: false
};

export const bukaPdf = (data: ArrayBuffer | Uint8Array) =>
  pdfjs.getDocument({ data: data instanceof Uint8Array ? data : new Uint8Array(data), ...OPSI_PDF });

export { pdfjs };
