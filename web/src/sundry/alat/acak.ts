/** Pengacak aman (crypto.getRandomValues). Jangan pakai Math.random di aplikasi ini. */
const kosong = () => new Uint32Array(2);

/** Bilangan bulat 0 sampai n - 1. Nilai di sisa pembagian dibuang, jadi semua hasil sama peluangnya. */
export function acakBulat(n: number): number {
  if (!Number.isSafeInteger(n) || n < 1) throw new RangeError('n');
  const batas = Math.floor(2 ** 53 / n) * n;
  for (;;) {
    const a = crypto.getRandomValues(kosong());
    const v = (a[0] & 0x1fffff) * 2 ** 32 + a[1];
    if (v < batas) return v % n;
  }
}
/** Pecahan 0 (termasuk) sampai 1 (tidak termasuk), 53 bit. */
export const acakPecahan = () => acakBulat(2 ** 53 - 1) / (2 ** 53 - 1);
export const acakBita = (n: number) => crypto.getRandomValues(new Uint8Array(n));

export const acakTeks = (panjang: number, huruf: string) => {
  const h = [...new Set(huruf)];
  return Array.from({ length: panjang }, () => h[acakBulat(h.length)]).join('');
};
const heks = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');

/** UUID versi 4 (RFC 9562). */
export function uuid(b = acakBita(16)): string {
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = heks(b);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
/** ULID: 48 bit waktu + 80 bit acak, jadi urut menurut waktu pembuatannya. */
export function ulid(waktu = Date.now(), b = acakBita(10)): string {
  let n = BigInt(waktu);
  for (const x of b) n = (n << 8n) | BigInt(x);
  let s = '';
  for (let i = 0; i < 26; i++, n >>= 5n) s = CROCKFORD[Number(n & 31n)] + s;
  return s;
}
