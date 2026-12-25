import { useEffect, useState } from 'react';
import { Alat, Berjajar, Galat, Jawaban, Kolom, Pilihan, coba } from 'sundry/Alat';
import { bacaAngka } from 'sundry/alat/angka';
import { bacaTanggal, bentukTanggal, lama } from 'sundry/alat/waktu';
import { dwi } from 'sundry/tx';

const DETIK = { detik: 1, menit: 60, jam: 3600 };
export default function Perkiraan() {
  const [jumlah, setJumlah] = useState(''), [siap, setSiap] = useState(''), [per, setPer] = useState(''), [mulai, setMulai] = useState('');
  const [satuan, setSatuan] = useState<keyof typeof DETIK>('menit');
  const [, segar] = useState(0);
  useEffect(() => { const t = setInterval(() => segar((x) => x + 1), 30_000); return () => clearInterval(t); }, []);
  const [h, galat] = coba(() => {
    if (![jumlah, siap, per].every((x) => x.trim())) return null;
    const [a, b, c] = [jumlah, siap, per].map((x) => bacaAngka(x));
    if (!(a > 0 && b > 0 && c > 0)) throw new Error(dwi('Semua angkanya harus lebih dari nol.', 'All numbers must be more than zero.'));
    const s = (a / b) * c * DETIK[satuan];
    if (s > 3e9) throw new Error(dwi('Waktunya terlalu lama untuk dihitung.', 'That is too long to work out.'));
    const t = new Date((mulai.trim() ? bacaTanggal(/^\d{1,2}[.:]\d{2}$/.test(mulai.trim()) ? `${new Date().toLocaleDateString('sv')} ${mulai}` : mulai) : new Date()).getTime() + s * 1000);
    return { s, t };
  });
  return (
    <Alat>
      <Kolom angka besar label={dwi('Jumlah pekerjaan', 'How many in total')} nilai={jumlah} ubah={setJumlah} placeholder="25" helperText={dwi('Misalnya 25 lembar jawaban', 'For example 25 papers')} />
      <Berjajar>
        <Kolom angka besar label={dwi('Selesai', 'Done')} nilai={siap} ubah={setSiap} placeholder="3" />
        <Kolom angka besar label={dwi('Setiap', 'Every')} nilai={per} ubah={setPer} placeholder="10" />
      </Berjajar>
      <Pilihan label={dwi('Satuan waktu', 'Unit')} nilai={satuan} pilih={setSatuan} isi={[['detik', dwi('Detik', 'Seconds')], ['menit', dwi('Menit', 'Minutes')], ['jam', dwi('Jam', 'Hours')]]} />
      <Kolom label={dwi('Mulai pukul (kosong = sekarang)', 'Start at (empty = now)')} nilai={mulai} ubah={setMulai} placeholder="19.30" />
      {galat ? <Galat>{galat}</Galat> : <Jawaban label={dwi('Butuh waktu', 'It will take')} nilai={h ? lama(h.s) : ''} catatan={h && <>{dwi('Selesai ', 'Done by ')}<b>{bentukTanggal(h.t)[0][1]}</b></>} salin={h ? `${lama(h.s)}, ${dwi('selesai', 'done by')} ${bentukTanggal(h.t)[0][1]}` : ''} />}
    </Alat>
  );
}
