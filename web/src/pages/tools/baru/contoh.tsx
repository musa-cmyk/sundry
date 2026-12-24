import { Button } from '@mui/material';
import { useMemo, useState } from 'react';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Berjajar, Kolom, Pilihan } from 'sundry/Alat';
import { teksContoh } from 'sundry/alat/teks';
import { dwi } from 'sundry/tx';

export default function TeksContoh() {
  const [jenis, setJenis] = useState<'id' | 'latin'>('id');
  const [p, setP] = useState('3'), [k, setK] = useState('5'), [n, setN] = useState(0);
  const batas = (s: string, b: number) => Math.min(b, Math.max(1, Number(s.replace(/\D/g, '')) || 1));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const h = useMemo(() => teksContoh(jenis, batas(p, 100), batas(k, 50)), [jenis, p, k, n]);
  return (
    <Alat>
      <Pilihan label={dwi('Jenis', 'Kind')} nilai={jenis} pilih={setJenis} isi={[['id', dwi('Bahasa Indonesia', 'Indonesian')], ['latin', 'Lorem ipsum']]} />
      <Berjajar>
        <Kolom angka besar label={dwi('Paragraf', 'Paragraphs')} nilai={p} ubah={setP} />
        <Kolom angka besar label={dwi('Kalimat per paragraf', 'Sentences each')} nilai={k} ubah={setK} />
      </Berjajar>
      <Button variant="outlined" onClick={() => setN(n + 1)}>{dwi('Buat yang lain', 'Make another')}</Button>
      <div id="hasil"><ToolTextResult mentah title={dwi('Teks contoh', 'Sample text')} value={h} /></div>
    </Alat>
  );
}
