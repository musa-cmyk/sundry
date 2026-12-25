import { useState } from 'react';
import { Alat, DaftarSalin, Kolom } from 'sundry/Alat';
import { GIT } from 'sundry/data/git';
import { dwi } from 'sundry/tx';

export default function ContekanGit() {
  const [s, setS] = useState('');
  const kata = s.toLowerCase().trim().split(/\s+/).slice(0, 8);
  const isi = GIT.flatMap((g) => g.isi.filter((x) => { const t = [...x, g.id, g.en].join(' ').toLowerCase(); return kata.every((k) => t.includes(k)); }).map(([p, id, en]) => ({ judul: p, isi: dwi(id, en), salin: p, kode: true, kepala: dwi(g.id, g.en) })));
  return (
    <Alat>
      <Kolom label={dwi('Mau melakukan apa?', 'What do you want to do?')} nilai={s} ubah={setS} placeholder={dwi('batalkan', 'undo')} />
      <DaftarSalin isi={isi} />
    </Alat>
  );
}
