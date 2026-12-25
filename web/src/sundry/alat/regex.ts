export interface Cocok { teks: string; awal: number; akhir: number; kelompok: [string, string | null][] }
export interface HasilRegex { cocok: Cocok[]; lebih: boolean; ganti?: string }
export const BATAS_COCOK = 1000;
export function cariRegex(pola: string, tanda: string, teks: string, ganti?: string): HasilRegex {
  const r = new RegExp(pola, tanda), cocok: Cocok[] = [];
  let lebih = false;
  const semua = r.global || r.sticky;
  for (let m = r.exec(teks); m; m = semua ? r.exec(teks) : null) {
    if (cocok.length === BATAS_COCOK) { lebih = true; break; }
    const nama = new Map(Object.entries(m.groups ?? {}).map(([k, v]) => [k, v]));
    const kelompok: [string, string | null][] = m.slice(1).map((v, i) => [String(i + 1), v ?? null]);
    for (const [k, v] of nama) kelompok.push([k, v ?? null]);
    cocok.push({ teks: m[0], awal: m.index, akhir: m.index + m[0].length, kelompok });
    if (!m[0]) { const c = teks.codePointAt(r.lastIndex); r.lastIndex += /[uv]/.test(tanda) && c !== undefined && c > 0xffff ? 2 : 1; }
  }
  return { cocok, lebih, ganti: ganti === undefined ? undefined : teks.replace(new RegExp(pola, tanda), ganti) };
}
