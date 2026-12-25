/** Regex dan SQL bisa macet untuk pola atau isi tertentu, jadi dikerjakan di sini dan bisa dihentikan. */
import { format, type SqlLanguage } from 'sql-formatter';
import { cariRegex, type HasilRegex } from './regex';

export type TugasBerat = { jenis: 'regex'; pola: string; tanda: string; teks: string; ganti?: string } | { jenis: 'sql'; teks: string; bahasa: SqlLanguage; besar: boolean; spasi: number };
export type JawabBerat = { hasil: HasilRegex | string } | { galat: string };
self.onmessage = (e: MessageEvent<TugasBerat>) => {
  const t = e.data;
  let j: JawabBerat;
  try {
    j = { hasil: t.jenis === 'regex' ? cariRegex(t.pola, t.tanda, t.teks, t.ganti) : format(t.teks, { language: t.bahasa, keywordCase: t.besar ? 'upper' : 'preserve', tabWidth: t.spasi }) };
  } catch (g) { j = { galat: String((g as Error).message ?? g) }; }
  (self as unknown as { postMessage(x: JawabBerat): void }).postMessage(j);
};
