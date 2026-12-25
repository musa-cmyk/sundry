/** Karakter HTML, token JWT, dan header Basic Auth. */
import { bahasa, dwi } from '../tx';

const DASAR: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const keHtml = (s: string, semua = false) => {
  const h = s.replace(/[&<>"']/g, (c) => DASAR[c]);
  return semua ? h.replace(/[^\x00-\x7f]/gu, (c) => `&#${c.codePointAt(0)};`) : h;
};
export function dariHtml(s: string): string {
  const kotak = document.createElement('textarea');
  const ingat = new Map<string, string>();
  return s.replace(/&(?:#\d{1,7}|#x[\da-f]{1,6}|[a-z][a-z\d]{1,31});?/gi, (m) => {
    if (!ingat.has(m)) { kotak.innerHTML = m; ingat.set(m, kotak.value); }
    return ingat.get(m)!;
  });
}

const dariB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')), (c) => c.charCodeAt(0));
const keTeks = (b: Uint8Array) => new TextDecoder('utf-8', { fatal: true }).decode(b);

export interface Jwt { kepala: Record<string, unknown>; isi: Record<string, unknown> | unknown[]; waktu: { nama: string; nilai: string }[]; status: 'berlaku' | 'habis' | 'belum' | 'tanpa'; tanpaKunci: boolean }
export function bacaJwt(teks: string, kini = Date.now()): Jwt {
  const s = teks.trim().replace(/^(Authorization:\s*)?Bearer\s+/i, '').replace(/\s+/g, '');
  const b = s.split('.');
  if (b.length === 5) throw new Error(dwi('Isi token ini terkunci (JWE), jadi tidak bisa dibaca tanpa kuncinya.', 'This token is encrypted (JWE), so it cannot be read without its key.'));
  if (b.length !== 3) throw new Error(dwi('Token JWT terdiri dari tiga bagian yang dipisah titik.', 'A JWT has three parts separated by dots.'));
  let kepala: Jwt['kepala'], isi: Jwt['isi'];
  try {
    kepala = JSON.parse(keTeks(dariB64(b[0])));
    isi = JSON.parse(keTeks(dariB64(b[1])));
    if (!kepala || typeof kepala !== 'object' || !isi || typeof isi !== 'object') throw 0;
  } catch { throw new Error(dwi('Token ini rusak atau terpotong. Salin lagi seluruhnya.', 'This token is damaged or cut off. Copy all of it again.')); }
  const n = (k: string) => { const v = (isi as Record<string, unknown>)[k]; return typeof v === 'number' && Math.abs(v) < 8.64e12 ? v * 1000 : undefined; };
  const tulis = (ms: number) => new Date(ms).toLocaleString(bahasa() === 'id' ? 'id-ID' : 'en-GB', { dateStyle: 'full', timeStyle: 'medium' });
  const waktu = ([['iat', dwi('Dibuat', 'Issued')], ['nbf', dwi('Mulai berlaku', 'Valid from')], ['exp', dwi('Berlaku sampai', 'Expires')]] as const).flatMap(([k, nama]) => { const v = n(k); return v === undefined ? [] : [{ nama, nilai: tulis(v) }]; });
  const exp = n('exp'), nbf = n('nbf');
  return { kepala, isi, waktu, status: exp !== undefined && exp <= kini ? 'habis' : nbf !== undefined && nbf > kini ? 'belum' : exp === undefined ? 'tanpa' : 'berlaku', tanpaKunci: String(kepala.alg).toLowerCase() === 'none' || !b[2] };
}

export function buatBasic(nama: string, sandi: string): string {
  if (nama.includes(':')) throw new Error(dwi('Nama pengguna tidak boleh memakai titik dua (:).', 'The user name cannot contain a colon (:).'));
  let b = '';
  for (const x of new TextEncoder().encode(`${nama}:${sandi}`)) b += String.fromCharCode(x);
  return `Authorization: Basic ${btoa(b)}`;
}
export function bacaBasic(s: string): { nama: string; sandi: string } {
  try {
    const t = keTeks(dariB64(s.trim().replace(/^(Authorization:\s*)?Basic\s+/i, '')));
    const i = t.indexOf(':');
    if (i < 0) throw 0;
    return { nama: t.slice(0, i), sandi: t.slice(i + 1) };
  } catch { throw new Error(dwi('Ini bukan header Basic Auth yang benar.', 'This is not a valid Basic Auth header.')); }
}

const TANDA_BERKAS: [string, string, string][] = [
  ['89504e47', 'png', 'image/png'], ['ffd8ff', 'jpg', 'image/jpeg'], ['47494638', 'gif', 'image/gif'], ['25504446', 'pdf', 'application/pdf'], ['504b0304', 'zip', 'application/zip'],
  ['4f676753', 'ogg', 'audio/ogg'], ['494433', 'mp3', 'audio/mpeg'], ['fffb', 'mp3', 'audio/mpeg'], ['1f8b', 'gz', 'application/gzip'], ['424d', 'bmp', 'image/bmp'], ['774f4632', 'woff2', 'font/woff2']
];
export function kenaliBerkas(b: Uint8Array): [ext: string, mime: string] {
  const h = Array.from(b.slice(0, 16), (x) => x.toString(16).padStart(2, '0')).join('');
  for (const [t, e, m] of TANDA_BERKAS) if (h.startsWith(t)) return [e, m];
  if (h.startsWith('52494646')) { if (h.slice(16, 24) === '57454250') return ['webp', 'image/webp']; if (h.slice(16, 24) === '57415645') return ['wav', 'audio/wav']; }
  if (h.slice(8, 16) === '66747970') return ['mp4', 'video/mp4'];
  try {
    const t = keTeks(b);
    if (/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(t)) return ['svg', 'image/svg+xml'];
    if (!/[\u0000-\u0008\u000e-\u001f]/.test(t)) return ['txt', 'text/plain'];
  } catch { /* bukan teks */ }
  return ['bin', 'application/octet-stream'];
}
export function base64KeBerkas(s: string): { isi: Uint8Array; ext: string; mime: string } {
  const d = /^\s*data:([\w.+-]+\/[\w.+-]+)?[^,]{0,200},/i.exec(s);
  const t = s.slice(d?.[0].length ?? 0).replace(/\s+/g, '');
  let isi: Uint8Array;
  try { if (!t || /[^\w+/=-]/.test(t)) throw 0; isi = dariB64(t); if (!isi.length) throw 0; } catch { throw new Error(dwi('Ini bukan Base64 yang utuh. Pastikan semuanya tersalin.', 'This is not complete Base64. Make sure you copied all of it.')); }
  const [ext, mime] = kenaliBerkas(isi);
  return { isi, ext, mime: ext === 'bin' && d?.[1] ? d[1] : mime };
}
