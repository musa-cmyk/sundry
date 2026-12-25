import { Button } from '@mui/material';
import { useMemo, useState } from 'react';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Berjajar, Galat, Kolom, Pilihan } from 'sundry/Alat';
import { acakTeks, ulid, uuid } from 'sundry/alat/acak';
import { dwi } from 'sundry/tx';

const HURUF = { kecil: 'abcdefghijklmnopqrstuvwxyz', besar: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', angka: '0123456789', simbol: '!#$%&*+-=?@_' };
export default function KodeAcak() {
  const [jenis, setJenis] = useState<'token' | 'uuid' | 'ulid'>('token');
  const [panjang, setPanjang] = useState('32'), [jumlah, setJumlah] = useState('1'), [n, setN] = useState(0);
  const [pakai, setPakai] = useState({ kecil: true, besar: true, angka: true, simbol: false });
  const huruf = (Object.keys(HURUF) as (keyof typeof HURUF)[]).filter((k) => pakai[k]).map((k) => HURUF[k]).join('');
  const batas = (s: string, b: number) => Math.min(b, Math.max(1, Number(s.replace(/\D/g, '')) || 1));
  const h = useMemo(() => (jenis === 'token' && !huruf ? '' : Array.from({ length: batas(jumlah, 1000) }, () => (jenis === 'uuid' ? uuid() : jenis === 'ulid' ? ulid() : acakTeks(batas(panjang, 256), huruf))).join('\n')),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [jenis, panjang, jumlah, huruf, n]);
  const centang = (k: keyof typeof HURUF, t: string) => <CheckboxWithDesc title={t} checked={pakai[k]} onChange={(v) => setPakai({ ...pakai, [k]: v })} />;
  return (
    <Alat>
      <Pilihan label={dwi('Jenis', 'Kind')} nilai={jenis} pilih={setJenis} isi={[['token', 'Token'], ['uuid', 'UUID'], ['ulid', 'ULID']]} />
      <Berjajar kolom={jenis === 'token' ? '1fr 1fr' : '1fr'}>
        {jenis === 'token' && <Kolom angka besar label={dwi('Panjang', 'Length')} nilai={panjang} ubah={setPanjang} />}
        <Kolom angka besar label={dwi('Jumlah', 'How many')} nilai={jumlah} ubah={setJumlah} />
      </Berjajar>
      {jenis === 'token' && <Berjajar>{centang('besar', 'A–Z')}{centang('kecil', 'a–z')}{centang('angka', '0–9')}{centang('simbol', dwi('Simbol', 'Symbols'))}</Berjajar>}
      {jenis === 'token' && !huruf && <Galat>{dwi('Pilih paling sedikit satu jenis huruf.', 'Choose at least one kind of character.')}</Galat>}
      <Button variant="outlined" onClick={() => setN(n + 1)}>{dwi('Buat yang baru', 'Make new ones')}</Button>
      <div id="hasil"><ToolTextResult mentah rahasia kode title={dwi('Kode acak', 'Random codes')} value={h} /></div>
    </Alat>
  );
}
