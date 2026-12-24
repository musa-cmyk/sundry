import * as ort from 'onnxruntime-web/wasm';

/**
 * Menghapus latar foto orang dengan MODNet (Apache-2.0), dijalankan ONNX Runtime Web (MIT) di HP.
 * Menggantikan @imgly/background-removal: modelnya dilatih dari DIS5K yang syaratnya
 * hanya mengizinkan pemakaian nonkomersial, dan berkasnya diambil dari internet.
 */
const dasar = () => new URL(import.meta.env.BASE_URL + 'vendor/', location.href).href;
let sesi: Promise<ort.InferenceSession> | null = null;

const muat = () =>
  (sesi ??= (async () => {
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.wasmPaths = dasar() + 'ort/';
    const r = await fetch(dasar() + 'model/modnet.onnx');
    return ort.InferenceSession.create(new Uint8Array(await r.arrayBuffer()), { executionProviders: ['wasm'] });
  })().catch((e) => {
    sesi = null;
    throw e;
  }));

const SISI = 512;
const MAKS = 4096;

export async function hapusLatar(file: Blob): Promise<Blob> {
  const gambar = await createImageBitmap(file);
  // Sisi pendek 512 piksel dan kelipatan 32, sesuai cara MODNet dilatih.
  const skala = SISI / Math.min(gambar.width, gambar.height);
  const bulat = (n: number) => Math.min(1024, Math.max(32, Math.round((n * skala) / 32) * 32));
  const w = bulat(gambar.width), h = bulat(gambar.height);
  const kecil = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true })!;
  kecil.drawImage(gambar, 0, 0, w, h);
  const px = kecil.getImageData(0, 0, w, h).data;
  const isi = new Float32Array(3 * w * h);
  for (let i = 0, n = w * h; i < n; i++)
    for (let k = 0; k < 3; k++) isi[k * n + i] = px[i * 4 + k] / 127.5 - 1;

  const s = await muat();
  const keluar = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', isi, [1, 3, h, w]) });
  const alfa = keluar[s.outputNames[0]].data as Float32Array;

  const topeng = new ImageData(w, h);
  for (let i = 0; i < alfa.length; i++) topeng.data[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, alfa[i])) * 255);
  kecil.putImageData(topeng, 0, 0);

  const kurang = Math.min(1, MAKS / Math.max(gambar.width, gambar.height));
  const kanvas = new OffscreenCanvas(Math.round(gambar.width * kurang), Math.round(gambar.height * kurang));
  const c = kanvas.getContext('2d')!;
  c.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  c.globalCompositeOperation = 'destination-in';
  c.imageSmoothingQuality = 'high';
  c.drawImage(kecil.canvas, 0, 0, kanvas.width, kanvas.height);
  gambar.close();
  return kanvas.convertToBlob({ type: 'image/png' });
}
