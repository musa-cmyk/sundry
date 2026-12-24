import { Button } from '@mui/material';
import { useState } from 'react';
import { Alat, BarisSalin, Galat, Kolom, coba } from 'sundry/Alat';
import { bacaTanggal, bentukTanggal } from 'sundry/alat/waktu';
import { dwi } from 'sundry/tx';

export default function FormatTanggal() {
  const [s, setS] = useState('');
  const [t, galat] = coba(() => (s.trim() ? bacaTanggal(s) : null));
  return (
    <Alat>
      <Kolom label={dwi('Tanggal dalam bentuk apa pun', 'A date in any form')} nilai={s} ubah={setS} placeholder={dwi('25 Desember 2026 14.30', '25 December 2026 14:30')} helperText={dwi('ISO, Unix, 25/12/2026, atau ditulis biasa', 'ISO, Unix, 25/12/2026 or written out')} />
      <Button variant="outlined" onClick={() => setS(String(Math.floor(Date.now() / 1000)))} data-contoh-sendiri>{dwi('Pakai waktu sekarang', 'Use the current time')}</Button>
      {galat ? <Galat>{galat}</Galat> : <BarisSalin kode={false} isi={bentukTanggal(t ?? new Date(0)).map(([n, v]) => [n, t ? v : ''])} />}
    </Alat>
  );
}
