import { useState } from 'react';
import { Alat, Jawaban, Kolom, coba } from 'sundry/Alat';
import { dariRomawi, keRomawi } from 'sundry/alat/angka';
import { dwi } from 'sundry/tx';

export default function Romawi() {
  const [s, setS] = useState('');
  const angka = /^[\d.,\s]+$/.test(s);
  const [h, galat] = coba(() => (!s.trim() ? '' : angka ? keRomawi(Number(s.replace(/\D/g, ''))) : String(dariRomawi(s))));
  return (
    <Alat>
      <Kolom besar label={dwi('Angka biasa atau Romawi', 'Number or Roman numeral')} nilai={s} ubah={setS} placeholder={dwi('2026 atau MMXXVI', '2026 or MMXXVI')} inputProps={{ autoCapitalize: 'characters', spellCheck: false }} />
      <Jawaban label={angka || !s ? dwi('Angka Romawi', 'Roman numeral') : dwi('Angka biasa', 'Number')} nilai={h ?? ''} galat={galat} />
    </Alat>
  );
}
