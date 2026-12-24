import { hmac } from '@noble/hashes/hmac.js';
import { md5, sha1 } from '@noble/hashes/legacy.js';
import { sha224, sha256, sha384, sha512 } from '@noble/hashes/sha2.js';
import { sha3_256, sha3_512 } from '@noble/hashes/sha3.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import { dwi } from '../tx';
import { acakBita } from './acak';

// ---------------------------------------------------------------- sidik
export const SIDIK = { 'SHA-256': sha256, MD5: md5, 'SHA-1': sha1, 'SHA-512': sha512, 'SHA-224': sha224, 'SHA-384': sha384, 'SHA3-256': sha3_256, 'SHA3-512': sha3_512 };
export type JenisSidik = keyof typeof SIDIK;
export const JENIS_SIDIK = Object.keys(SIDIK) as JenisSidik[];
export const lemah = (j: JenisSidik) => j === 'MD5' || j === 'SHA-1';

const POTONG = 4 * 1024 * 1024;
/** Berkas dibaca 4 MB sekali jalan, jadi berkas ratusan MB pun tidak memenuhi memori. */
export async function sidik(isi: Blob, jenis: JenisSidik[], kunci?: Uint8Array, maju?: (bagian: number) => void): Promise<string[]> {
  const h = jenis.map((j) => (kunci ? hmac.create(SIDIK[j], kunci) : SIDIK[j].create()));
  for (let i = 0; i < isi.size; i += POTONG) {
    const p = new Uint8Array(await isi.slice(i, i + POTONG).arrayBuffer());
    for (const x of h) x.update(p);
    maju?.(Math.min(1, (i + p.length) / isi.size));
  }
  return h.map((x) => bytesToHex(x.digest()));
}

// ---------------------------------------------------------------- kunci teks: AES-256-GCM + PBKDF2
/** Anjuran OWASP untuk PBKDF2-HMAC-SHA256 (diperiksa Desember 2026). */
export const PUTARAN = 600_000;
const AWALAN = 'OLAHIN1';
const b64 = (b: Uint8Array) => btoa(Array.from(b, (x) => String.fromCharCode(x)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dariB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const turunkan = async (sandi: string, garam: Uint8Array, putaran: number) =>
  crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: garam as BufferSource, iterations: putaran },
    await crypto.subtle.importKey('raw', utf8ToBytes(sandi.normalize('NFKC')) as BufferSource, 'PBKDF2', false, ['deriveKey']),
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  );
/** Hasil: OLAHIN1.putaran.garam.iv.isi. Bagian depannya ikut disegel, jadi tidak bisa diubah diam-diam. */
export async function kunciTeks(teks: string, sandi: string, putaran = PUTARAN): Promise<string> {
  if (!sandi) throw new Error(dwi('Tulis sandinya dulu.', 'Type a password first.'));
  const garam = acakBita(16), iv = acakBita(12);
  const kepala = `${AWALAN}.${putaran}.${b64(garam)}.${b64(iv)}`;
  const isi = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource, additionalData: utf8ToBytes(kepala) as BufferSource }, await turunkan(sandi, garam, putaran), utf8ToBytes(teks) as BufferSource);
  return `${kepala}.${b64(new Uint8Array(isi))}`;
}
export async function bukaTeks(terkunci: string, sandi: string): Promise<string> {
  const p = terkunci.replace(/\s+/g, '').split('.');
  const putaran = Number(p[1]);
  if (p.length !== 5 || p[0] !== AWALAN || !(putaran >= 1 && putaran <= 10_000_000)) throw new Error(dwi('Ini bukan teks yang dikunci dengan Olahin, atau ada bagian yang terpotong.', 'This was not locked with Olahin, or part of it is missing.'));
  try {
    const isi = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dariB64(p[3]) as BufferSource, additionalData: utf8ToBytes(p.slice(0, 4).join('.')) as BufferSource }, await turunkan(sandi, dariB64(p[2]), putaran), dariB64(p[4]) as BufferSource);
    return new TextDecoder().decode(isi);
  } catch {
    throw new Error(dwi('Sandinya salah, atau teksnya sudah berubah.', 'Wrong password, or the text has been changed.'));
  }
}

// ---------------------------------------------------------------- OTP (RFC 4226 dan RFC 6238)
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function keBase32(b: Uint8Array): string {
  let bit = 0, n = 0, s = '';
  for (const x of b) { n = (n << 8) | x; bit += 8; while (bit >= 5) { s += B32[(n >>> (bit - 5)) & 31]; bit -= 5; } n &= 255; }
  return bit ? s + B32[(n << (5 - bit)) & 31] : s;
}
export function dariBase32(s: string): Uint8Array {
  const b = s.toUpperCase().replace(/[\s-]|=+$/g, '');
  let bit = 0, n = 0;
  const h: number[] = [];
  for (const c of b) {
    const i = B32.indexOf(c);
    if (i < 0) throw new Error(dwi('Kunci OTP hanya berisi huruf A sampai Z dan angka 2 sampai 7.', 'An OTP key only has the letters A to Z and digits 2 to 7.'));
    n = (n << 5) | i; bit += 5;
    if (bit >= 8) { bit -= 8; h.push((n >>> bit) & 255); }
    n &= 255;
  }
  return Uint8Array.from(h);
}
export type JenisOtp = 'SHA-1' | 'SHA-256' | 'SHA-512';
export function otp(kunci: Uint8Array, detik: number, digit = 6, jenis: JenisOtp = 'SHA-1', periode = 30): string {
  const isi = new Uint8Array(8);
  new DataView(isi.buffer).setBigUint64(0, BigInt(Math.floor(detik / periode)));
  const h = hmac(SIDIK[jenis], kunci, isi), o = h[h.length - 1] & 15;
  return String((new DataView(h.buffer, h.byteOffset).getUint32(o) & 0x7fffffff) % 10 ** digit).padStart(digit, '0');
}
/** Menerima kunci biasa atau alamat otpauth:// dari kode QR. */
export function bacaKunciOtp(s: string): { rahasia: string; digit: number; jenis: JenisOtp; periode: number } {
  const t = s.trim();
  if (!/^otpauth:/i.test(t)) return { rahasia: t, digit: 6, jenis: 'SHA-1', periode: 30 };
  const u = new URL(t), q = u.searchParams;
  if (!/^\/*totp\b/i.test(u.host || u.pathname)) throw new Error(dwi('Hanya OTP berbasis waktu yang didukung.', 'Only time-based OTP is supported.'));
  const a = (q.get('algorithm') ?? 'SHA1').toUpperCase().replace('-', '');
  return { rahasia: q.get('secret') ?? '', digit: q.get('digits') === '8' ? 8 : 6, jenis: a === 'SHA256' ? 'SHA-256' : a === 'SHA512' ? 'SHA-512' : 'SHA-1', periode: Math.max(5, Number(q.get('period')) || 30) };
}

// ---------------------------------------------------------------- RSA
const pem = (nama: string, b: ArrayBuffer) =>
  `-----BEGIN ${nama}-----\n${btoa(Array.from(new Uint8Array(b), (x) => String.fromCharCode(x)).join('')).match(/.{1,64}/g)!.join('\n')}\n-----END ${nama}-----\n`;
export async function pasanganRsa(bit: number): Promise<{ umum: string; rahasia: string }> {
  const k = await crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: bit, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
  return { umum: pem('PUBLIC KEY', await crypto.subtle.exportKey('spki', k.publicKey)), rahasia: pem('PRIVATE KEY', await crypto.subtle.exportKey('pkcs8', k.privateKey)) };
}

// ---------------------------------------------------------------- kekuatan sandi
const UMUM = new Set('password passw0rd 123456 1234567 12345678 123456789 1234567890 111111 000000 123123 654321 qwerty qwerty123 abc123 iloveyou admin welcome monkey dragon letmein master login princess football sunshine shadow superman batman trustno1 secret sayang sayangku sayangkamu bismillah alhamdulillah indonesia jakarta bandung surabaya merdeka garuda persib persija rahasia katasandi sandi anjing kucing cinta cintaku ganteng cantik mantap doraemon naruto samsung android google facebook keluarga sekolah guru murid ramadan ramadhan'.split(' '));
const URUT = ['abcdefghijklmnopqrstuvwxyz', '01234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
export interface Kekuatan { bit: number; tingkat: 0 | 1 | 2 | 3 | 4; saran: string[]; detik: number }
/** Perkiraan sendiri: banyaknya kemungkinan, dikurangi pola yang mudah ditebak. */
export function kekuatanSandi(s: string): Kekuatan {
  const saran: string[] = [];
  const dasar = s.toLowerCase().replace(/[@4]/g, 'a').replace(/[0]/g, 'o').replace(/[1!]/g, 'i').replace(/[3]/g, 'e').replace(/[$5]/g, 's');
  const huruf = [...s];
  const jenis = (/[a-z]/.test(s) ? 26 : 0) + (/[A-Z]/.test(s) ? 26 : 0) + (/\d/.test(s) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(s) ? 33 : 0);
  let panjang = huruf.length;
  // Kata yang sangat umum hanya bernilai seperti satu sampai dua huruf acak.
  let kena = false;
  for (const k of UMUM) if (k.length >= 4 && (s.toLowerCase().includes(k) || dasar.includes(k))) { panjang -= k.length - 2; kena = true; break; }
  if (kena) saran.push(dwi('Ada kata yang sangat sering dipakai orang. Ganti dengan kata yang tidak berhubungan.', 'It contains a very common word. Use unrelated words instead.'));
  let urut = 0, sama = 0;
  for (let i = 2; i < huruf.length; i++) {
    const t = huruf.slice(i - 2, i + 1).join('').toLowerCase(), balik = [...t].reverse().join('');
    if (t[0] === t[1] && t[1] === t[2]) sama++;
    else if (URUT.some((u) => u.includes(t) || u.includes(balik))) urut++;
  }
  if (!kena) panjang -= (urut + sama) * 0.8;
  if (urut) saran.push(dwi('Hindari urutan seperti 123, abc, atau qwerty.', 'Avoid runs like 123, abc or qwerty.'));
  if (sama) saran.push(dwi('Hindari huruf yang sama berulang-ulang.', 'Avoid repeating the same letter.'));
  if (/(19|20)\d{2}/.test(s)) { panjang -= 2; saran.push(dwi('Tahun mudah ditebak, apalagi tahun lahir.', 'Years are easy to guess, especially birth years.')); }
  if (huruf.length < 12) saran.push(dwi('Pakai paling sedikit 12 huruf. Menambah panjang lebih ampuh daripada menambah simbol.', 'Use at least 12 characters. Length helps more than symbols.'));
  const bit = Math.max(0, Math.round(Math.max(Math.min(1, huruf.length), panjang) * Math.log2(jenis || 1)));
  const tingkat = bit < 28 ? 0 : bit < 45 ? 1 : bit < 60 ? 2 : bit < 80 ? 3 : 4;
  return { bit, tingkat, saran, detik: 2 ** (bit - 1) / 1e10 };
}
