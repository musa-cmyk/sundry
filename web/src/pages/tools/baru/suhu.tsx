import { useState } from 'react';
import { Alat, BarisSalin, Galat, Kolom, Pilihan, coba } from 'sundry/Alat';
import { SUHU, bacaAngka, tulisAngka, ubahSuhu, type Suhu } from 'sundry/alat/angka';
import { dwi } from 'sundry/tx';

export default function UbahSuhu() {
  const [n, setN] = useState('');
  const [dari, setDari] = useState<Suhu>('C');
  const a = bacaAngka(n.replace('−', '-'));
  const [h, galat] = coba(() => {
    if (!n.trim() || n.trim() === '-') return null;
    if (Number.isNaN(a)) throw new Error(dwi('Isi dengan angka saja.', 'Use numbers only.'));
    return ubahSuhu(a, dari);
  });
  return (
    <Alat>
      <Pilihan label={dwi('Suhu asal', 'From')} nilai={dari} pilih={setDari} isi={SUHU.map(([s, nama]) => [s, nama])} />
      <Kolom besar label={dwi('Suhu', 'Temperature')} nilai={n} ubah={setN} inputProps={{ inputMode: 'text' }} placeholder="37" />
      {galat ? <Galat>{galat}</Galat> : <BarisSalin kode={false} isi={SUHU.filter(([s]) => s !== dari).map(([s, nama, t]) => [nama, h ? `${tulisAngka(h[s])} ${t}` : ''])} />}
    </Alat>
  );
}
