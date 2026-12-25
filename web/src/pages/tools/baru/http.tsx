import { useState } from 'react';
import { Alat, DaftarSalin, Kolom } from 'sundry/Alat';
import { HTTP, KELOMPOK_HTTP } from 'sundry/data/http';
import { dwi } from 'sundry/tx';

export default function KodeHttp() {
  const [s, setS] = useState('');
  const kata = s.toLowerCase().trim().split(/\s+/).slice(0, 8);
  const isi = HTTP.filter((x) => { const t = x.join(' ').toLowerCase(); return kata.every((k) => t.includes(k)); });
  return (
    <Alat>
      <Kolom label={dwi('Cari kode atau artinya', 'Search a code or its meaning')} nilai={s} ubah={setS} placeholder="404" />
      <DaftarSalin isi={isi.map(([k, n, id, en]) => ({ judul: `${k} ${n}`, isi: dwi(id, en), salin: `${k} ${n}`, kepala: `${Math.floor(k / 100)}xx · ${dwi(...KELOMPOK_HTTP[Math.floor(k / 100)])}` }))} />
    </Alat>
  );
}
