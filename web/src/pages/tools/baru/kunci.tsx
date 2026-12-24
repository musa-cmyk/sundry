import { Button } from '@mui/material';
import { useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Catatan, Pilihan, usePesan } from 'sundry/Alat';
import { bukaTeks, kunciTeks } from 'sundry/alat/keamanan';
import { dwi } from 'sundry/tx';
import { KolomSandi } from './sandi';

export default function KunciTeks() {
  const [cara, setCara] = useState<'kunci' | 'buka'>('kunci');
  const [s, setS] = useState(''), [sandi, setSandi] = useState(''), [h, setH] = useState(''), [jalan, setJalan] = useState(false);
  const galat = usePesan();
  const ganti = <T,>(f: (v: T) => void) => (v: T) => { f(v); setH(''); };
  const kerjakan = async () => {
    setJalan(true);
    try { setH(await (cara === 'kunci' ? kunciTeks(s, sandi) : bukaTeks(s, sandi))); } catch (e) { setH(''); galat(e); } finally { setJalan(false); }
  };
  return (
    <Alat>
      <Pilihan label={dwi('Pekerjaan', 'Action')} nilai={cara} pilih={ganti((c: 'kunci' | 'buka') => { setCara(c); setS(''); })} isi={[['kunci', dwi('Kunci', 'Lock')], ['buka', dwi('Buka', 'Unlock')]]} />
      <ToolTextInput kode={cara === 'buka'} title={cara === 'kunci' ? dwi('Teks yang mau dikunci', 'Text to lock') : dwi('Teks terkunci', 'Locked text')} value={s} onChange={ganti(setS)} />
      <KolomSandi label={dwi('Sandi', 'Password')} nilai={sandi} ubah={ganti(setSandi)} />
      {cara === 'kunci' && <Catatan><b>{dwi('Kalau sandinya lupa, teks ini tidak bisa dibuka lagi oleh siapa pun.', 'If you forget the password, nobody can open this text again.')}</b> {dwi('Kirim sandinya lewat jalur lain, jangan bersama teksnya.', 'Send the password separately from the text.')}</Catatan>}
      <Button id="proses" variant="contained" disabled={!s || !sandi || jalan} onClick={() => void kerjakan()} sx={{ minHeight: 54, fontSize: 17 }}>{jalan ? dwi('Memproses…', 'Working…') : cara === 'kunci' ? dwi('Kunci teks', 'Lock text') : dwi('Buka teks', 'Unlock text')}</Button>
      <div id="hasil"><ToolTextResult mentah rahasia={cara === 'buka'} kode={cara === 'kunci'} title={cara === 'kunci' ? dwi('Teks terkunci', 'Locked text') : dwi('Teks asli', 'Original text')} value={h} /></div>
    </Alat>
  );
}
