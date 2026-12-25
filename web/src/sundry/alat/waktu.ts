import { bahasa, dwi } from '../tx';

export const BULAN = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
const BULAN_EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const cariBulan = (s: string) => {
  const k = s.toLowerCase().slice(0, 3).replace('agt', 'agu');
  const i = BULAN.findIndex((b) => b.startsWith(k));
  return i >= 0 ? i : BULAN_EN.findIndex((b) => b.startsWith(k));
};
const buat = (y: number, m: number, d: number, jam = 0, mnt = 0, dtk = 0) => {
  const t = new Date(y, m, d, jam, mnt, dtk);
  return t.getFullYear() === y && t.getMonth() === m && t.getDate() === d && jam < 24 && mnt < 60 && dtk < 60 ? t : null;
};

/** Memahami ISO 8601, waktu Unix (detik atau milidetik), 25/12/2026, dan "25 Desember 2026 14.30". */
export function bacaTanggal(s: string): Date {
  const b = s.trim().replace(/^(senin|selasa|rabu|kamis|jumat|sabtu|minggu|ahad|monday|tuesday|wednesday|thursday|friday|saturday|sunday),?\s+/i, '').replace(/\s*(wib|pukul|jam)\s*/gi, ' ').trim();
  let t: Date | null = null, m: RegExpMatchArray | null;
  const j = '(?:[ ,T]+(\\d{1,2})[.:](\\d{2})(?:[.:](\\d{2}))?)?';
  if (/^-?\d{9,11}$/.test(b)) t = new Date(Number(b) * 1000);
  else if (/^-?\d{12,14}$/.test(b)) t = new Date(Number(b));
  else if ((m = b.match(new RegExp(`^(\\d{4})-(\\d{1,2})-(\\d{1,2})${j}$`)))) t = buat(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0));
  else if (/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/i.test(b)) t = new Date(b);
  else if ((m = b.match(new RegExp(`^(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{4})${j}$`)))) t = buat(+m[3], +m[2] - 1, +m[1], +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0));
  else if ((m = b.match(new RegExp(`^(\\d{1,2})\\s+([a-z]{3,})\\.?\\s+(\\d{4})${j}$`, 'i'))) && cariBulan(m[2]) >= 0) t = buat(+m[3], cariBulan(m[2]), +m[1], +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0));
  if (!t || Number.isNaN(t.getTime())) throw new Error(dwi('Tanggalnya belum bisa dibaca. Contoh: 25/12/2026 14.30', 'That date could not be read. Example: 25/12/2026 14:30'));
  return t;
}
const p = (n: number, l = 2) => String(n).padStart(l, '0');
export function isoLokal(t: Date): string {
  const o = -t.getTimezoneOffset(), a = Math.abs(o);
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}T${p(t.getHours())}:${p(t.getMinutes())}:${p(t.getSeconds())}${o < 0 ? '-' : '+'}${p(Math.floor(a / 60))}:${p(a % 60)}`;
}
export function bentukTanggal(t: Date): [string, string][] {
  const id = (o: Intl.DateTimeFormatOptions, l = 'id') => new Intl.DateTimeFormat(l, o).format(t);
  const jam = `${p(t.getHours())}.${p(t.getMinutes())}`;
  return [
    [dwi('Indonesia lengkap', 'Indonesian, full'), `${id({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, ${jam}`],
    [dwi('Tanggal surat', 'Letter date'), id({ day: 'numeric', month: 'long', year: 'numeric' })],
    [dwi('Angka saja', 'Numbers only'), `${p(t.getDate())}/${p(t.getMonth() + 1)}/${t.getFullYear()} ${jam}`],
    [dwi('Inggris', 'English'), id({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, 'en-GB')],
    [dwi('ISO 8601, waktu setempat', 'ISO 8601, local time'), isoLokal(t)],
    ['ISO 8601, UTC', t.toISOString().replace('.000', '')],
    [dwi('Unix (detik)', 'Unix (seconds)'), String(Math.floor(t.getTime() / 1000))],
    [dwi('Unix (milidetik)', 'Unix (milliseconds)'), String(t.getTime())]
  ];
}
/** 3725 detik -> "1 jam 2 menit 5 detik" */
export function lama(detik: number): string {
  const s = Math.round(detik), en = bahasa() === 'en';
  const b: [number, string, string][] = [[Math.floor(s / 86400), 'hari', 'day'], [Math.floor(s / 3600) % 24, 'jam', 'hour'], [Math.floor(s / 60) % 60, 'menit', 'minute'], [s % 60, 'detik', 'second']];
  const ada = b.filter(([n]) => n > 0).slice(0, 3);
  return ada.map(([n, i, e]) => (en ? `${n} ${e}${n > 1 ? 's' : ''}` : `${n} ${i}`)).join(' ') || dwi('0 detik', '0 seconds');
}
export const jarum = (ms: number, sen = true) => {
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600);
  return `${h ? h + ':' : ''}${p(Math.floor(s / 60) % 60)}:${p(s % 60)}${sen ? ',' + p(Math.floor(ms / 10) % 100) : ''}`;
};

// ---------------------------------------------------------------- crontab
export interface Jadwal { tiap: 'menit' | 'jam' | 'hari' | 'minggu' | 'bulan'; selang: number; jam: number; menit: number; hari: number[]; tanggal: number }
export function susunCron(j: Jadwal): string {
  const s = (n: number) => (n > 1 ? `*/${n}` : '*');
  switch (j.tiap) {
    case 'menit': return `${s(j.selang)} * * * *`;
    case 'jam': return `${j.menit} ${s(j.selang)} * * *`;
    case 'hari': return `${j.menit} ${j.jam} * * *`;
    case 'minggu': return `${j.menit} ${j.jam} * * ${[...j.hari].sort().join(',') || '*'}`;
    case 'bulan': return `${j.menit} ${j.jam} ${j.tanggal} * *`;
  }
}
