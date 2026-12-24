import { Box } from '@mui/material';
import { useState } from 'react';
import ColorSelector from '@components/options/ColorSelector';
import { Alat, BarisSalin, Galat, coba } from 'sundry/Alat';
import { bacaWarna, bentukWarna } from 'sundry/alat/warna';
import { dwi } from 'sundry/tx';

export default function KodeWarna() {
  const [s, setS] = useState('#2747C7');
  const [w, galat] = coba(() => bacaWarna(s));
  return (
    <Alat>
      <Box aria-hidden sx={{ height: 120, borderRadius: 3.5, border: 1, borderColor: 'divider', bgcolor: w ? `rgb(${w.join(',')})` : 'transparent' }} />
      <ColorSelector hex={w ? '#' + w.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('') : undefined} value={s} onColorChange={setS} inputProps={{ 'data-kolom': '' }} description={dwi('Pilih, atau tulis HEX, RGB, HSL, CMYK, atau namanya, misalnya biru tua', 'Pick one, or type HEX, RGB, HSL, CMYK or a name')} />
      {galat ? <Galat>{galat}</Galat> : <BarisSalin isi={bentukWarna(w!)} />}
    </Alat>
  );
}
