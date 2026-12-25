import { useState } from 'react';
import { Alat, BarisSalin, Galat, Kolom, Pilihan, coba } from 'sundry/Alat';
import { bacaBasis, tulisBasis } from 'sundry/alat/angka';
import { dwi } from 'sundry/tx';

const NAMA: [number, string][] = [[2, dwi('Biner', 'Binary')], [8, dwi('Oktal', 'Octal')], [10, dwi('Desimal', 'Decimal')], [16, dwi('Heksadesimal', 'Hexadecimal')]];
export default function Basis() {
  const [s, setS] = useState('');
  const [dari, setDari] = useState('10');
  const [lain, setLain] = useState('36');
  const l = Number(lain), sah = Number.isInteger(l) && l >= 2 && l <= 36;
  const [n, galat] = coba(() => {
    if (dari === 'lain' && !sah) throw new Error(dwi('Basis lain harus antara 2 dan 36.', 'The other base must be between 2 and 36.'));
    return s.trim() ? bacaBasis(s, dari === 'lain' ? l : Number(dari)) : null;
  });
  const isi = [...NAMA, ...(sah && !NAMA.some(([b]) => b === l) ? [[l, dwi(`Basis ${l}`, `Base ${l}`)] as [number, string]] : [])];
  return (
    <Alat>
      <Pilihan label={dwi('Basis asal', 'From base')} nilai={dari} pilih={setDari} isi={[...NAMA.map(([b, x]) => [String(b), x] as const), ['lain', dwi('Lain', 'Other')]]} />
      <Kolom kode besar label={dwi('Angka', 'Number')} nilai={s} ubah={setS} placeholder={dari === '2' ? '11111111' : dari === '16' ? 'FF' : '255'} multiline maxRows={5} />
      <Kolom angka label={dwi('Basis lain (2 sampai 36)', 'Other base (2 to 36)')} nilai={lain} ubah={setLain} />
      {galat ? <Galat>{galat}</Galat> : <BarisSalin isi={isi.map(([b, nama]) => [nama, n === null ? '' : tulisBasis(n, b)])} />}
    </Alat>
  );
}
