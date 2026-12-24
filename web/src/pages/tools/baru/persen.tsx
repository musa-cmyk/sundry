import { InputAdornment } from '@mui/material';
import { useState } from 'react';
import { Alat, Berjajar, Jawaban, Kolom, Pilihan } from 'sundry/Alat';
import { bacaAngka, tulisAngka } from 'sundry/alat/angka';
import { dwi } from 'sundry/tx';

type Cara = 'diskon' | 'dari' | 'berapa' | 'ubah';
export default function Persen() {
  const [cara, setCara] = useState<Cara>('diskon');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const x = bacaAngka(a), y = bacaAngka(b), ada = a.trim() !== '' && b.trim() !== '';
  const t = {
    diskon: { a: dwi('Harga awal', 'Original price'), b: dwi('Diskon', 'Discount'), persen: true, label: dwi('Yang dibayar', 'You pay'), n: x - (x * y) / 100, akhir: '', c: dwi('Hemat ', 'You save ') + tulisAngka((x * y) / 100) },
    dari: { a: dwi('Jumlah', 'Amount'), b: dwi('Persen', 'Percent'), persen: true, label: dwi('Hasilnya', 'Result'), n: (x * y) / 100, akhir: '', c: '' },
    berapa: { a: dwi('Bagian', 'Part'), b: dwi('Keseluruhan', 'Whole'), persen: false, label: dwi('Persentasenya', 'Percentage'), n: (x / y) * 100, akhir: '%', c: '' },
    ubah: { a: dwi('Dulu', 'Before'), b: dwi('Sekarang', 'Now'), persen: false, label: y >= x ? dwi('Naik', 'Up') : dwi('Turun', 'Down'), n: (Math.abs(y - x) / Math.abs(x)) * 100, akhir: '%', c: dwi('Selisih ', 'Difference ') + tulisAngka(y - x) }
  }[cara];
  const galat = !ada ? '' : Number.isNaN(x) || Number.isNaN(y) ? dwi('Isi dengan angka saja, misalnya 150.000 atau 12,5.', 'Use numbers only, such as 150,000 or 12.5.') : Number.isFinite(t.n) ? '' : dwi('Pembaginya tidak boleh nol.', 'You cannot divide by zero.');
  const jadi = ada && !galat;
  return (
    <Alat>
      <Pilihan label={dwi('Yang dihitung', 'What to work out')} nilai={cara} pilih={setCara}
        isi={[['diskon', dwi('Diskon', 'Discount')], ['dari', dwi('Persen dari', 'Percent of')], ['berapa', dwi('Berapa persen', 'What percent')], ['ubah', dwi('Naik atau turun', 'Change')]]} />
      <Berjajar kolom={t.persen ? '3fr 2fr' : '1fr 1fr'}>
        <Kolom angka besar label={t.a} nilai={a} ubah={setA} placeholder={dwi('150.000', '150,000')} />
        <Kolom angka besar label={t.b} nilai={b} ubah={setB} placeholder={t.persen ? '20' : ''} InputProps={t.persen ? { endAdornment: <InputAdornment position="end">%</InputAdornment> } : undefined} />
      </Berjajar>
      <Jawaban label={t.label} nilai={jadi ? tulisAngka(t.n) + t.akhir : ''} galat={galat} catatan={jadi ? t.c : ''} />
    </Alat>
  );
}
