import { useMemo, useState } from 'react';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Pilihan } from 'sundry/Alat';
import { dariHtml, keHtml } from 'sundry/alat/web';
import { dwi } from 'sundry/tx';

export default function KarakterHtml() {
  const [arah, setArah] = useState<'ke' | 'dari'>('ke');
  const [s, setS] = useState(''), [semua, setSemua] = useState(false);
  const h = useMemo(() => (arah === 'ke' ? keHtml(s, semua) : dariHtml(s)), [arah, s, semua]);
  return (
    <Alat>
      <Pilihan label={dwi('Arah', 'Direction')} nilai={arah} pilih={(a) => { if (a !== arah) { setS(h); setArah(a); } }} isi={[['ke', dwi('Jadikan kode', 'To codes')], ['dari', dwi('Kembalikan', 'Back to text')]]} />
      <ToolTextInput kode title={arah === 'ke' ? dwi('Teks', 'Text') : dwi('Kode HTML', 'HTML codes')} value={s} onChange={setS} placeholder={arah === 'ke' ? '<b>Halo & selamat datang</b>' : '&lt;b&gt;Halo &amp;amp; selamat datang&lt;/b&gt;'} />
      {arah === 'ke' && <CheckboxWithDesc title={dwi('Ubah juga huruf khusus dan emoji', 'Also change special letters and emoji')} checked={semua} onChange={setSemua} />}
      <div id="hasil"><ToolTextResult mentah kode title={dwi('Hasil', 'Result')} value={h} /></div>
    </Alat>
  );
}
