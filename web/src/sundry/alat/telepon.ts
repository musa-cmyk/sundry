import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/max';
import { bahasa, dwi } from '../tx';

export type BentukTelepon = 'rapi' | 'padat' | 'lokal' | 'wa';
export function rapikanNomor(s: string, negara: CountryCode, bentuk: BentukTelepon): string | null {
  if (s.length > 80) return null;
  // 62812... tanpa tanda tambah sering ditulis di Indonesia.
  const b = s.trim().replace(/^00/, '+');
  const kode = getCountryCallingCode(negara);
  let n = parsePhoneNumberFromString(b, negara);
  if (!n?.isValid() && b.replace(/\D/g, '').startsWith(kode)) n = parsePhoneNumberFromString('+' + b.replace(/\D/g, ''), negara);
  if (!n?.isValid()) return null;
  return bentuk === 'padat' ? n.number : bentuk === 'lokal' ? n.formatNational() : bentuk === 'wa' ? `https://wa.me/${n.number.slice(1)}` : n.formatInternational();
}
export const daftarNegara = (): [CountryCode, string][] => {
  const n = new Intl.DisplayNames([bahasa() === 'en' ? 'en' : 'id'], { type: 'region' });
  return getCountries().map((k) => [k, `${n.of(k)} (+${getCountryCallingCode(k)})`] as [CountryCode, string]).sort((a, b) => a[1].localeCompare(b[1]));
};
export const rapikanSemua = (teks: string, negara: CountryCode, bentuk: BentukTelepon) => {
  let benar = 0, salah = 0;
  const hasil = teks.split('\n').map((b) => {
    if (!b.trim()) return '';
    const h = rapikanNomor(b, negara, bentuk);
    if (h) benar++; else salah++;
    return h ?? `${b.trim()} ${dwi('(tidak dikenali)', '(not recognised)')}`;
  }).join('\n');
  return { hasil, benar, salah };
};
