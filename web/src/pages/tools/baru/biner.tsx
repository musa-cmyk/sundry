import { useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Galat, Pilihan, coba } from 'sundry/Alat';
import { dariBiner, keBiner } from 'sundry/alat/teks';
import { dwi } from 'sundry/tx';

export default function TeksBiner() {
  const [arah, setArah] = useState<'ke' | 'dari'>('ke');
  const [s, setS] = useState('');
  const [h, galat] = coba(() => (arah === 'ke' ? keBiner(s) : dariBiner(s)));
  return (
    <Alat>
      <Pilihan label={dwi('Arah', 'Direction')} nilai={arah} pilih={(a) => { if (a !== arah) { setS(h ?? ''); setArah(a); } }} isi={[['ke', dwi('Teks ke biner', 'Text to binary')], ['dari', dwi('Biner ke teks', 'Binary to text')]]} />
      <ToolTextInput kode={arah === 'dari'} title={arah === 'ke' ? dwi('Teks', 'Text') : dwi('Kode biner', 'Binary')} value={s} onChange={setS} />
      <div id="hasil">{galat ? <Galat>{galat}</Galat> : <ToolTextResult mentah kode={arah === 'ke'} title={arah === 'ke' ? dwi('Kode biner', 'Binary') : dwi('Teks', 'Text')} value={h ?? ''} />}</div>
    </Alat>
  );
}
