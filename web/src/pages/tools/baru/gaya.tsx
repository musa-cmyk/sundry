import { useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import { Alat, BarisSalin } from 'sundry/Alat';
import { GAYA } from 'sundry/alat/teks';
import { dwi } from 'sundry/tx';

export default function GayaHuruf() {
  const [s, setS] = useState('');
  return (
    <Alat>
      <ToolTextInput title={dwi('Teks', 'Text')} value={s} onChange={setS} />
      <BarisSalin kode={false} isi={GAYA.map(([id, en, f]) => {
        const h = s.trim() ? f(s) : '';
        return [dwi(id, en), h] as const;
      })} />
    </Alat>
  );
}
