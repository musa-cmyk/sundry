/** Ubah dan rapikan JSON, YAML, TOML, dan XML. Angka panjang (NIP, NIK) tidak boleh berubah. */
import { XMLBuilder, XMLParser, XMLValidator } from 'fast-xml-parser';
import { parse as bacaToml, stringify as tulisToml, TomlDate } from 'smol-toml';
import { isMap, isSeq, parseAllDocuments, stringify as tulisYaml } from 'yaml';
import { dwi } from '../tx';

export type Format = 'json' | 'yaml' | 'toml' | 'xml';
export const FORMAT: Format[] = ['json', 'yaml', 'toml', 'xml'];

const TANDA = '\ue000';
const galatDi = (nama: string, s: string, posisi: number | undefined, sebab = '') => {
  if (posisi === undefined) return new Error(dwi(`${nama} belum benar. ${sebab}`, `This ${nama} is not valid. ${sebab}`).trim());
  const b = s.slice(0, posisi).split('\n');
  return galatBaris(nama, b.length, b[b.length - 1].length + 1, sebab);
};
const galatBaris = (nama: string, baris: number, kolom: number, sebab = '') =>
  new Error(dwi(`${nama} belum benar di baris ${baris}, huruf ke-${kolom}. ${sebab}`, `This ${nama} is not valid at line ${baris}, column ${kolom}. ${sebab}`).trim());

/** Angka yang tidak muat di Number disimpan sebagai BigInt, atau sebagai tulisan bertanda kalau pecahan. */
export function bacaJson(s: string): unknown {
  let asli: unknown;
  try { asli = JSON.parse(s); } catch (e) {
    const p = /position (\d+)/.exec(String((e as Error).message));
    throw galatDi('JSON', s, p ? +p[1] : /end of/i.test(String(e)) ? s.length : undefined, dwi('Periksa koma, tanda kutip, dan kurungnya.', 'Check commas, quotes and brackets.'));
  }
  if (!/\d{16}/.test(s)) return asli;
  const aman = s.replace(/"(?:\\.|[^"\\])*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g, (t) => (t[0] !== '"' && /^-?\d{16,}$/.test(t) && !Number.isSafeInteger(Number(t)) ? `"${TANDA}${t}"` : t));
  return JSON.parse(aman, (_, v) => (typeof v === 'string' && v[0] === TANDA ? BigInt(v.slice(1)) : v));
}
const tulisJson = (v: unknown, rapat: boolean) =>
  JSON.stringify(v, (_, x) => (typeof x === 'bigint' ? `${TANDA}${x}` : x), rapat ? undefined : 2).replace(new RegExp(`"${TANDA}(-?\\d+)"`, 'g'), '$1');

const kecilkan = (v: unknown): unknown => {
  if (typeof v === 'bigint') return Number.isSafeInteger(Number(v)) ? Number(v) : v;
  if (v instanceof TomlDate) return v.toISOString();
  if (v instanceof Map) return Object.fromEntries([...v].map(([k, x]) => [String(k), kecilkan(x)]));
  if (Array.isArray(v)) return v.map(kecilkan);
  if (v && typeof v === 'object' && !(v instanceof Date)) {
    const h: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) Object.defineProperty(h, k, { value: kecilkan(x), enumerable: true, writable: true, configurable: true });
    return h;
  }
  return v;
};
function dokumenYaml(s: string) {
  const d = parseAllDocuments(s, { intAsBigInt: true, prettyErrors: false });
  const daftar = Array.isArray(d) ? d : [];
  for (const x of daftar) if (x.errors[0]) throw galatDi('YAML', s, x.errors[0].pos[0], dwi('Periksa jarak di awal baris dan titik duanya.', 'Check the indentation and colons.'));
  return daftar;
}
function bacaYaml(s: string): unknown {
  const d = dokumenYaml(s).map((x) => {
    try { return kecilkan(x.toJS({ maxAliasCount: 100 })); } catch { throw new Error(dwi('YAML ini memakai rujukan yang tidak dikenal atau terlalu banyak.', 'This YAML uses unknown or too many references.')); }
  });
  return d.length > 1 ? d : d[0] ?? null;
}
const PILIHAN_XML = { ignoreAttributes: false, attributeNamePrefix: '@', textNodeName: '#text', commentPropName: '#comment', cdataPropName: '#cdata' };
function periksaXml(s: string) {
  const v = XMLValidator.validate(s, { allowBooleanAttributes: true });
  if (v !== true) throw galatBaris('XML', v.err.line, v.err.col ?? 1, dwi('Periksa tanda < > dan penutupnya.', 'Check the < > marks and closing tags.'));
}
function bacaXml(s: string): unknown {
  periksaXml(s);
  // Tulisan seperti 0812 atau NIP tidak dijadikan angka supaya nol dan digitnya tidak hilang.
  const h = new XMLParser({ ...PILIHAN_XML, commentPropName: undefined as never, cdataPropName: undefined as never, ignoreDeclaration: true, ignorePiTags: true, parseAttributeValue: false, numberParseOptions: { leadingZeros: false, hex: false, eNotation: false, skipLike: /\d{16}|^\+|\.\d*0$/ } }).parse(s);
  return h;
}
const namaXml = (k: string) => { const b = k.replace(/[^\p{L}\p{N}_.-]/gu, '_'); return /^[\p{L}_]/u.test(b) ? b : `_${b}`; };
function siapXml(v: unknown): unknown {
  if (v === null || v === undefined) return '';
  if (typeof v === 'bigint') return String(v);
  if (Array.isArray(v)) return v.map((x) => (Array.isArray(x) ? { item: siapXml(x) } : siapXml(x)));
  if (typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k === '#text' ? k : k[0] === '@' ? '@' + namaXml(k.slice(1)) : namaXml(k), k[0] === '@' ? String(x ?? '') : siapXml(x)]));
  return v;
}
function tulisXml(v: unknown, rapat: boolean): string {
  const k = v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v) : [];
  const satu = k.length === 1 && !/^[@#]/.test(k[0]) && !Array.isArray((v as Record<string, unknown>)[k[0]]);
  const isi = satu ? v : { data: Array.isArray(v) ? { item: v } : v };
  const b = new XMLBuilder({ ...PILIHAN_XML, format: !rapat, indentBy: '  ', suppressEmptyNode: true, suppressBooleanAttributes: false });
  return `<?xml version="1.0" encoding="UTF-8"?>${rapat ? '' : '\n'}${String(b.build(siapXml(isi))).trim()}`;
}
function rapikanXml(s: string, rapat: boolean): string {
  periksaXml(s);
  // Urutan, komentar, dan isi CDATA dipertahankan.
  const p = { ...PILIHAN_XML, preserveOrder: true, parseTagValue: false, processEntities: false, trimValues: true, allowBooleanAttributes: true };
  return String(new XMLBuilder({ ...p, format: !rapat, indentBy: '  ', suppressEmptyNode: true }).build(new XMLParser(p).parse(s))).trim();
}
function untukToml(v: unknown): Record<string, unknown> {
  const cari = (x: unknown, jalan: string) => {
    if (x === null || x === undefined) throw new Error(dwi(`TOML tidak mengenal nilai kosong (null). Isi atau hapus dulu ${jalan ? `"${jalan}"` : 'datanya'}.`, `TOML has no empty value (null). Fill in or remove ${jalan ? `"${jalan}"` : 'the data'} first.`));
    if (x && typeof x === 'object' && !(x instanceof Date)) for (const [k, y] of Object.entries(x)) cari(y, jalan ? `${jalan}.${k}` : k);
  };
  cari(v, '');
  if (typeof v !== 'object') throw new Error(dwi('TOML harus berisi pasangan nama dan nilai.', 'TOML must hold name and value pairs.'));
  return (Array.isArray(v) ? { item: v } : v) as Record<string, unknown>;
}
function bacaTomlRapi(s: string) {
  try { return bacaToml(s, { integersAsBigInt: 'asNeeded' }); } catch (e) {
    const g = e as { line?: number; column?: number };
    if (g.line) throw galatBaris('TOML', g.line, g.column ?? 1, dwi('Periksa tanda = dan kutipnya.', 'Check the = signs and quotes.'));
    throw galatDi('TOML', s, undefined);
  }
}

/** Menebak format dari isinya. Tulisan biasa sengaja tidak dianggap YAML. */
export function tebak(s: string): Format | null {
  const t = s.trim();
  if (!t) return null;
  if (t[0] === '<') return 'xml';
  if (/^[{[]/.test(t)) {
    try { JSON.parse(t); return 'json'; } catch { /* mungkin [bagian] TOML */ }
    if (!/^\[\[?[\w."' -]+\]\]?\s*(#.*)?$/m.test(t.split('\n')[0].trim())) return 'json';
  }
  try { if (Object.keys(bacaToml(t)).length) return 'toml'; } catch { if (/^\s*\[[\w."' -]+\]\s*$/m.test(t) || /^[\w-]+\s*=/m.test(t) && !/^[\w-]+:/m.test(t)) return 'toml'; }
  try { JSON.parse(t); return 'json'; } catch { /* bukan JSON */ }
  try { const d = parseAllDocuments(t); if (Array.isArray(d) && d.some((x) => isMap(x.contents) || isSeq(x.contents))) return 'yaml'; } catch { /* bukan YAML */ }
  return /^\s*[\w"-]+:(\s|$)/m.test(t) ? 'yaml' : null;
}

export function ubahData(s: string, asal: Format, tujuan: Format, rapat = false): string {
  const t = s.replace(/^\ufeff/, '');
  if (!t.trim()) return '';
  if (asal === 'xml' && tujuan === 'xml') return rapikanXml(t, rapat);
  if (asal === 'yaml' && tujuan === 'yaml') return dokumenYaml(t).map((d) => d.toString({ lineWidth: 0 })).join('').trim();
  if (asal === 'toml' && tujuan === 'toml') return tulisToml(bacaTomlRapi(t)).trim();
  const v = asal === 'json' ? bacaJson(t) : asal === 'yaml' ? bacaYaml(t) : asal === 'toml' ? kecilkan(bacaTomlRapi(t)) : bacaXml(t);
  if (tujuan === 'json') return tulisJson(v, rapat);
  if (tujuan === 'yaml') return tulisYaml(v, { lineWidth: 0 }).trim();
  if (tujuan === 'xml') return tulisXml(v, rapat);
  try { return tulisToml(untukToml(v)).trim(); } catch (e) {
    if (/TOML/.test(String(e))) throw e;
    throw new Error(dwi('Data ini tidak bisa ditulis sebagai TOML.', 'This data cannot be written as TOML.'));
  }
}
