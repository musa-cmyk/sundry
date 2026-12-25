/** Alamat IPv4, IPv6 lokal, dan MAC. */
import { dwi } from '../tx';
import { acakBita } from './acak';

const ip4 = (s: string): number => {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s.trim());
  if (!m || m.slice(1).some((x) => +x > 255)) throw new Error(dwi(`"${s.trim().slice(0, 40)}" bukan alamat IPv4. Contoh yang benar: 192.168.1.10/24`, `"${s.trim().slice(0, 40)}" is not an IPv4 address. A correct example: 192.168.1.10/24`));
  return m.slice(1).reduce((a, x) => a * 256 + +x, 0);
};
export const tulisIp = (n: number) => [24, 16, 8, 0].map((g) => Math.floor(n / 2 ** g) % 256).join('.');
const heks = (n: number, p: number) => n.toString(16).padStart(p, '0');

const KHUSUS: [string, number, string, string][] = [
  ['0.0.0.0', 8, 'Jaringan ini', 'This network'], ['10.0.0.0', 8, 'Pribadi (rumah atau kantor)', 'Private (home or office)'], ['100.64.0.0', 10, 'Bersama milik operator (CGNAT)', 'Shared by the carrier (CGNAT)'],
  ['127.0.0.0', 8, 'Perangkat ini sendiri (localhost)', 'This device itself (localhost)'], ['169.254.0.0', 16, 'Otomatis tanpa router (link-local)', 'Automatic, no router (link-local)'], ['172.16.0.0', 12, 'Pribadi (rumah atau kantor)', 'Private (home or office)'],
  ['192.0.2.0', 24, 'Contoh untuk dokumentasi', 'Documentation example'], ['192.168.0.0', 16, 'Pribadi (rumah atau kantor)', 'Private (home or office)'], ['198.18.0.0', 15, 'Uji kecepatan jaringan', 'Network benchmarking'], ['198.51.100.0', 24, 'Contoh untuk dokumentasi', 'Documentation example'],
  ['203.0.113.0', 24, 'Contoh untuk dokumentasi', 'Documentation example'], ['224.0.0.0', 4, 'Siaran kelompok (multicast)', 'Multicast'], ['255.255.255.255', 32, 'Siaran ke semua (broadcast)', 'Broadcast'], ['240.0.0.0', 4, 'Dicadangkan', 'Reserved']
];
const dasar = (n: number, awalan: number) => { const u = 2 ** (32 - awalan); return Math.floor(n / u) * u; };
export const jenisIp = (n: number) => { const k = KHUSUS.find(([a, p]) => dasar(n, p) === ip4(a)); return k ? dwi(k[2], k[3]) : dwi('Umum di internet (publik)', 'Public on the internet'); };

export interface Subnet { alamat: number; awalan: number; jaringan: number; siaran: number; topeng: number; pertama: number; terakhir: number; pakai: number; jenis: string }
export function hitungSubnet(s: string): Subnet {
  const m = /^\s*([\d.]+)\s*(?:\/\s*|\s+)?([\d.]+)?\s*$/.exec(s);
  if (!m) ip4(s);
  const alamat = ip4(m![1]);
  let awalan = 32;
  if (m![2]?.includes('.')) {
    const b = ip4(m![2]).toString(2).padStart(32, '0');
    if (!/^1*0*$/.test(b)) throw new Error(dwi('Subnet mask itu tidak berlaku. Contoh yang benar: 255.255.255.0', 'That subnet mask is not valid. A correct example: 255.255.255.0'));
    awalan = b.replace(/0+$/, '').length;
  } else if (m![2]) awalan = +m![2];
  if (awalan > 32) throw new Error(dwi('Angka setelah garis miring paling besar 32.', 'The number after the slash can be 32 at most.'));
  const jumlah = 2 ** (32 - awalan), jaringan = dasar(alamat, awalan), siaran = jaringan + jumlah - 1, kecil = awalan >= 31;
  return { alamat, awalan, jaringan, siaran, topeng: 2 ** 32 - jumlah, pertama: kecil ? jaringan : jaringan + 1, terakhir: kecil ? siaran : siaran - 1, pakai: kecil ? jumlah : jumlah - 2, jenis: jenisIp(alamat) };
}
export function bentukIp(n: number): [string, string][] {
  return [[dwi('Desimal', 'Decimal'), String(n)], [dwi('Heksadesimal', 'Hexadecimal'), '0x' + heks(n, 8).toUpperCase()], [dwi('Biner', 'Binary'), n.toString(2).padStart(32, '0').match(/.{8}/g)!.join('.')], ['IPv6', `::ffff:${tulisIp(n)}`]];
}
/** Alamat dalam bentuk angka tunggal atau heksa juga diterima. */
export function bacaIpBebas(s: string): string {
  const t = s.trim();
  if (/^\d{5,10}$/.test(t) && +t < 2 ** 32) return tulisIp(+t);
  if (/^0x[\da-f]{8}$/i.test(t)) return tulisIp(parseInt(t, 16));
  return t;
}
export function rentangKeCidr(a: string, b: string): string[] {
  let x = ip4(a); const y = ip4(b);
  if (x > y) throw new Error(dwi('Alamat awal harus lebih kecil dari alamat akhir.', 'The first address must be lower than the last.'));
  const h: string[] = [];
  while (x <= y) {
    let p = 32;
    while (p > 0 && dasar(x, p - 1) === x && x + 2 ** (33 - p) - 1 <= y) p--;
    h.push(`${tulisIp(x)}/${p}`);
    x += 2 ** (32 - p);
  }
  return h;
}

/** RFC 4193: fd + 40 bit acak = awalan /48 yang hampir pasti tidak sama dengan jaringan lain. */
export function buatUla(b = acakBita(5)): { awalan: string; subnet: string; contoh: string } {
  const h = 'fd' + Array.from(b, (x) => heks(x, 2)).join('');
  const k = h.match(/.{4}/g)!.map((x) => x.replace(/^0+(?=.)/, '')).join(':');
  return { awalan: `${k}::/48`, subnet: `${k}:1::/64`, contoh: `${k}:1::1` };
}

export const bersihMac = (s: string) => s.replace(/[\s:.-]/g, '').toUpperCase();
export type Pemisah = ':' | '-' | '.' | '';
export const tulisMac = (h: string, p: Pemisah, besar = true) => { const t = (p === '.' ? h.match(/.{1,4}/g)! : h.match(/.{1,2}/g)!).join(p); return besar ? t.toUpperCase() : t.toLowerCase(); };
/** Bit "lokal" dinyalakan dan bit "kelompok" dimatikan, supaya tidak menyamai alamat buatan pabrik. */
export function acakMac(b = acakBita(6)): string { const x = Uint8Array.from(b); x[0] = (x[0] | 2) & 254; return Array.from(x, (v) => heks(v, 2)).join('').toUpperCase(); }
export function periksaMac(s: string): { hex: string; lokal: boolean; kelompok: boolean } {
  const h = bersihMac(s);
  if (!/^[\dA-F]{6,12}$/.test(h)) throw new Error(dwi('Tulis alamat MAC lengkap atau 6 huruf pertamanya. Contoh: 3C:5A:B4:12:34:56', 'Write the whole MAC address or its first 6 characters. Example: 3C:5A:B4:12:34:56'));
  const p = parseInt(h.slice(0, 2), 16);
  return { hex: h, lokal: !!(p & 2), kelompok: !!(p & 1) };
}
export type DataMac = Record<string, string>;
export const cariPembuat = (hex: string, data: Map<string, string>) => { for (const n of [9, 7, 6]) { const v = hex.length >= n && data.get(hex.slice(0, n)); if (v) return v; } return null; };
export function bukaDataMac(s: string): Map<string, string> {
  const m = new Map<string, string>();
  for (const b of s.split('\n')) { const [n, k] = b.split('\t'); if (k) for (const x of k.split(' ')) m.set(x, n); }
  return m;
}
